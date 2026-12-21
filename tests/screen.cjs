const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const enter=require('./enter.cjs');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:800,height:400}});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=s=>page.tap(s);
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kira-world-1')));
  const capture=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/full-'+name+'.png'})};
  async function dragFrom(s,toX,toY){
   await page.locator(s).first().hover();
   const box=await page.locator(s).first().boundingBox();
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();await page.mouse.move(toX,toY,{steps:3});await page.mouse.up();
  }
  async function pan(x,y,dx,dy=0){
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await page.mouse.up();
  }
  async function cover(width,height){
   const rect=await page.locator('#scene').boundingBox();
   assert(rect.x<1&&rect.y<1&&rect.width+rect.x>=width-1&&rect.height+rect.y>=height-1,JSON.stringify(rect));
   assert(Math.abs(rect.width/rect.height-2)<.005,'distortion');
   const stage=await page.locator('#stage').boundingBox();
   assert.deepEqual(stage,{x:0,y:0,width,height});
   const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll('#tools button,#panel button')).filter(b=>{
    if(!b.getClientRects().length)return false;
    const r=b.getBoundingClientRect();
    return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5;
   }).map(b=>b.id||b.textContent));
   assert.deepEqual(overflow,[]);
  }
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);await enter(page);
  for(const [w,h] of [[800,400],[800,450],[844,390],[800,360],[840,360],[800,600]]){
   await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);
   await cover(w,h);await capture(w+'x'+h);
   await tap('#map');await page.waitForTimeout(220);await cover(w,h);await tap('#close');
   await tap('#zoom');await cover(w,h);await tap('#zoom');
   console.log('Full screen',w,h);
  }
  await pan(400,180,230);
  await tap('#tv');assert((await state()).tv);
  await tap('#map');await tap('[data-cmd="area:0"]');await tap('[data-cmd="room:1"]');
  await pan(390,160,200);
  await tap('#fridge');
  let panBox=await page.locator('#pan').boundingBox();
  await dragFrom('[data-pick="stock:fridge:0"]',panBox.x+panBox.width*.4,panBox.y+panBox.height*.5);
  assert.equal((await state()).pan,'rice');
  await tap('#shut');await tap('#map');await tap('[data-cmd="area:0"]');await tap('[data-cmd="room:0"]');
  await page.setViewportSize({width:800,height:360});await page.waitForTimeout(320);
  await page.touchscreen.tap(625,315);
  assert((await state()).actors[0].x>75);
  await page.waitForTimeout(1100);
  await dragFrom('[data-kind="ball"]',449,278);
  assert.equal((await state()).actors[1].left,'ball');
  await tap('[data-pick="hand:1:left"]');await page.waitForTimeout(650);
  assert.equal((await state()).actors[0].left,'ball');
  await tap('[data-pick="person:0"]');await tap('#pair');
  await page.waitForTimeout(450);await capture('friends');
  const friends=(await state()).actors;
  assert.equal(friends[0].mood,1);assert.equal(friends[1].mood,1);
  await dragFrom('[data-pick="hand:0:left"]',396,80);
  assert((await state()).items.find(o=>o.k==='ball').y>=60);
  assert.deepEqual(errors,[]);
  console.log('OK walk, pass, pair, landing, camera hit testing');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
