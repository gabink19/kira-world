const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:800,height:400},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.tap(s);
  const cmd=s=>tap('[data-cmd="'+s+'"]');
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kira-world-1')));
  const cdp=await page.context().newCDPSession(page);
  async function touch(type,x,y){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  }
  const drag=async(s,x,y)=>{
   const box=await page.locator(s).last().boundingBox();
   assert(box,s);
   if(!process.env.KIRA_MOUSE){
    await touch('touchStart',box.x+box.width/2,box.y+box.height/2);
    await touch('touchMove',x*8,y*4);
    await touch('touchEnd');
    return;
   }
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();
   await page.mouse.move(x*8,y*4,{steps:4});
   await page.mouse.up();
  };
  const capture=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/'+name+'.png'})};
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  assert.equal(await page.locator('.actor').count(),2);
  await tap('#tv');assert((await state()).tv);
  await drag('.item',95,90);assert.deepEqual((await state()).bag,['ball']);
  await drag('[data-id="0"]',41,60);assert.equal((await state()).actors[0].pose,'sit');
  await tap('#next');assert.equal((await state()).room,1);
  await tap('#bag');await cmd('unpack:0');await drag('.item',40,63);
  assert.equal((await state()).actors[3].hold,'ball');
  console.log('OK — pindah ruang, duduk, TV, tas, mainan');
  for(const [one,two,dish] of [['rice','egg','friedrice'],['egg','noodles','friednoodles'],['veggie','egg','soup'],['banana','sugar','kolak']]){
   await tap('#fridge');await cmd('get:'+one);await drag('.item',62,42);
   assert.equal((await state()).pan,one);
   await tap('#fridge');await cmd('get:'+two);await drag('.item',62,42);
   assert.equal((await state()).items[0].k,dish);
   await drag('.item',40,66);
   assert.equal((await state()).items.length,0);
   console.log('OK —',dish);
  }
  await tap('#pan');await capture('recipes');await cmd('start:rice');
  await tap('#pan');await cmd('empty');await tap('.item');await cmd('tidy:'+(await state()).items[0].id);
  await tap('#next');await tap('#closet');await capture('wardrobe');await cmd('get:dress3');
  await drag('.item',48,68);assert.equal((await state()).actors[2].dress,3);
  await tap('#mirror');await cmd('edit:1');await capture('edit');await cmd('done');
  await drag('.actor',21,55);assert.equal((await state()).actors[2].pose,'sleep');
  await tap('#time');await capture('sleep');
  await page.reload();
  assert.equal((await state()).night,true);assert.equal((await state()).actors[2].hair,3);
  await tap('#people');await cmd('call:0');assert.equal((await state()).actors[0].room,2);
  await tap('#map');await cmd('room:0');
  console.log('OK — lemari, cermin, tidur, simpan, teman, peta');
  await page.setViewportSize({width:740,height:330});
  await tap('#help');await capture('help');await cmd('reset');await cmd('confirm');
  assert.equal((await state()).night,false);
  assert.equal((await state()).actors[2].room,2);
  assert.deepEqual(errors,[]);
  console.log('OK — atur ulang, tanpa kesalahan JavaScript');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
