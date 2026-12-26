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
  const cdp=await page.context().newCDPSession(page);
  async function touch(type,x,y){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  }
  const drag=async(s,x,y,edge=0)=>{
   const start=(await state()).room;
   const waitEdge=()=>page.waitForFunction(({start,edge})=>state.room!==start&&(edge>50?camera.x>=0:camera.x<=camera.limitX),{start,edge});
   if(s.includes('stock:'))await page.locator(s).last().hover();
   const box=await page.locator(s).last().boundingBox();
   assert(box,s);
   if(s==='#sea')box.width*=.25;
   if(!process.env.KIRA_MOUSE){
    await touch('touchStart',box.x+box.width/2,box.y+box.height/2);
    if(edge){await touch('touchMove',edge*8,200);await waitEdge()}
    await touch('touchMove',x*8,y*4);
    await touch('touchEnd');
    return;
   }
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();
   if(edge){await page.mouse.move(edge*8,200);await waitEdge()}
   await page.mouse.move(x*8,y*4,{steps:4});
   await page.mouse.up();
  };
  const capture=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/'+name+'.png'})};
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);await enter(page);
  assert.equal(await page.locator('.actor').count(),2);
  await tap('#music');await cmd('note:3');await tap('#hide');
  await tap('#tv');assert((await state()).tv);
  const pick=key=>'[data-pick="'+key+'"]';
  const loose=k=>'[data-kind="'+k+'"]';
  const person=id=>pick('person:'+id);
  const actor=async id=>(await state()).actors[id];
  const go=async i=>{await tap('#map');await cmd('area:'+await page.evaluate(n=>routes.findIndex(r=>r.includes(n)),i));await cmd('room:'+i);await page.waitForTimeout(240)};
  await drag(loose('ball'),95,90);assert.deepEqual((await state()).bag,['ball']);
  await drag(person(0),41,60);assert.equal((await actor(0)).pose,'sit');
  await drag(person(1),72,65,99);assert.equal((await state()).room,1);
  assert.equal((await actor(1)).room,1);
  await tap('#bag');await drag(pick('bag:0'),35,78);
  assert.equal((await actor(3)).left,'ball');
  await drag(loose('tea'),45,78);
  assert.equal((await actor(3)).right,'tea');
  await capture('hands');
  await drag(pick('hand:3:left'),68,75);assert.equal((await actor(1)).left,'ball');
  await drag(pick('hand:3:right'),40,64);assert.equal((await actor(3)).right,null);
  await tap('#people');await drag(pick('friend:1'),55,66,1);assert.equal((await state()).room,0);
  await go(1);
  console.log('OK transfer, hands, feeding, bag, seating');
  await tap('#fridge');
  for(const [one,two,dish] of [[0,1,'friedrice'],[1,2,'friednoodles'],[3,1,'soup'],[4,5,'kolak']]){
   await tap('#refill');await drag(pick('stock:fridge:'+one),62,42);
   assert((await state()).pan);
   await drag(pick('stock:fridge:'+two),62,42);
   assert.equal(await page.locator(loose(dish)).count(),1);
   await drag(loose(dish),40,64);
   assert.equal(await page.locator(loose(dish)).count(),0);
  }
  await tap('#shut');await tap('#recipes');await capture('cook');await cmd('start:rice');
  await tap('#ingredient');assert.equal((await state()).pan,null);
  console.log('OK pantry, recipes');
  await go(2);await tap('#closet');await drag(pick('stock:closet:3'),49,71);
  assert.equal((await actor(2)).dress,3);assert.equal((await state()).stock.closet[3],'dress5');
  await tap('#shut');await tap('#mirror');await cmd('edit:1');await cmd('done');
  await drag(person(2),21,55);assert.equal((await actor(2)).pose,'sleep');
  await tap('#time');await page.reload();await enter(page);
  assert.equal((await state()).night,true);assert.equal((await actor(2)).hair,3);
  await tap('#time');await tap('#people');await tap(pick('friend:0'));
  assert.equal((await actor(0)).room,2);
  await tap(person(0));await tap(pick('mood:3'));assert.equal((await actor(0)).mood,3);
  await tap('#decor');await drag(pick('decor:1'),65,70);assert(await page.locator(loose('table')).count());
  console.log('OK wardrobe, editor, sleep, reload, friends, mood, decorations');
  await go(4);await drag(loose('rod'),40,48);
  await page.waitForSelector('#float.bite');await tap('#float');
  assert(await page.locator(loose('fish')).count());
  await drag(loose('fish'),95,90);await go(3);await tap('#bag');await drag(pick('bag:0'),92,50);
  assert.equal((await state()).coins,9);assert.equal((await state()).room,3);
  await tap('#fruit');await drag(pick('stock:fruit:0'),95,90);
  assert.equal((await state()).coins,8);assert.deepEqual((await state()).bag,['melon']);
  await go(4);
  await drag(loose('shell'),67,86);assert(await page.locator(loose('beads')).count());
  await drag(loose('beads'),50,75);assert.equal((await actor(5)).band,'beads');
  await drag(loose('rod'),38,48);await page.waitForSelector('#float.bite');await tap('#float');
  await drag(loose('fish'),95,90);
  await go(1);await tap('#bag');await drag(pick('bag:0'),62,43);
  await tap('#fridge');await tap('#refill');await drag(pick('stock:fridge:5'),62,43);
  assert.equal(await page.locator(loose('salad')).count(),1);
  await drag(loose('salad'),40,65);
  await tap('#bag');await drag(pick('bag:0'),62,43);
  await tap('#fridge');await drag(pick('stock:fridge:0'),62,43);
  assert.equal(await page.locator(loose('nasiikan')).count(),1);
  await drag(loose('nasiikan'),40,65);
  await go(4);
  await drag('#sea',5,49);
  assert.equal((await state()).room,4);
  assert(await page.evaluate(()=>camera.x>0&&camera.x<innerWidth/2));
  await tap('#next');await page.waitForFunction(()=>!camera.frame);assert.equal((await state()).room,18);
  await go(5);
  await page.waitForTimeout(270);
  const furnish=async(i,x,y)=>{
   if(!await page.locator('#tray.decor').count())await tap('#decor');
   await drag(pick('decor:'+i),x,y);
  };
  await furnish(7,48,81);
  await furnish(5,48,60);
  await furnish(6,81,61);
  await furnish(8,17,63);
  await furnish(9,83,34);
  await tap(loose('couch'));assert.equal((await state()).items.find(i=>i.k==='couch').tint,1);
  await tap('#people');await drag(pick('friend:2'),49,63);
  assert.equal((await actor(2)).pose,'sit');
  await tap('#people');await drag(pick('friend:1'),81,65);
  assert.equal((await actor(1)).pose,'sleep');
  await capture('studio');
  await page.reload();await enter(page);assert.equal((await state()).items.filter(o=>o.room===5).length,5);
  await tap('#next');await page.waitForFunction(()=>!camera.frame);assert.equal((await state()).room,5);await tap('#next');await page.waitForFunction(()=>!camera.frame);assert.equal((await state()).room,16);
  console.log('OK studio, seat, sleep, colors and save');
  console.log('OK fishing, trading, shells, swipe');
  await page.setViewportSize({width:740,height:330});
  await tap('#help');await capture('howto');await cmd('reset');await cmd('confirm');
  assert.equal((await actor(2)).room,2);
  await page.evaluate(()=>{
   const s=JSON.parse(localStorage.getItem('kira-world-1'));
   s.actors=s.actors.slice(0,4);s.actors[0].hold='kite';s.bag=['tea'];s.items=s.items.slice(0,1);s.next=4;
   delete s.version;localStorage.setItem('kira-world-1',JSON.stringify(s));
  });
  await page.reload();await enter(page);assert.equal((await actor(0)).right,'kite');assert.deepEqual((await state()).bag,['tea']);
  assert.equal((await state()).actors.length,20);
  assert.deepEqual(errors,[]);
  console.log('OK reset, v0.1 migration, no JS errors');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
