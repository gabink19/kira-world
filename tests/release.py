from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tools.release import plan

def check(ref, run=11, releases=(), tags=('v0.5.0',)):
    return plan('0.5.2', 7, ref, run, releases, tags)

main = 'refs/heads/main'
assert check(main) == ('v0.5.2', 7, False, False)
old = dict(tag_name='v0.5.2', body='<!-- kira-run 11 code 7 -->', prerelease=False, draft=False)
assert check(main, 12, [old], ['v0.5.2']) == ('v0.5.3', 8, False, False)
assert check(main, 11, [old]) == ('v0.5.2', 7, False, True)
assert check(main, 11, [dict(old, draft=True)]) == ('v0.5.2', 7, False, False)
assert check('refs/heads/feature/test') == ('v0.5.2-preview.11', 7, True, False)
assert check('refs/tags/v0.6.0') == ('v0.6.0', 7, False, False)
assert check(main, 12, [old], ['v0.5.9','v0.5.10']) == ('v0.5.11', 8, False, False)
print('OK stable, preview, successive pushes, numeric versions and retries')
