
'use strict';
const firstRealm=19;
function installWorlds(){
 const actions=['Taksi melintas','Seluncuran','Luncurkan roket','Peri bunga','Beri makan ikan','Duduk di takhta','Turunkan salju','Tetaskan telur'];
 const zones=[[9,14,81,39],[2,15,37,32],[3,12,22,48],[8,18,80,41],[5,15,90,46],[44,24,13,34],[3,16,94,44],[75,23,23,37]];
 realms.forEach((name,t)=>{
  const n=firstRealm+t;
  rooms.push(name);routes.push([n]);backgrounds.push(t<4?'jelajah':'pesona');
  spots.push([[n===24?'throne':'magic',actions[t],...zones[t]]]);
  const keys=Array.from({length:8},(_,i)=>kitKey(t,i));
  themes.push([name,keys.join(' '),actions[t],'realm']);
  outings.push([['Taksi','Berenang','Roket','Peri bunga','Beri makan','Takhta','Salju','Telur dino'][t],keys[0]]);
  chatLines.push([n===poolRoom?'Ketuk air untuk berenang, atau coba seluncuran!':'Coba ketuk mainannya!','Buka Bengkel untuk merakit mainanmu sendiri.']);
  lineIndex.push(0);
 });
 spots[poolRoom].push(['lounger','Kursi kolam',73,32,25,15],['pool','Berenang',0,48,100,34]);
 cushions.lounger=[[79,90],41];cushions.throne=[[50.5],52];
}
function seedWorld(){
 const n=state.room;
 if(n<firstRealm||state.visitedRealms?.[n])return;
 const t=n-firstRealm;
 const layout=n===poolRoom?[[0,15,69],[1,74,61],[2,86,77],[4,30,80],[3,62,96]]:
  [[0,16,75],[1,29,91],[2,60,76],[3,73,92],[4,85,73],[5,42,79]];
 for(const [i,x,y] of layout){
  if(state.items.filter(here).length>=18)break;
  put(kitKey(t,i),{x,y});
 }
 state.visitedRealms??={};state.visitedRealms[n]=true;
}
function realmTile(n){
 const tile=(n-firstRealm)%4;
 return 'background-image:url('+backdrop(n)+');background-size:200.5% 200.5%;background-position:'+(tile%2*100)+'% '+(tile>=2?100:0)+'%';
}
function puzzleImage(n,piece){
 const x=piece%4,y=Math.floor(piece/4);
 if(n<firstRealm)return '<img alt="" src="'+backdrop(n)+'" style="left:-'+x*100+'%;top:-'+y*100+'%">';
 return '<span class="puzzleTile" style="'+realmTile(n)+';left:-'+x*100+'%;top:-'+y*100+'%"></span>';
}
function worldList(){
 const dest=el('destinations');
 if(!dest||!dest.hidden)return;
 dest.hidden=false;
 dest.innerHTML='<section class="worldCards"><h2>Dunia baru</h2>'+realms.map((name,i)=>{
  const n=i+firstRealm;
  return tile('room:'+n,name,'<span class="vista" style="'+realmTile(n)+'"></span>',state.room===n);
 }).join('')+'<button class="areaBack" data-cmd="areas">Tutup</button></section>';
}
let design;
function openMaker(){
 clearUI();hush();drawTray();drawRack();
 const t=Math.max(0,state.room-firstRealm);
 design={t,i:0,m:0,f:t%7};
 panel.className='maker';
 show('Bengkel mainan','<div id="benchBody"></div>');
 drawMaker();
}
function drawMaker(){
 const {t,i,m,f}=design;
 const key=kitKey(t,i,m,f);
 const button=(cmd,html,title,active=false)=>'<button class="'+(active?'chosenPart':'')+'" data-cmd="make:'+cmd+'" aria-label="'+title+'">'+html+'</button>';
 el('benchBody').innerHTML=
 '<div class="drawers">'+realms.map((name,j)=>button('t'+j,svg(modelArt(j,0)),name,j===t)).join('')+'</div>'+
 '<div class="build"><div><h3>'+realms[t]+'</h3><div class="parts">'+many(16,j=>button('i'+j,svg(modelArt(t,j)),modelName(t,j),i===j))+'</div></div>'+
 '<div><h3>'+modelName(t,i)+'</h3>'+button('try',picture(key),'Coba mainan')+
 '<div class="motors">'+many(8,j=>button('m'+j,motionGlyph[j],motions[j],m===j))+'</div>'+
 '<div class="motors">'+many(7,j=>button('f'+j,svg(emblem(j)),powers[j],f===j))+'</div>'+
 '<strong>'+motions[m]+' · '+powers[f]+'</strong></div></div>'+
 pill('make:random','Acak','play')+pill('make:try','Coba','heart')+pill('make:add','Buat','plus');
}
function buildToy(v){
 if(v==='random'){
  design.i=Math.floor(Math.random()*16);design.m=Math.floor(Math.random()*8);design.f=Math.floor(Math.random()*7);
 }else if(v==='add'||v==='try'){
  const {t,i,m,f}=design,key=kitKey(t,i,m,f);
  if(v==='try')return launchKit(key,panel.querySelector('[data-cmd="make:try"]'));
  if(!create(key))return;
  const item=state.items.at(-1);
  closePanel();camera.center(item.x,item.y-10);render();launchKit(key,itemNode(item));return;
 }else design[v[0]]=+v.slice(1);
 drawMaker();
 if(v[0]==='m'||v[0]==='f')buildToy('try');
}
function launchKit(k,node){
 if(!node)return;
 const [t,i,m,f]=readKit(k);
 const shifts=[
  ['translateY(-95%)'],['rotate(180deg)','rotate(360deg)'],
  ['translate(-30%,-45%) rotate(-12deg)','translate(30%,-65%) rotate(12deg)'],
  ['translateX(-70%)','translateX(70%)'],['rotate(-26deg)','rotate(26deg)','rotate(-26deg)','rotate(26deg)'],
  ['scale(1.3,.7)','translateY(-90%)','scale(1.25,.8)','translateY(-50%)'],
  ['translate(65%,-50%)','translateY(-100%)','translate(-65%,-50%)'],['scale(1.65)']
 ];
 const img=node.querySelector('svg');
 img.getAnimations().forEach(a=>a.cancel());
 img.animate(['none',...shifts[m],'none'].map(transform=>({transform})),{duration:1020,easing:'ease-in-out'});
 const host=node.closest('#panel')||world;
 const rect=node.getBoundingClientRect(),parent=host.getBoundingClientRect();
 for(let j=0;j<7;j++){
  const bit=document.createElement('i'),angle=j*Math.PI*2/7;
  bit.className='kitBit';bit.innerHTML=svg(emblem(f));
  bit.style.left=rect.left+rect.width/2-parent.left+'px';bit.style.top=rect.top+rect.height/2-parent.top+'px';
  host.append(bit);
  const dx=Math.cos(angle)*rect.width*.92,dy=Math.sin(angle)*rect.width*.82-rect.height*.5;
  bit.animate([{transform:'scale(.4)'},{transform:'translate('+dx+'px,'+dy+'px)',opacity:1,offset:.65},
   {transform:'translate('+dx*1.2+'px,'+(dy-15)+'px) scale(.6)',opacity:0}],{duration:940}).onfinish=()=>bit.remove();
 }
 sound(['pop','wash','page','drop','pop','coin','lift'][f]);
 if(host===world)say(modelName(t,i)+' · '+powers[f]);
}
function worldMagic(){
 const t=state.room-firstRealm;
 if(t===1)return goSwim(35,63,true);
 if(t===5)return act('throne');
 if(t===6){
  state.weather??={};state.weather[state.room]=state.weather[state.room]===4?0:4;
  return render();
 }
 if(t===7&&create(kitKey(7,1)))render();
 if(t===4){
  for(let i=0;i<8;i++){
   const food=document.createElement('i');
   food.className='pellet';food.style.left=(42+Math.random()*16)+'%';
   scene.append(food);
   food.animate([{top:'10%',opacity:1},{top:'32%',opacity:1},{top:'38%',opacity:0}],
    {duration:1800,delay:i*110}).onfinish=()=>food.remove();
  }
 }
 const paths=[
  [1,2,22,98,34,1],null,[0,14,48,14,-18,1],[1,25,53,82,22,6],
  [1,94,40,9,38,7],null,null,[1,89,54,43,60,2]
 ];
 const [idx,x,y,endX,endY,count]=paths[t];
 for(let j=0;j<count;j++){
  const obj=document.createElement('div');obj.className='magicToy';
  obj.innerHTML=svg(modelArt(t,idx));
  scene.append(obj);
  const h=y+(j%3-1)*8;
  obj.animate([{left:x+'%',top:y+'%',scale:.2,opacity:0},
   {left:(x+endX)/2+'%',top:(h+endY)/2-10+'%',scale:1,opacity:1,offset:.52},
   {left:endX+'%',top:(endY+j%3*4)+'%',scale:1,opacity:0}],{duration:2600,delay:j*240}).onfinish=()=>obj.remove();
 }
 sound('lift');
}

