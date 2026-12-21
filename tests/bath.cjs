const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:960,height:480},hasTouch:true});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const shot=async name=>{
   await page.waitForTimeout(500);
   if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-60-'+name+'.png'});
  };
  const drag=async (pick,x,y)=>{
   const node=page.locator('[data-pick="'+pick+'"]');
   await node.waitFor({state:'visible'});
   await page.waitForTimeout(450);await node.hover();
   const box=await node.boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();
   await page.mouse.move(x*9.6,y*4.8,{steps:4});
   await page.mouse.up();
  };
  const go=async n=>{
   await page.tap('#map');
   await page.tap('[data-cmd="area:0"]');
   await page.tap('[data-cmd="room:'+n+'"]');
  };
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await require('./enter.cjs')(page);
  await page.tap('#zoom');
  const offset=()=>page.evaluate(()=>[camera.x,camera.y]);
  const before=await offset();
  assert(before[1]>0);
  await page.mouse.move(400,110);await page.mouse.down();
  await page.mouse.move(400,300,{steps:5});await page.mouse.up();
  assert.deepEqual(await offset(),before);
  await page.tap('#zoom');
  await drag('person:0',40,60);await shot('sofa');
  assert.deepEqual(await page.evaluate(()=>[atActor(0).pose,atActor(0).y]),['sit',66]);
  await go(2);await drag('person:2',23,54);await shot('bed');
  assert.equal(await page.evaluate(()=>atActor(2).pose),'sleep');
  await page.reload();await require('./enter.cjs')(page);
  assert.equal(await page.evaluate(()=>atActor(2).pose),'sleep');
  await go(10);
  await page.tap('#bathbox');await drag('stock:bathbox:4',59,44);
  assert(await page.evaluate(()=>state.items.some(o=>here(o)&&o.k==='duck'&&o.y===49)));
  await page.tap('#shower');await page.tap('#people');
  await drag('friend:0',48,51);await shot('bath');
  assert.equal(await page.evaluate(()=>atActor(0).pose),'bath');
  await page.tap('#bathbox');await drag('stock:bathbox:0',48,39);
  assert.deepEqual(errors,[]);
  assert(!await page.evaluate(()=>state.stock.bathbox[0]));
  await page.tap('#decor');await page.tap('#more');await page.tap('#more');
  await drag('decor:10',30,70);await shot('toys');
  assert(await page.evaluate(()=>state.items.some(o=>here(o)&&o.k==='drum')));
  assert.deepEqual(errors,[]);
  console.log('OK horizontal camera, sofa, bed, bath, toys');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
