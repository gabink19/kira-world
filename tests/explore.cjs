const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const enter=require('./enter.cjs');

async function run(){
 const browser=await chromium.launch({executablePath:process.env.KIRA_BROWSER||undefined,
  args:process.env.KIRA_BROWSER?['--disable-dev-shm-usage','--disable-gpu']:[]});
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:800,height:360}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.goto(pathToFileURL(resolve('app/src/main/assets/index.html')).href);await enter(page);
  const key=v=>'[data-cmd="mini:'+v+'"]';
  await page.tap('#play');await page.tap(key('ideas'));
  await page.tap(key('path1'));await page.tap(key('visit1'));
  await page.tap(key('dish0'));
  await page.tap(key('addserve'));
  assert.equal(await page.evaluate(()=>pastime.n),0);
  await page.locator(key('addegg')).dragTo(page.locator('.skillet'));
  assert.equal(await page.evaluate(()=>pastime.n),1);
  await page.tap(key('pot'));await page.tap('#close');
  assert.equal(await page.evaluate(()=>!!state.stickers),false);
  await page.tap('#pan');
  assert.equal(await page.locator('.menuGrid button').count(),6);
  const result=await page.evaluate(()=>{
   const check=(test,msg)=>{if(!test)throw Error(msg)};
   const press=v=>{
    const node=panel.querySelector('[data-cmd="mini:'+v+'"]');
    check(node,'No button '+v+' in '+state.room);
    activate(node);
   };
   const checkLayout=()=>{
    for(const el of panel.querySelectorAll('button')){
     const r=el.getBoundingClientRect();
     check(r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,'overflow '+state.room+' '+el.dataset.cmd);
    }
   };
   const stock=JSON.stringify(state.stock),coins=state.coins;
   state.pan='egg';
   for(const [i,[dish,steps]] of dishes.entries()){
    openPlay();press('dish'+i);checkLayout();
    for(const k of steps)press('add'+k);
    check(state.items.at(-1).k===dish&&pastime.done,'dish '+dish);
   }
   check(state.pan==='egg'&&JSON.stringify(state.stock)===stock,'inventory changed');
   for(let room=0;room<19;room++){
    if(room===1)continue;
    move(room);act('explore');checkLayout();
    const q=pastime;
    if([5,11,13].includes(room)){
     for(let i=0;i<5;i++)press('key'+i%3);
     press('finish');
    }else{
     for(let i=0;i<24&&!q.done;i++){
      press('hint');
      const hint=panel.querySelector('[data-cmd^="mini:key"].picked');
      check(hint,'no hint '+room);
      press('key'+answer(q));
     }
    }
    check(q.done&&state.stickers[room],'not finished '+room);
   }
   check(state.coins===coins,'penalty');
   closePanel();move(0);
   const [a,b]=state.actors,k=atActor(18);
   for(const [id,[points,height]] of Object.entries(cushions)){
    seatAt(a,id,points[0]);seatAt(k,id,points[0]);
    check(k.y===height+5*actorScale(k),'hip '+id);
    if(points.length>1)check(a.x!==k.x&&a.pose==='sit','shared '+id);
   }
   for(const kind of seating){
    const o=put(kind,{x:45,y:90});
    seatAt(a,kind,45,o);
    check(a.chair===o.id,'chair '+kind);
    const before=a.x;
    drop({kind:'loose',item:o,k:kind},60,69,{});
    check(a.x===before+15,'move '+kind);
    drop({kind:'loose',item:o,k:kind},0,0,{type:'tidy'});
    check(a.pose==='stand'&&!a.chair,'remove '+kind);
   }
   move(2);seatAt(k,'stool',65);render();
   return [k.x,k.y,k.anchor];
  });
  await page.reload();await enter(page);
  assert.deepEqual(await page.evaluate(()=>{const k=atActor(18);return [k.x,k.y,k.anchor]}),result);
  assert.equal(await page.evaluate(()=>Object.keys(state.stickers).length),19);
  assert.deepEqual(errors,[]);
  console.log('OK 19 activities, 6 dishes, no penalty, seats, stickers, reload');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