function enterWater(a,x,y){
 stand(a,{x:clamp(x,7,93),y:clamp(y,52,76)+9*actorScale(a)});
 a.pose='swim';
}
function goSwim(x=50,y=65,slide=false){
 clearUI();
 const a=current();
 if(!here(a)){
  show('Ayo berenang!',grid([18,19,0,1].map(id=>tile('splash:'+id,atActor(id).name,face(atActor(id)))).join(''))+
   pill('swimFriends','Teman lain','people'));
  return;
 }
 const old=actorNode(a)?.getBoundingClientRect(),rect=world.getBoundingClientRect();
 const from=old?{x:100*(old.left+old.width/2-rect.left)/rect.width,y:100*(old.bottom-rect.top)/rect.height}:{x:a.x,y:a.y};
 enterWater(a,x,y);render();
 const node=actorNode(a);
 const frame=(u,v)=>({left:u+'%',top:v+'%'});
 const route=slide?[frame(18,31),frame(7,40),frame(13,47),frame(24,44),frame(27,55),frame(a.x,a.y)]:
  [frame(from.x,from.y),frame((from.x+a.x)/2,(from.y+a.y)/2-2),frame(a.x,a.y)];
 const duration=slide?1450:clamp(28*Math.hypot(a.x-from.x,(a.y-from.y)/2),520,2350);
 node.classList.add('paddling');
 node.animate(route,{duration,easing:'ease-in-out'}).onfinish=()=>{
  if(!node.isConnected)return;
  node.classList.remove('paddling');bubble(a.x,a.y-9*actorScale(a));
 };
 sound('wash');
}
function floatInPool(src,x,y){
 const pos={x:clamp(x,7,93),y:clamp(y+5,56,81)};
 if(src.kind==='loose'){delete src.item.support;Object.assign(src.item,pos)}
 else if(create(src.k,pos))take(src);else return;
 bubble(pos.x,pos.y-4);sound('wash');
}
function waterRing(){
 return '<span class="waterHalo">'+svg(e(50,48,46,10,'none','#ddffff',3)+e(50,46,37,9,'none',gold,8)+p('M19 51L29 54M69 54L80 51','none',white,8)+p('M11 59q10 -5 20 0t20 0t20 0t20 0','none','#ddffff',3))+'</span>';
}

