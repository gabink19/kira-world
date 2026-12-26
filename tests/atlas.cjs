const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:1000,height:625}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(14000);
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await page.locator('#intro').evaluate(b=>{if(!b.hidden)b.click()});
  const key=v=>'[data-cmd="'+v+'"]',cmd=v=>page.tap(key(v));
  const check=async selector=>{
   await page.waitForTimeout(360);
   const bad=await page.evaluate(selector=>[...document.querySelectorAll(selector)].filter(b=>{
    const r=b.getBoundingClientRect();
    return r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||
     !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }).map(b=>b.getAttribute('aria-label')||b.textContent),selector);
   assert.deepEqual(bad,[]);
  };
  for(const [width,height] of [[1000,625],[800,600],[844,390]]){
   await page.setViewportSize({width,height});
   await check('.island button:not(#destinations button)');
   await cmd('friends');await check('.findFriends button');await cmd('areas');
   await cmd('worlds');await check('.worldCards button');await cmd('areas');
  }
  await cmd('daylight');assert(await page.evaluate(()=>state.night));await cmd('daylight');
  async function swipe(x,dx){
   await page.mouse.move(x,183);await page.mouse.down();
   await page.mouse.move(x+dx,188,{steps:5});await page.mouse.up();
  }
  await swipe(600,-310);await page.waitForSelector('.worldCards');
  await swipe(170,320);await page.waitForSelector('#destinations',{state:'hidden'});
  await cmd('friends');await cmd('friendRoom:18');
  assert.deepEqual(await page.evaluate(()=>[state.room,state.active]),[2,18]);
  const point=async s=>{const r=await page.locator(s).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
  const cdp=await page.context().newCDPSession(page);
  const touch=async(type,s)=>{
   const [x,y]=s?await point(s):[];
   await cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:s?[{x,y}]:[]});
  };
  await touch('Start','[data-pick="person:18"]');await touch('Move','#map');
  await page.waitForSelector('.atlas');
  await touch('Move',key('worlds'));await check('.worldCards button');
  await touch('Move',key('room:20'));await touch('End');
  assert.deepEqual(await page.evaluate(()=>[state.room,atActor(18).room]),[20,20]);
  assert.deepEqual(errors,[]);
  console.log('OK map gestures, controls, day/night, friend finder and cross-map character transfer');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
