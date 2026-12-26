const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const enter=require('./enter.cjs');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:960,height:600}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  const tap=s=>page.tap(s);
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kira-world-1')));
  const cmd=id=>'[data-cmd="'+id+'"]';
  const pick=id=>'[data-pick="'+id+'"]';
  const shot=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-'+name+'.png'})};
  const point=async selector=>{
   const b=await page.locator(selector).boundingBox();
   assert(b,selector);return [b.x+b.width/2,b.y+b.height/2];
  };
  const session=await page.context().newCDPSession(page);
  const touch=(type,[x,y]=[])=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:x===undefined?[]:[{x,y}]});
  async function carry(selector,room,expected=room){
   await touch('Start',await point(selector));
   await touch('Move',await point('#map'));
   await page.waitForSelector('.atlas');
   await page.waitForTimeout(300);
   if(room===null)await touch('Cancel');
   else{
    const area=room>=8?2:room>=6?3:0;
    await touch('Move',await point(cmd('area:'+area)));
    await page.waitForSelector('#destinations section');
    await touch('Move',await point(cmd('room:'+room)));
    await touch('End');
    assert.equal((await state()).room,expected);
   }
  }
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);await enter(page);
  await page.evaluate(()=>{
   state.actors.length=6;state.actors[0].left='tea';state.coins=23;
   state.items=state.items.filter(o=>o.room<6);state.version=2;save();
  });
  await page.reload();await enter(page);const migrated=await state();
  assert.equal(migrated.actors.length,20);assert.equal(migrated.coins,23);
  assert.equal(migrated.version,4);
  await page.reload();await enter(page);assert.deepEqual(await state(),migrated);
  await page.evaluate(()=>{state.actors.length=18;state.version=3;save()});
  await page.reload();await enter(page);assert.deepEqual(await state(),migrated);
  assert.deepEqual(migrated.actors.slice(18).map(a=>[a.id,a.name,a.age,a.hair]),[[18,'Kiki',2,4],[19,'Rara',7,5]]);
  await tap('#people');
  assert.deepEqual(await page.locator('.roster span').allTextContents(),['Kiki','Rara','Kira','Bima','Ayu','Danu','Nia','Raka']);
  await tap('#people');
  console.log('OK v2, v3, reload and siblings');
  await tap('#map');await page.waitForTimeout(320);await shot('peta');
  assert(await page.evaluate(()=>document.querySelectorAll('.landmark').length===6&&[...document.images].every(img=>img.naturalWidth)));
  await tap('#close');
  await carry('[data-kind="ball"]',null);
  assert.deepEqual(await state(),migrated);
  await carry('[data-kind="ball"]',6);
  assert.equal((await state()).items.find(o=>o.k==='ball').room,6);
  await page.waitForTimeout(400);await shot('pendopo');
  await tap('#next');await page.waitForFunction(()=>!camera.frame);await tap('#next');await page.waitForFunction(()=>!camera.frame);assert.equal((await state()).room,7);
  await shot('wayang');
  await touch('Start',[105,195]);await touch('Move',[830,196]);await touch('End');
  await page.waitForTimeout(350);assert.equal((await state()).room,6);
  await tap('#people');
  for(let i=1;i<=4;i++){
   await tap(cmd('group:'+i));
   assert.equal(await page.locator('.roster button').count(),3);
  }
  await tap(cmd('group:3'));await shot('teman');
  await carry(pick('friend:12'),9);
  assert.equal((await state()).actors[12].room,9);
  await tap('#next');await page.waitForFunction(()=>!camera.frame);await tap('#next');await page.waitForFunction(()=>!camera.frame);await shot('pohon');
  assert.equal((await state()).room,13);
  await tap('#map');await tap(cmd('area:0'));await tap(cmd('room:0'));
  await carry(pick('person:0'),7);
  await page.reload();await enter(page);const kira=(await state()).actors[0];
  assert.equal(kira.room,7);assert.equal(kira.left,'tea');
  await page.evaluate(()=>{
   while(state.items.filter(o=>o.room===9).length<18)put('egg',{x:30,y:90},9);
   put('loaf',{x:45,y:86},7);render();
  });
  await carry('[data-kind="loaf"]',9,7);
  assert.equal((await state()).items.find(o=>o.k==='loaf').room,7);
  await page.evaluate(()=>move(2));
  const little=await page.locator(pick('person:18')).boundingBox();
  const big=await page.locator(pick('person:19')).boundingBox();
  assert(little.height<big.height);
  await page.evaluate(()=>walk(atActor(18),40,92));
  assert.equal((await state()).actors[18].x,40);
  await page.evaluate(()=>chatPair(atActor(19),atActor(18)));
  assert.match(await page.locator('#speech').textContent(),/Kak Rara/);
  assert.deepEqual(errors,[]);
  console.log('OK map, cancel, transfer, houses, swipe, roster, persistence');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