// The same toy can be played on the ground or in someone's hand.
function toyAction(src){
 const [t,i,,fx]=readKit(src.k);
 const actor=src.kind==='hand'?atActor(src.ref):current();
 const x=src.item?.x??actor.x,y=src.item?.y??actor.y;
 if(state.room===poolRoom&&t===1&&i<8&&here(actor)&&actor.pose==='swim'){
  goSwim(x,clamp(y-8,54,75));return;
 }
 if(i===13){
  // A surprise box unwraps into the corresponding miniature.
  const [,j,m,f]=readKit(src.k);
  const gift=kitKey(t,j-8,m,f);
  if(src.item)src.item.k=gift;else actor[src.side]=gift;
  render();say('Kejutan! '+modelName(t,j-8));return;
 }
 switch(fx){
 case 0:
  for(const a of state.actors.filter(a=>here(a)&&a.pose==='stand'))react(a,'dance','silent');
  break;
 case 1:bubble(x,y-9);break;
 case 2:case 3:
  state.weather??={};
  const value=fx===2?2:4;
  state.weather[state.room]=state.weather[state.room]===value?0:value;
  scene.querySelector('.weather')?.remove();
  if(state.weather[state.room])scene.insertAdjacentHTML('beforeend',weatherLayer(state.room));
  save();break;
 case 4:
  if(here(actor)&&actor.pose!=='sleep'){
   actor.mood=3;const node=actorNode(actor);
   if(node&&src.item)node.innerHTML=sprite(actor)+(actor.pose==='swim'?waterRing():'');
   save();speak(actor,'Aku suka '+modelName(t,i).toLowerCase()+' ini!');
  }break;
 case 5:
  for(const o of state.items.filter(o=>here(o)&&furnishings.includes(o.k))){
   o.tint=((o.tint||0)+1)%palette.length;
   itemNode(o)?.style.setProperty('--hue',palette[o.tint]+'deg');
  }
  save();break;
 case 6:
  for(const o of state.items.filter(o=>here(o)&&o!==src.item&&isKit(o.k)).slice(0,4)){
   itemNode(o)?.animate([{translate:'0 0'},{translate:'0 -50%'},{translate:'0 0'}],{duration:530});
  }
 }
}
