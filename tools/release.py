"""Plan one signed APK and publish it without overwriting a previous release."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

GRADLE = Path('app/build.gradle')
WELCOME = Path('app/src/main/assets/welcome.js')
APK = Path('app/build/outputs/apk/release/app-release.apk')
VERSION = r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}'


def numbers(version):
    return tuple(map(int, version.split('.')))


def plan(base, code, ref, run, releases, tags):
    # A manual dispatch has a new run ID, a retry keeps the original ID.
    for rel in releases:
        marker = re.search(r'<!-- kira-run (\d+) code (\d+) -->', rel.get('body') or '')
        if marker and marker[1] == str(run):
            tag = rel['tag_name']
            return tag, int(marker[2]), rel['prerelease'], not rel['draft']

    tag = ref.removeprefix('refs/tags/')
    explicit = ref.startswith('refs/tags/') and re.fullmatch('v' + VERSION, tag)
    stable = ref in ('refs/heads/main', 'refs/heads/master') or bool(explicit)
    latest = max((numbers(t[1:]) for t in tags if re.fullmatch('v' + VERSION, t)), default=(0, 0, 0))
    if explicit:
        if any(r['tag_name'] == tag for r in releases):
            raise ValueError('Tag already has a release from another run')
        if numbers(tag[1:]) < latest:
            raise ValueError('Refusing to publish a downgrade')
    else:
        major, minor, patch = latest
        version = base if numbers(base) > latest else f'{major}.{minor}.{patch + 1}'
        if not re.fullmatch(VERSION, version):
            raise ValueError('Raise the minor version in app/build.gradle')
        tag = 'v' + version + ('' if stable else f'-preview.{run}')
    codes = [int(m[1]) for r in releases
             if (m := re.search(r'<!-- kira-run \d+ code (\d+) -->', r.get('body') or ''))]
    return tag, max(code, max(codes, default=0) + 1), not stable, False


def gh(*args):
    return subprocess.check_output(['gh', *args], text=True).strip()


def prepare():
    config = GRADLE.read_text()
    base = re.search(r'versionName "(' + VERSION + ')"', config)[1]
    code = int(re.search(r'versionCode (\d+)', config)[1])
    pages = json.loads(gh('api', '--paginate', '--slurp', 'repos/{owner}/{repo}/releases?per_page=100'))
    releases = [r for page in pages for r in page]
    tags = subprocess.check_output(['git', 'tag', '--list', 'v*'], text=True).splitlines()
    tag, code, preview, published = plan(base, code, os.environ['GITHUB_REF'], os.environ['GITHUB_RUN_ID'], releases, tags)
    version = tag[1:].split('-')[0]
    if not re.fullmatch('v' + VERSION + r'(-preview\.\d+)?', tag):
        raise ValueError('Invalid release tag')
    # Only edit the runner checkout. No version bump commits or extra pushes.
    config = re.sub(r'versionCode \d+', f'versionCode {code}', config, count=1)
    GRADLE.write_text(config.replace(f'versionName "{base}"', f'versionName "{version}"'))
    js, count = re.subn("const version='" + VERSION + "';", f"const version='{version}';", WELCOME.read_text())
    if count != 1:
        raise ValueError('WebView version missing')
    WELCOME.write_text(js)
    metadata = dict(tag=tag, code=code, version=version, preview=preview, published=published)
    Path(os.environ['RUNNER_TEMP'], 'kira.json').write_text(json.dumps(metadata))
    print(metadata)


def publish():
    meta = json.loads(Path(os.environ['RUNNER_TEMP'], 'kira.json').read_text())
    tag, code = meta['tag'], meta['code']
    if meta['published']:
        print('Already published', tag)
        return
    run, sha = os.environ['GITHUB_RUN_ID'], os.environ['GITHUB_SHA']
    name = f'Kira-World-{tag[1:]}-release.apk'
    dest = Path(os.environ['RUNNER_TEMP'], name)
    shutil.copyfile(APK, dest)
    digest = hashlib.sha256(dest.read_bytes()).hexdigest()
    aapt = Path(os.environ['ANDROID_HOME'], 'build-tools/34.0.0/aapt')
    details = subprocess.check_output([str(aapt), 'dump', 'badging', str(dest)], text=True)
    expected = f"package: name='id.gabink.kiraworld' versionCode='{code}' versionName='{meta['version']}'"
    if not details.startswith(expected) or 'application-debuggable' in details:
        raise ValueError('APK metadata does not match release')
    notes = (f'Kira World {tag} · Android 8.0+\n\n'
             f'Unduh **{name}** melalui Assets. Pasang langsung di atas versi rilis sebelumnya untuk menjaga progres.\n\n'
             f'Commit `{sha[:10]}` · versionCode {code}\n\nSHA-256 `{digest}`\n\n'
             f'<!-- kira-run {run} code {code} -->')
    if tag not in gh('release', 'list', '--limit', '100', '--json', 'tagName', '--jq', '.[].tagName').splitlines():
        args = ['release', 'create', tag, '--target', sha, '--draft', '--title', 'Kira World ' + tag, '--notes', notes]
        if meta['preview']:
            args.append('--prerelease')
        gh(*args)
    info = json.loads(gh('release', 'view', tag, '--json', 'isDraft,body,targetCommitish'))
    if not info['isDraft'] or f'<!-- kira-run {run} code {code} -->' not in info['body'] or info['targetCommitish'] != sha:
        raise ValueError('Draft not owned by this run')
    gh('release', 'upload', tag, str(dest), '--clobber')
    draft = json.loads(gh('release', 'view', tag, '--json', 'assets'))
    asset = next(a for a in draft['assets'] if a['name'] == name)
    if asset['size'] != dest.stat().st_size or (asset.get('digest') and asset['digest'] != 'sha256:' + digest):
        raise ValueError('Invalid APK upload')
    gh('release', 'edit', tag, '--notes', notes, '--draft=false',
       '--latest=false' if meta['preview'] else '--latest=true')
    published = json.loads(gh('api', 'repos/{owner}/{repo}/releases/tags/' + tag))
    if published['draft'] or published['prerelease'] != meta['preview']:
        raise ValueError('Incorrect release status')
    print(published['html_url'])
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as summary:
        print(f"[Kira World {tag}]({published['html_url']}) · {name} · SHA-256 `{digest}`", file=summary)


if __name__ == '__main__':
    {'prepare': prepare, 'publish': publish}[sys.argv[1]]()
