const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:960,height:600},hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8500);
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await require('./enter.cjs')(page);
  const shot=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-'+name+'.png'})};
  const pan=async(x,dx)=>{
   await page.mouse.move(x,170);await page.mouse.down();
   await page.mouse.move(x+dx,170,{steps:5});await page.mouse.up();
  };
  const pos=()=>page.evaluate(()=>[state.room,Math.round(camera.x)]);
  await pan(870,-360);
  assert.deepEqual(await pos(),[0,480]);
  await page.waitForTimeout(800);
  assert.deepEqual(await pos(),[0,480]);
  await shot('split');
  await page.touchscreen.tap(800,240);
  assert.deepEqual(await pos(),[1,-720]);
  assert(await page.locator('#cabinet.fridge').count());
  await page.tap('#shut');
  await pan(800,-310);
  assert.deepEqual(await pos(),[1,-410]);
  await shot('splitmore');
  await pan(100,310);
  assert.deepEqual(await pos(),[0,480]);
  await page.touchscreen.tap(525,210);
  assert(await page.locator('#cabinet.shelf').count());
  await page.tap('#shut');
  await page.tap('#next');await page.waitForFunction(()=>camera.frame===0);
  const [room,offset]=await pos();assert.equal(room,1);assert(Math.abs(offset+355)<=1);
  await page.tap('#prev');await page.waitForFunction(()=>camera.frame===0);
  assert.deepEqual(await pos(),[0,480]);
  await page.tap('#zoom');await pan(800,-100);
  const after=await pos();await page.waitForTimeout(500);assert.deepEqual(await pos(),after);
  assert.deepEqual(errors,[]);
  console.log('OK partial scroll, stationary seam, both sides interactive, arrow steps, zoom');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
