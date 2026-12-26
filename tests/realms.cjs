const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const enter=require('./enter.cjs');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:900,height:450}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  const tap=s=>page.tap(s),cmd=s=>tap('[data-cmd="'+s+'"]');
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await enter(page);await tap('#map');await cmd('worlds');
  assert.equal(await page.locator('.worldCards .landmark').count(),8);
  await cmd('room:19');
  await tap('#maker');
  for(const [width,height] of [[800,600],[840,360],[900,450]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(300);
   assert.deepEqual(await page.evaluate(()=>Array.from(panel.querySelectorAll('button')).filter(b=>{
    const r=b.getBoundingClientRect();
    return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }).map(b=>b.dataset.cmd||b.id)),[]);
  }
  await cmd('make:i6');await cmd('make:m2');await cmd('make:f3');await cmd('make:add');
  const obj='[data-kind="kit0_6_2_3"]';
  await tap(obj);
  assert.equal(await page.evaluate(()=>state.weather[19]),4);
  await page.locator(obj).dragTo(page.locator('#bag'));
  assert.deepEqual(await page.evaluate(()=>state.bag),['kit0_6_2_3']);
  await tap('#map');await cmd('worlds');await cmd('room:20');
  await tap('#magic');await cmd('splash:18');
  await page.waitForTimeout(1600);
  await page.touchscreen.tap(540,290);
  assert.deepEqual(await page.evaluate(()=>[current().pose,current().x]),['swim',60]);
  await tap('#people');await page.locator('[data-pick="friend:19"]').dragTo(page.locator('#pool'));
  assert.equal(await page.locator('.swim').count(),2);
  await tap('#bag');await page.locator('[data-pick="bag:0"]').dragTo(page.locator('#pool'),{targetPosition:{x:350,y:85}});
  assert.equal(await page.locator(obj+'.drifting').count(),1);
  await page.reload();await enter(page);
  assert.equal(await page.locator('.swim').count(),2);
  assert.equal(await page.locator(obj).count(),1);
  await page.evaluate(()=>{
   const k=atActor(18);state.active=k.id;act('lounger',90);
   if(k.anchor!=='lounger'||k.pose!=='sit')throw Error('lounger');
   for(let t=0;t<8;t++){
    move(19+t);
    const items=state.items.filter(here);
    if(items.length<5||!items.some(o=>o.k.startsWith('kit'+t+'_')))throw Error('items '+t);
    const [a,b]=items;
    const first=a.k,second=b.k;
    drop({kind:'loose',item:a,k:a.k},b.x,b.y-8,{type:'swap',other:b});
    if(a.k===first||b.k===second)throw Error('swap '+t);
    render();worldMagic();clearUI();
   }
   move(0);
   if(world.querySelector('.magicToy'))throw Error('old effects');
  });
  assert.deepEqual(errors,[]);
  console.log('OK 8 worlds, maker, snow, bag, slide, swimming, floating, reload and swapping');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
