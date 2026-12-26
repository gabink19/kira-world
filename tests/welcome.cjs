const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
 args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:960,height:600}});
  page.setDefaultTimeout(11000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const shot=async name=>{if(process.env.KIRA_CAPTURE)await page.screenshot({path:'/tmp/kira-'+name+'.png'})};
  const tap=s=>page.tap(s),cmd=v=>tap('[data-cmd="'+v+'"]');
  await page.addInitScript(()=>{
   window.checks=[];
   window.KiraUpdates={check:manual=>window.checks.push(manual),install:()=>window.installed=true};
  });
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);
  await page.waitForTimeout(1050);await shot('splash');
  await page.waitForSelector('.island');
  await page.waitForTimeout(230);await shot('island');
  assert(await page.evaluate(async()=>{
   await Promise.all(['kampung','pulau','kelapa','siang'].map(n=>{
    const image=new Image();image.src=n+'.png';return image.decode();
   }));
   return document.querySelector('.terrain').src.endsWith('kampung.png')&&
    document.querySelectorAll('.landmark').length===6&&
    [...document.querySelectorAll('.mapDot')].every(b=>getComputedStyle(b).borderRadius==='50%');
  }));
  for(const [width,height] of [[960,600],[800,600],[800,360],[844,390]]){
   await page.setViewportSize({width,height});
   assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.island button')].filter(b=>{
    const r=b.getBoundingClientRect();
    return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }).map(b=>b.textContent)),[]);
  }
  assert.deepEqual(await page.evaluate(()=>window.checks),[false]);
  await page.evaluate(()=>updateProgress(48));
  assert.match(await page.locator('[data-cmd="check"]').innerText(),/48%/);
  await cmd('check');
  assert.deepEqual(await page.evaluate(()=>window.checks),[false]);
  await page.evaluate(()=>updateResult('',false));
  await cmd('check');
  assert.deepEqual(await page.evaluate(()=>window.checks),[false,true]);
  await page.evaluate(()=>updateResult('0.5.0',true));
  await page.waitForSelector('.island');
  await cmd('check');await page.tap('.resume');
  await page.evaluate(()=>updateResult('99.0.0',true));
  assert.equal(await page.locator('.update').count(),0);
  await page.evaluate(()=>window.goBack());
  await page.waitForSelector('.update');await shot('update-ready');await cmd('later');
  assert(!await page.evaluate(()=>window.installed));
  await cmd('check');await page.waitForSelector('.update');await cmd('install');
  assert(await page.evaluate(()=>window.installed));
  assert.deepEqual(await page.evaluate(()=>window.checks),[false,true,true]);
  await page.setViewportSize({width:960,height:600});
  await cmd('area:0');await cmd('room:0');await page.waitForTimeout(280);await shot('scale');
  await tap('#audio');await cmd('station:2');await cmd('musicToggle');await cmd('sfx');await tap('#close');
  assert(await page.evaluate(()=>state.radio===2&&!state.sound&&!state.music&&playing===-1));
  await page.evaluate(()=>camera.center(15,45));
  for(let i=1;i<=6;i++){
   await tap('#tv');assert.equal(await page.evaluate(()=>state.tv),i%6);
  }
  await tap('#play');await page.waitForTimeout(250);await shot('activity');
  await cmd("fun:delivery");
  for(let n=0;n<3;n++){
   const id=await page.evaluate(()=>delivery.requested[delivery.done]);
   await page.locator("[data-index=\""+id+"\"]").dragTo(page.locator("#receiver"));
  }
  assert.equal(await page.evaluate(()=>state.deliveries[0]),1);await tap("#play");
  await cmd('fun:0');
  const pair=await page.evaluate(()=>gameRound.cards.indexOf(gameRound.cards[0],1));
  await cmd('fun:cell0');await cmd('fun:cell'+pair);
  assert.equal(await page.evaluate(()=>gameRound.matched.length),2);
  await cmd('fun:menu');await cmd('fun:2');
  for(let i=0;i<3;i++)await cmd('fun:cell'+await page.evaluate(()=>gameRound.choices.indexOf(gameRound.order[gameRound.progress])));
  assert.equal(await page.evaluate(()=>state.wins[0][2]),1);
  console.log('OK intro, map bounds, update, music, TV, matching and order');
  await page.evaluate(()=>{
   for(let r=0;r<rooms.length;r++){
    move(r);
    for(let mode=0;mode<5;mode++){
     startRound(mode);
     if(mode===1)gameRound.busy=false;
     for(let n=0;gameRound&&n<15;n++){
      const q=gameRound;
      if(mode===0){
       const i=q.cards.findIndex((_,j)=>!q.matched.includes(j));
       playAction('cell'+i);playAction('cell'+q.cards.indexOf(q.cards[i],i+1));
      }else if(mode===3){
       const i=q.parts.findIndex((v,j)=>v!==j);
       playAction('cell'+i);playAction('cell'+q.parts.indexOf(i));
      }else playAction('cell'+(mode===1?q.notes[q.progress]:q.choices.indexOf(q.order[q.progress])));
     }
     if(gameRound)throw Error('stuck '+r+' '+mode);
    }
    activities();playAction('special');activityEffect('weather');
   }
  });
  assert.deepEqual(errors,[]);
  console.log('OK five activities, special action and weather in all 27 rooms');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
