const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(15000);
  const cmd=v=>page.tap(`#panel [data-cmd="${v}"]`),control=v=>cmd('motor:'+v);
  async function check(){
   for(const [width,height] of [[844,390],[800,600],[960,510]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(240);
    assert.deepEqual(await page.evaluate(()=>[...panel.querySelectorAll('button')].filter(b=>{
     const r=b.getBoundingClientRect();
     return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
      !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }).map(b=>b.dataset.cmd||b.id)),[]);
   }
  }
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await page.locator('#intro').evaluate(b=>{if(!b.hidden)b.click()});
  await cmd('vehicles');await cmd('room:27');
  await page.tap('.parked');
  assert.equal(await page.locator('.fleet button').count(),12);
  await check();
  await control('pick11');await control('go');await control('pause');
  const before=await page.evaluate(()=>race.meters);
  await check();
  assert.equal(await page.evaluate(()=>race.meters),before);
  await control('pause');await control('lane2');
  assert.equal(await page.evaluate(()=>race.lane),2);
  await page.waitForFunction(m=>race.meters>m,before);
  await page.tap('#close');
  assert(await page.evaluate(()=>race===null));
  await page.tap('#explore');await control('go');
  const stars=await page.evaluate(()=>{
   const q=race;
   cancelAnimationFrame(q.frame);
   for(let n=0;race&&n<400;n++){
    const target=q.posts.find(t=>!t.done&&t.bonus);
    if(target)motorAction('lane'+target.lane);
    tickRace(q,.1);
   }
   return state.bestStars;
  });
  assert.equal(stars,12);
  assert.match(await page.locator('#panel').innerText(),/Posisi 1/);
  await control('go');await page.evaluate(()=>window.goBack());
  assert(await page.evaluate(()=>race===null&&shade.hidden));
  await page.tap('#map');await cmd('worlds');await page.tap('.worldCards .toMotors');await cmd('room:28');
  await page.tap('#explore');await check();
  assert.equal(await page.locator('.heavy button').count(),8);
  await control('job0');await check();await control('tool');
  assert.equal(await page.evaluate(()=>job.strokes),0);
  await control('left');await control('tool');await control('tool');
  assert.equal(await page.evaluate(()=>job.step),1);
  await control('menu');
  await page.evaluate(()=>{
   for(let i=0;i<8;i++){
    motorAction('job'+i);
    for(let n=0;job&&n<30;n++){
     const goal=job.tasks[job.step][0];
     motorAction(job.x===goal?'tool':job.x<goal?'right':'left');
    }
    if(job||!state.built[i])throw Error('Tugas macet '+i);
   }
  });
  await page.reload();
  await require('./enter.cjs')(page);
  assert.deepEqual(await page.evaluate(()=>[state.room,state.car,state.bestStars,Object.keys(state.built).length]),[28,11,12,8]);
  await page.tap('.parked');await page.waitForSelector('#workSite');
  assert.deepEqual(errors,[]);
  console.log('OK garage, lane controls, pause, finish, all 8 machines and saved choices');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
