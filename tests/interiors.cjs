const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540},hasTouch:true});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const shot=async name=>{
   if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-home-'+name+'.png'});
  };
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await page.locator('#intro').evaluate(b=>{if(!b.hidden)b.click()});
  await page.waitForSelector('.resume');
  await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
  await shot('map');
  await page.tap('[data-cmd="area:0"]');await page.waitForTimeout(400);await shot('cards');
  assert(await page.evaluate(()=>[...document.querySelectorAll('#destinations .mapBadge')].every(b=>b.firstElementChild.getBoundingClientRect().width<=b.offsetWidth)));
  await page.tap('[data-cmd="room:0"]');
  await page.waitForSelector('#speech');await shot('hello');
  await page.waitForFunction(()=>document.querySelector('#speech')?.textContent.includes('nyalakan TV'));
  await page.tap('#tv');
  assert.match(await page.innerText('#speech'),/wayang/);
  await page.tap('[data-pick="person:0"]');await page.tap('#pair');
  assert.match(await page.innerText('#speech'),/Mau main bareng/);
  await shot('pair');
  await page.evaluate(()=>{clearUI();render()});
  for(const id of ['tvBox','fridge','topDrawer','midDrawer','lowDrawer','closet','vanity','bedDrawer','bathbox','basinBox','stoveBox','sideBox','sinkBox','snackBox']){
   const info=await page.evaluate(key=>{
    move(rackRoom[key]);act(key);
    const door=document.querySelector('.opening .leaf');
    return [getComputedStyle(door).animationName,getComputedStyle(el('cabinet')).visibility];
   },id);
   assert.notEqual(info[0],'none');assert.equal(info[1],'hidden');
   await page.waitForSelector('#cabinet .shelves button');
   await page.waitForTimeout(220);
   if(['fridge','closet','midDrawer'].includes(id))await shot(id);
   await page.tap('#shut');
   assert.equal(await page.locator('.opening').count(),0);
  }
  await page.evaluate(()=>{move(1);act('midDrawer')});
  await page.tap('[data-pick="stock:midDrawer:0"]');
  await page.reload();await require('./enter.cjs')(page);
  assert.equal(await page.evaluate(()=>state.stock.midDrawer[0]),null);
  for(const room of await page.evaluate(()=>routes.flatMap(route=>route.slice(0,-1)))){
   await page.evaluate(n=>{move(n);camera.scroll(stage.clientWidth*.49)},room);
   await page.waitForTimeout(420);
   const tops=await page.evaluate(()=>[...document.querySelectorAll('.boards')].map(el=>el.getBoundingClientRect().top));
   assert.equal(tops.length,2);assert.equal(tops[0],tops[1]);
   await shot('link'+room);
   assert(await page.evaluate(()=>{
    const a=scene.getBoundingClientRect(),b=document.querySelector('.previewScene').getBoundingClientRect();
    return Math.abs(a.right-b.left)<=1&&getComputedStyle(scene).filter===getComputedStyle(document.querySelector('.previewScene')).filter;
   }));

  }
  assert(await page.evaluate(()=>{
   move(8);camera.resize(1.28);camera.scroll(stage.clientWidth*.49);
   if(!scene.style.backgroundImage.includes('siang.png'))return false;
   act('time');
   const preview=document.querySelector('.previewScene');
   return scene.style.backgroundImage.includes('teras.png')&&
    getComputedStyle(scene).filter===getComputedStyle(preview).filter&&
    Math.abs(scene.getBoundingClientRect().right-preview.getBoundingClientRect().left)<=1;
  }));
  assert.deepEqual(errors,[]);
  console.log('OK map, greetings, TV chat, storage animations, drawer saves, connected floors');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
