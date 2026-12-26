const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const shot=async key=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-new-'+key+'.png'})};
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await page.waitForSelector('#intro.ready');
  await page.waitForTimeout(820);await shot('splash');
  await page.waitForSelector('.island .terrain');
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await shot('map');
  await page.tap('.resume');
  for(const [id,name] of [[5,'studio'],[6,'pendopo'],[7,'panggung'],[8,'teras'],[9,'kebun'],[11,'kedai'],[12,'warung'],[13,'bunga'],[14,'gamelan'],[15,'foto'],[16,'lukis'],[17,'dermaga'],[18,'eskrim']]){
   await page.evaluate(async n=>{
    const img=new Image();img.src=backdrop(n);await img.decode();
    if(img.naturalWidth!==2*img.naturalHeight)throw Error('Rasio '+n);
    move(n);clearUI();render();
   },id);
   await page.waitForTimeout(320);
   await shot(name);
   const tap=async selector=>{
    await page.evaluate(sel=>{
     const spot=spots[state.room].find(r=>r[0]===sel);
     camera.center(spot[2]+spot[4]/2,spot[3]+spot[5]/2);
    },selector);
    await page.tap('#'+selector);
   };
   if(id===5){await tap('paint');assert(await page.evaluate(()=>state.items.some(o=>here(o)&&o.k==='couch')))}
   if(id===6){await tap('music');assert.equal(await page.locator('.notes button[data-cmd]').count(),8)}
   if(id===7){await tap('story');assert(await page.isVisible('[data-cmd=showtime]'))}
   if(id===8){await tap('lightRight');assert(await page.evaluate(()=>state.night));await tap('lightRight')}
   if(id===9){
    await tap('waterCan');assert.equal(await page.evaluate(()=>state.growth),1);
    await tap('tree');await tap('harvest');
    assert(await page.evaluate(()=>['banana','coconut'].every(k=>state.items.some(o=>here(o)&&o.k===k))));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('OK splash, logo, thirteen room images, controls and harvesting');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
