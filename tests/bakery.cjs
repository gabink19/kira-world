const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const enter=require('./enter.cjs');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:800,height:400},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.tap(s);
  const cmd=s=>tap('[data-cmd="'+s+'"]');
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kira-world-1')));
  const drag=async(k,x,y)=>{
   const box=await page.locator(k.startsWith('#')?k:'#objects [data-kind="'+k+'"]').last().boundingBox();
   assert(box,k);
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();
   await page.mouse.move(x*8,y*4,{steps:4});
   await page.mouse.up();
  };
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await enter(page);
  await tap('#map');await cmd('area:1');await cmd('room:11');
  assert.equal(await page.evaluate(()=>adjacent(1)),3);
  await tap('#basket');await drag('banana',58,41);
  assert.equal((await state()).oven,'banana');
  await page.reload();await enter(page);
  await tap('#basket');await drag('banana',58,41);
  assert.equal(await page.locator('#objects [data-kind="banana"]').count(),1);
  await drag('#eggs',58,41);
  assert.equal((await state()).oven,'loaf');
  await tap('#oven');await tap('#register');
  await tap('[data-pick="friend:0"]');
  await tap('#register');
  const before=await state();
  assert.equal(before.customer,0);
  await page.reload();await enter(page);
  const a=before.actors[0];
  await drag('loaf',a.x,a.y-21);
  const after=await state();
  assert.equal(after.coins,before.coins+5);
  assert.equal(after.customer,undefined);
  assert.equal(after.served,1);
  assert(!after.items.some(o=>o.k==='loaf'));
  await drag('#basket',58,41);await drag('#eggs',58,41);
  await drag('#oven',68,87);
  assert.equal((await state()).oven,null);
  assert.equal(await page.locator('#objects [data-kind="loaf"]').count(),1);
  assert.deepEqual(errors,[]);
  console.log('OK bakery, duplicate ingredients, order, payment and reload');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
