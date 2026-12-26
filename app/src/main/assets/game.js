'use strict';
const el=id=>document.getElementById(id);
const rooms=['Ruang keluarga','Dapur','Kamar tidur','Pasar pagi','Pantai','Studio Kira','Pendopo','Panggung wayang','Teras kunang-kunang','Kebun atas','Kamar mandi','Kedai Roti','Warung Teh','Rumah Anggrek','Balai Gamelan','Studio Foto','Ruang Lukis','Dermaga','Kios Es'];
const backgrounds=['ruang','dapur','kamar','pasar','pantai','studio','pendopo','panggung','teras','kebun','mandi','kedai','warung','bunga','gamelan','foto','lukis','dermaga','eskrim'];
const backdrop=n=>(n===8&&!state.night?'siang':backgrounds[n])+'.png';
// Coordinates are percentages of the original 2:1 scenes.
const spots=[
 [['tv','Televisi',9,38,13,18],['sofa','Sofa',31,45,38,27],['music','Gitar',69,38,7,33],['shelf','Rak mainan',77,12,21,58],['story','Wayang',2,8,25,29]],
 [['fridge','Kulkas',0,16,16,60],['sink','Cuci tangan',24,33,14,21],['pan','Wajan',56,36,14,19],['rice','Penanak nasi',81,35,11,18],['cake','Kukusan',92,35,8,18]],
 [['bed','Tempat tidur',9,42,29,34],['light','Lampu',1,33,8,19],['mirror','Cermin',57,24,16,27],['closet','Lemari',76,10,23,61]],
 [['sell','Kasir',89,42,8,17],['fruit','Buah segar',2,24,30,45],['cloth','Batik',34,24,30,45],['snacks','Jajanan',67,24,22,45]],
 [['tree','Kelapa',6,12,12,14],['bench','Saung',5,37,22,30],['sea','Laut',26,35,50,31],['deck','Kursi pantai',79,49,17,22]],
 [['light','Lampu kiri',12,9,10,17],['lightRight','Lampu kanan',78,9,10,17],['paint','Palet cat',83,30,16,23]],
 [['music','Kendang',11,43,26,25],['light','Lentera kiri',19,17,10,18],['lightRight','Lentera kanan',71,17,10,18]],
 [['story','Gunungan',12,15,13,46],['music','Kendang',75,43,15,21]],
 [['flies','Kunang-kunang',20,36,60,16],['light','Lentera kiri',19,18,10,18],['lightRight','Lentera kanan',71,18,10,18]],
 [['tree','Petik kelapa',10,14,11,19],['harvest','Petik pisang',82,24,10,19],['waterCan','Rawat tanaman',29,51,10,17]],
 [['mirror','Cermin',6,10,16,25],['tap','Keran',5,36,18,16],['bathTowel','Ambil handuk',23,21,6,26],
  ['shower','Pancuran',29,9,11,14],['bath','Bak mandi',28,36,41,37],['flush','Siram toilet',72,38,10,34],['bathbox','Lemari mandi',86,38,12,32]],
 bakerySpots,
 [['teaJar','Tuang teh',12,25,25,35,'tea'],['sweets','Ambil klepon',61,34,27,25,'cake']],
 [['waterCan','Siram tanaman',18,35,15,20],['orchid','Ambil pot bunga',64,28,24,38,'pot']],
 [['gong','Bunyikan gong',15,44,13,22],['music','Main kendang',68,44,23,23]],
 [['studioCamera','Ambil kamera',15,24,19,33,'cameraToy'],['royal','Ambil mahkota',65,30,21,31,'crown']],
 [['paint','Warnai perabot',12,23,26,41],['canvas','Ambil lukisan',60,18,29,36,'view']],
 [['catch','Ambil ikan',11,33,27,29,'fish'],['fishing','Ambil pancing',63,21,25,42,'rod']],
 [['icebox','Ambil es',11,27,28,35,'ice'],['coco','Ambil kelapa',61,29,27,32,'coconut']]
];
addStorage();
installWorlds();
installVehicles();
spots[2].push(['stool','Bangku rias',60,58,10,15]);
spots[6].push(['woven','Duduk di tikar',25,72,50,17]);
spots[8].push(['rug','Duduk di karpet',28,71,44,13]);
const saveKey='kira-world-1';
function initial(){
 return {room:0,night:false,sound:true,tv:false,active:0,pan:null,bag:[],next:4,
  actors:['Kira','Bima','Ayu','Danu'].map((name,i)=>({id:i,name,room:[0,0,2,1][i],x:[37,60,48,40][i],y:[88,85,89,90][i],skin:[0,1,2,4][i],color:[0,1,2,1][i],hair:i,dress:[0,1,5,2][i],mood:0,pose:'stand',hold:null})),
  items:[{id:4,k:'ball',x:49,y:93,room:0}]};
}
let state=initial();
try{const raw=localStorage.getItem(saveKey);if(raw)state=JSON.parse(raw)}catch{}
const current=()=>state.actors[state.active];
const here=a=>a.room===state.room;
const stage=el('stage'),tools=el('tools'),scene=el('scene'),objects=el('objects'),shade=el('shade'),panel=el('panel');
let decorPage=0,group=0;
let player,timeout,drag,tray='',rack='',edgeTimer,castTimer;
const world=el('world'),cursor=el('cursor');
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const circle=n=>(n+rooms.length)%rooms.length;
const itemBy=id=>state.items.find(o=>o.id===Number(id));
const atActor=id=>state.actors[Number(id)];
const inMarket=k=>rackRoom[k]===3;
function upgrade(){
 if(!state.version||state.version<2)upgradeLegacy();
 if(state.version===2){
  addGuests();
  for(const [room,k,x,y] of [[6,'seat',80,80],[7,'book',50,96],[8,'lamp',79,77],[9,'banana',21,78]]){
   put(k,{x,y},room);
  }
  state.version=3;
 }
 if(state.version===3){
  addSiblings();
  state.version=4;
 }
 // Add missing shelves without refilling emptied slots on reload.
 for(const [id,list] of Object.entries(racks))state.stock[id]??=[...list];
 restoreSeats();
}
function upgradeLegacy(){
 for(const a of state.actors){
  a.left=null;a.right=a.hold||null;a.hat=null;delete a.hold;
 }
 Object.assign(state,{version:2,coins:6,water:false,stock:{},cast:0});
 for(const [key,contents] of Object.entries(racks))state.stock[key]=[...contents];
 for(const [room,k,x,y] of [[0,'cat',19,89],[1,'tea',73,52],[2,'pillow',29,64],
    [3,'seat',50,86],[4,'rod',33,91],[4,'shell',67,94],[4,'shell',81,78]]){
   state.items.push({id:++state.next,room,k,x,y});
 }
 state.actors.push({id:4,name:'Nia',room:3,x:30,y:90,skin:3,color:1,hair:2,dress:0,mood:0,pose:'stand',hat:'hat',left:null,right:null},
  {id:5,name:'Raka',room:4,x:54,y:87,skin:1,color:0,hair:1,dress:6,mood:0,pose:'stand',hat:null,left:null,right:null});
}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(state))}catch{say('Penyimpanan penuh. Permainan hanya tersimpan sementara.')}}
function say(message){
 clearTimeout(timeout);el('toast').textContent=message;
 timeout=setTimeout(()=>el('toast').textContent='',2100);
}
const place=(x,y)=>'left:'+x+'%;top:'+y+'%;';
function burst(x,y,k='heart'){
 const b=document.createElement('div');b.className='burst';b.style.cssText=place(x,y);
 b.innerHTML=icon(k);world.append(b);setTimeout(()=>b.remove(),1150);
}
function round(id,k,title,pos){
 return '<button class="round" id="'+id+'" aria-label="'+title+'" style="'+pos+'">'+roundArt(id,k)+'</button>';
}
const shape=k=>furnitureWidth[k]||({seat:12,table:18,cat:11,pot:10,lamp:10,rod:11,pillow:10}[k]||8);
upgrade();
const face=a=>avatar({...a,pose:'stand'},true);
const sprite=(a,ghost=false)=>avatar(ghost?{...a,pose:'stand'}:a)+
 ['left','right','hat','band'].map(side=>a[side]?'<span class="gear '+side+'" data-pick="hand:'+a.id+':'+side+'" aria-label="'+label(a[side])+'">'+picture(a[side])+'</span>':'').join('');
function character(a){
 const scale=actorScale(a);
 const pose=a.pose==='sleep'&&a.chair?'sleep sideways':a.pose;
 return '<button class="entity actor '+pose+(a.id===state.active?' active':'')+'" data-pick="person:'+a.id+'" aria-label="'+a.name+'" style="'+place(a.x,a.y)+'width:'+11.1*scale+'%;height:'+31*scale+'%;--blink-delay:-'+(a.id*1.37%5)+'s;z-index:'+Math.round(a.y)+'">'+sprite(a)+(a.pose==='swim'?waterRing():'')+'</button>';
}
function loose(o){
 const w=shape(o.k);
 const layer={pillow:40,mat:4,view:5,cubby:9,cot:12,couch:13,seat:25,table:32}[o.k]||Math.round(o.y+65);
 const style=place(o.x,o.y)+'width:'+w+'%;height:'+w*2+'%;z-index:'+layer+';--hue:'+palette[o.tint||0]+'deg';
 return '<button data-pick="loose:'+o.id+'" data-kind="'+o.k+'" class="entity item '+(o.on?'glow':'')+(o.room===poolRoom&&o.y>=56&&o.y<=81?' drifting':'')+'" aria-label="'+label(o.k)+'" style="'+style+'">'+keepsakeArt(o.k,o.pattern)+'</button>';
}
const star=svg(p('M50 3Q55 44 97 50Q55 55 50 97Q45 55 3 50Q45 44 50 3',white,'#ef9b38',6));
function sceneContent(n){
 let html=(n<firstRealm?interior(n):"")+spots[n].map(([id,title,x,y,w,h,supply])=>
  '<button class="spot" id="'+id+'" '+(supply?'data-pick="supply:'+supply+'" ':n===11?bakeryPick(id):'')+'aria-label="'+title+'" style="'+place(x,y)+'width:'+w+'%;height:'+h+'%"></button>'+
  '<div class="spark" style="'+place(x+w*.68,y+2)+'">'+star+'</div>').join('');
 if(n===circuitRoom||n===siteRoom)html+=parking(n);
 if(n===11)html+=ovenView();
 if(n===10)html+=bathScene();
 html+=roomFX(n);if(!n)html+=broadcast();
 if(n===1){
  if(state.pan)html+='<div class="steam" style="'+place(62,38)+'">♨</div><button id="ingredient" aria-label="Ambil bahan" data-pick="pan" style="'+place(58,30)+'">'+picture(state.pan)+'</button>';
  if(state.water)html+='<div class="water"></div>';
 }
 if(n===4&&state.cast)html+='<button id="float" class="'+(state.cast<Date.now()?'bite':'')+'" aria-label="Tarik pancing">'+svg(p('M50 0V56')+c(50,60,22,pink)+p('M31 59H69','none',white,7)+e(50,85,43,6,'none',white))+'</button>';
 return html;
}
function render(){
 const n=state.room;
 stage.classList.toggle('night',state.night);
 seedWorld();
 scene.style.backgroundSize=n>=firstRealm?'200.5% 200.5%':'';
 scene.style.backgroundPosition=n>=firstRealm?realmPosition(n):'';
 scene.style.backgroundImage='url('+backdrop(n)+')';
 world.classList.toggle('shadow',n===7&&!!state.shadow);
 scene.innerHTML=sceneContent(n);
 tools.innerHTML=round('play','play','Aktivitas','left:16.5%')+round('map','map','Peta','left:1.4%')+round('time',state.night?'moon':'sun','Ganti waktu','left:9%')+
  '<button id="location">'+icon('house')+rooms[n]+'</button>'+
  round('zoom',camera.zoom===1?'plus':'minus','Zoom','')+round('audio','radio','Radio dan suara','right:9%')+round('help','help','Cara bermain','right:1.4%')+
  round('prev','left','Sebelumnya','left:.6%')+round('next','right','Berikutnya','right:.6%')+
  round('people','people','Teman','left:1.5%')+round('bag','bag','Tas','right:1.5%')+
  round('decor','house','Perabot','left:10%;top:auto;bottom:3%')+
  round('maker','play','Bengkel mainan','right:24%')+
  (n===3||n===11?'<button id="coins">'+coin+state.coins+'</button>':'')+
  '<button id="explore" aria-label="'+outings[n][0]+'">'+picture(outings[n][1])+'<span>'+outings[n][0]+'</span></button>'+
  (n===1?round('recipes','book','Resep','right:10%;top:auto;bottom:3%'):'')+
  '<button id="tidy" aria-label="Rapikan">'+icon('trash')+'</button>';
 el('bag').dataset.count=state.bag.length;
 objects.innerHTML=state.actors.filter(here).map(character).join('')+state.items.filter(here).map(loose).join('');
 camera.nextRoom=-1;camera.paint();camera.warm();
 if(drag?.moved&&drag.code)stage.querySelectorAll('#world [data-pick],#neighbor [data-source]').forEach(node=>{
  if((node.dataset.pick||node.dataset.source)===drag.code)node.classList.add('lifted');
 });
 drawRack();drawTray();save();greetRoom();if(!stage.classList.contains('starting'))score();
}
function pick(code,title,html){
 return '<button data-pick="'+code+'" aria-label="'+title+'">'+html+'</button>';
}
function drawRack(){
 const box=el('cabinet');
 const opening=box.dataset.rack!==rack;
 box.dataset.rack=rack;box.className=rack;
 if(!rack){box.innerHTML='';scene.querySelector('.opening')?.remove();return}
 const contents=state.stock[rack];
 box.innerHTML='<div class="shelves">'+contents.map((k,i)=>k?pick('stock:'+rack+':'+i,label(k),picture(k)):'<span></span>').join('')+'</div>'+
  '<div class="rail"><button id="refill" aria-label="Isi kembali">'+(inMarket(rack)?coin+' 1':'↻')+'</button><button id="shut" aria-label="Tutup rak">'+icon('close')+'</button></div>';
 revealStorage(box,rack,opening);
}
function drawTray(){
 const box=el('tray'),a=current();
 box.className=tray;
 if(!tray){box.innerHTML='';return}
 let body='';
 if(tray==='notes')body=['Do','Re','Mi','Fa','Sol','La','Si','Do'].map((v,i)=>
  '<button data-cmd="note:'+i+'" style="background:hsl('+i*43+',85%,80%)">'+v+'</button>').join('');
 if(tray==='people'){
  const start=group?6+(group-1)*3:0;
  const tabs=groups.map((name,i)=>'<button data-cmd="group:'+i+'" aria-pressed="'+(i===group)+'">'+name+'</button>').join('');
  const roster=group?state.actors.slice(start,start+3):[atActor(kikiId),atActor(raraId),...state.actors.slice(0,6)];
  const faces=roster.map(o=>
   pick('friend:'+o.id,o.name,face(o)+'<span>'+o.name+'</span>')).join('');
  body='<div><div class="groups">'+tabs+'</div><div class="roster">'+faces+'</div></div>';
 }
 if(tray==='bag'||tray==='decor'){
  const list=tray==='bag'?state.bag:catalog;
  body=list.map((k,i)=>tray==='decor'&&Math.floor(i/5)!==decorPage?'':pick(tray+':'+i,label(k),picture(k))).join('')||'<small>Masukkan mainanmu di sini!</small>';
 }
 if(tray==='decor')body+='<button id="more" aria-label="Perabot lain">'+icon('right')+'<small>'+(decorPage+1)+'/'+Math.ceil(catalog.length/5)+'</small>'+'</button>';
 if(tray==='mood')body=many(4,i=>pick('mood:'+i,['Santai','Senang','Kaget','Suka'][i],face({...a,mood:i})))+
  (closestFriend(a)?'<button id="pair" class="pair" aria-label="Sapa teman">'+icon('heart')+'</button>':'')+
  '<button id="dance" aria-label="Menari">♫</button><button id="edit" aria-label="Penampilan">'+svg(shirt(a.dress))+'</button>';
 box.innerHTML=body+'<button id="hide" aria-label="Tutup">'+icon('close')+'</button>';
}
function closePanel(){stopMotors();pastime=null;gameRound=null;panel.className='';shade.hidden=true;panel.innerHTML=''}
function show(title,body){
 say('');panel.innerHTML=round('close','close','Tutup','')+'<h1>'+title+'</h1>'+body;shade.hidden=false;
}
const pill=(cmd,title,iconName)=>'<button class="pill" data-cmd="'+cmd+'">'+(iconName?icon(iconName):'')+title+'</button>';
const tile=(cmd,title,img,sel=false)=>'<button class="tile '+(sel?'selected':'')+'" data-cmd="'+cmd+'">'+img+title+'</button>';
const grid=(body,cls='')=>'<div class="grid '+cls+'">'+body+'</div>';
function clearUI(){tray='';rack='';closePanel();say('')}
function move(n){
 el('firefly')?.remove();const old=state.room;
 state.room=circle(n);clearUI();camera.enter();
 const a=state.actors.find(here);if(a)state.active=a.id;
 render();tone([392,523]);
 if(!drag&&state.room===5&&!state.visitedStudio){
  state.visitedStudio=true;save();decorPage=1;toggleTray('decor');say('Yuk, tata studio! Ketuk sofa untuk ganti warna.');
 }
 if(old!==state.room)world.animate([{opacity:.82},{opacity:1}],{duration:120});
}
window.goBack=()=>{
 if(delivery){clearDelivery();return true}
 if(el('destinations')&&!el('destinations').hidden){el('destinations').hidden=true;offerUpdate();return true}
 if(!el('intro').hidden){el('intro').click();return true}
 if(stage.classList.contains('starting')){
  if(panel.classList.contains('island'))return false;
  welcome();return true;
 }
 if(!shade.hidden||tray||rack){clearUI();render();return true}
 welcome();return true;
};
function editor(){
 const a=current();
 show(a.name,'<div class="portrait">'+avatar({...a,pose:'stand'})+'</div>'+
 ['Ekspresi','Rambut','Warna rambut','Kulit'].map((v,i)=>pill('edit:'+i,v)).join('')+'<br>'+
 pill('wardrobe','Ganti baju')+(a.pose!=='stand'?pill('wake','Berdiri'):'')+pill('done','Selesai','heart'));
}
function cookBook(){
 show('Resep dapur',pill('mini:open','Masak bersama','play')+grid(recipes.map(([a,b,k])=>tile('start:'+a,label(k)+'<small>'+label(a)+' + '+label(b)+'</small>',picture(k))).join(''),'recipes')+
 (state.pan?pill('empty','Ambil '+label(state.pan)):pill('fridge','Buka kulkas')));
}
function slot(person=false){
 const xs=person?[38,62,21,79,50]:[50,71,28,60,39,81,18];
 const rows=person?[87,74]:[94,74,54];
 const used=(person?state.actors:state.items).filter(here);
 for(const y of rows)for(const x of xs)if(!used.some(a=>Math.abs(a.x-x)<(person?14:8)&&Math.abs(a.y-y)<(person?30:15)))return {x,y};
 return {x:50,y:94};
}
function create(k,pos=slot()){
 if(state.items.filter(here).length>=18){say('Wah, sudah ramai! Simpan dulu di tas, yuk.');return false}
 state.items.push({id:++state.next,k,room:state.room,...pos});return true;
}
function put(k,pos=slot(),room=state.room){
 const o={id:++state.next,k,room,...pos};state.items.push(o);return o;
}
function remove(item){
 state.items=state.items.filter(o=>o!==item);
 for(const o of state.items)if(o.support===item.id){
  delete o.support;o.y=clamp(item.y,75,96);
 }
}
function stand(a,pos){Object.assign(a,pos,{room:state.room,pose:'stand',chair:null,anchor:null})}
function bubble(x,y){
 for(let i=0;i<7;i++){
  const b=document.createElement('span');b.className='bubble';b.style.cssText=place(x+i-3,y);
  b.style.animationDelay=(i%3)*.1+'s';world.append(b);setTimeout(()=>b.remove(),1200);
 }
}
function react(a,kind,k){
 const node=objects.querySelector('[data-pick="person:'+a.id+'"]');
 if(!node)return;
 if(kind==='eat'){
  burst(a.x,a.y-38);node.classList.add('yum');
  const bite=document.createElement('div');bite.className='bitefood';bite.innerHTML=picture(k);
  bite.style.cssText=place(a.x,a.y-23);world.append(bite);setTimeout(()=>bite.remove(),500);
 }else if(kind==='dance'){
  node.classList.add('dancing');setTimeout(()=>node.classList.remove('dancing'),1680);
  node.animate([{rotate:'-9deg',translate:'0 0'},{rotate:'8deg',translate:'0 -8%'},{rotate:'-9deg',translate:'0 0'}],{duration:420,iterations:4});
  burst(a.x,a.y-40,'sun');if(k!=='silent')tone([392,523,587,659,784,659,523,392,523]);
 }
}
function toggleTray(type){tray=tray===type?'':type;rack='';drawRack();drawTray()}
function openRack(id){
 rack=rack===id?'':id;tray='';render();tone([370,494]);
}
function fishNow(){
 if(state.cast){
  if(Date.now()<state.cast){say('Ssst… tunggu ikannya menggigit!');return}
  if(!create('fish',{x:40,y:78}))return;
  state.cast=0;tone([523,659,784]);burst(40,66);render();return;
 }
 state.cast=Date.now()+1600;
 clearTimeout(castTimer);
 castTimer=setTimeout(()=>{
  if(state.cast&&state.room===4){el('float')?.classList.add('bite');tone([880,988]);say('Ada ikan! Cepat ketuk pelampungnya!')}
 },1650);
 render();
}
function act(id,tapX,tapY){
 const a=current();
 if(racks[id])return openRack(id);
 if(['people','bag','decor'].includes(id))return toggleTray(id);
 switch(id){
 case 'maker':return openMaker();
 case 'magic':return worldMagic();
 case 'pool':return goSwim(tapX,tapY);
 case 'gong':tone([131,196,262],.25);burst(21,51,'sun');return;
 case 'oven':return openOven();
 case 'register':return bakeryOrder();
 case 'bath':case 'shower':case 'tap':case 'flush':case 'bathTowel':return bathroom(id);
 case 'more':decorPage=(decorPage+1)%Math.ceil(catalog.length/5);drawTray();return;
 case 'next':case 'prev':rack='';drawRack();return camera.step(id==='next'?1:-1);

 case 'map':case 'location':
  return showMap();
 case 'zoom':camera.resize(camera.zoom===1?1.28:1);render();return;
 case 'audio':return radioMenu();
 case 'play':return activities();
 case 'paint':return activityEffect('paint');
 case 'waterCan':case 'sprout':return activityEffect('garden');
 case 'harvest':create('banana');break;
 case 'flies':
  for(let i=0;i<8;i++)burst(25+i*7,30+(i%3)*6,'sun');
  tone([659,784,988]);return;
 case 'lightRight':case 'light':case 'time':state.night=!state.night;break;
 case 'tv':return changeChannel();
 case 'hide':tray='';break;
 case 'shut':rack='';break;
 case 'refill':
  if(inMarket(rack))return say('Satu barang seharga satu koin');
  state.stock[rack]=state.stock[rack].map((k,i)=>k||racks[rack][i]);break;
 case 'music':toggleTray('notes');tone([392,523,659]);return;
 case 'story':
  if(state.room===7){
   show('Pentas para ksatria','<p>Di pendopo, kendang berbunyi. Srikandi memberi aba-aba, Arjuna membentangkan layar dan Gatotkaca menyalakan lentera. Siapa yang tampil pertama?</p>'+pill('showtime','Mulai pentas','heart'));
   return;
  }
  show('Kancil dan kendi','<div style="height:5em">'+icon('book')+'</div><p>Kancil menemukan kendi berisi sedikit air. Ia memasukkan kerikil satu per satu hingga air naik. Kini semua teman bisa minum!</p>'+pill('done','Tamat','heart'));return;
 case 'pair':{const b=closestFriend(a);if(b)meet(a,b);return}
 case 'dance':tray='';render();react(a,'dance');return;
 case 'edit':case 'mirror':if(!here(a))return toggleTray('people');editor();return;
 case 'lounger':case 'throne':case 'woven':case 'rug':case 'stool':case 'sofa':case 'bed':case 'bench':case 'deck':
  if(!here(a))return toggleTray('people');tray='';seatAt(a,id,tapX??a.x);break;
 case 'rice':case 'cake':case 'tree':create(id==='tree'?'coconut':id);break;
 case 'recipes':cookBook();return;
 case 'pan':case 'explore':return openPlay();
 case 'sink':state.water=!state.water;break;
 case 'float':fishNow();return;
 case 'sea':if(state.cast)return fishNow();say('Seret pancing ke laut, lalu ketuk pelampung saat bergerak.');return;
 case 'coins':if(state.room===11)return bakeryOrder();
 case 'sell':say('Jual ikan, gelang, atau masakan dengan menyeretnya ke kasir.');return;
 case 'help':
  show('Yuk, main bareng!','<p>Geser untuk menjelajah ruangan. Ketuk peta untuk pindah tempat. Mau pindah rumah? Bawa temanmu ke ikon peta!</p><p>Seret benda ke tangan, makanan ke mulut, dan pakaian ke badan. Ketuk bola di tangan untuk mengoper. Seret teman ke teman lain untuk menyapa.</p><p>Ketuk kompas hijau atau geser peta ke kiri untuk Dunia baru. Coba seluncuran di Kolam Renang! Tombol perkakas membuka Bengkel. Pilih benda, gerak dan efek, lalu ketuk Buat.</p>'+pill('reset','Atur ulang')+pill('done','Main','heart'));return;
 default:tray='';rack='';
 }
 render();tone();
}
function command(text){
 const [cmd,v]=text.split(':'),a=current();
 if(cmd==='vehicles')return vehicleMap();
 if(cmd==='motor')return motorAction(v);
 if(cmd==='friends')return findFriends();
 if(cmd==='friendRoom')return followFriend(+v);
 if(cmd==='daylight')return setMapLight();
 if(cmd==='worlds')return worldList();
 if(cmd==='workshop')return openMaker();
 if(cmd==='make')return buildToy(v);
 if(cmd==='splash'){state.active=+v;stand(current(),{x:35,y:92});return goSwim(35,63,true)}
 if(cmd==='swimFriends'){clearUI();toggleTray('people');return}
 if(cmd==='area')return chooseArea(+v);
 if(cmd==='areas'){el('destinations').hidden=true;offerUpdate();return}
 if(cmd==='visit')return command('room:'+v);
 if(cmd==='check')return checkVersion(true);
 if(cmd==='later')return welcome();
 if(cmd==='install'){welcome();window.KiraUpdates?.install();return}
 if(cmd==='mini')return playChoice(v);
 if(cmd==='fun')return playAction(v);
 switch(cmd){
 case 'showtime':{
  clearUI();
  const actors=state.actors.filter(here);
  if(!actors.length){toggleTray('people');return}
  render();
  actors.forEach(a=>react(a,'dance','silent'));
  tone([392,523,659,784,659,523]);return;
 }
 case 'group':group=+v;drawTray();return;
 case 'room':stage.classList.remove('starting');return move(+v);
 case 'station':state.radio=+v;state.music=true;save();score();radioMenu();return;
 case 'auto':delete state.radio;state.music=true;save();score();radioMenu();return;
 case 'musicToggle':state.music=state.music===false;save();score();radioMenu();return;
 case 'sfx':state.sound=!state.sound;save();sound('pop');radioMenu();return;
 case 'note':{
  tone([[262,294,330,349,392,440,494,523][+v]]);
  const dancers=state.actors.filter(b=>here(b)&&b.pose==='stand');
  for(const b of dancers){
   const node=objects.querySelector('[data-pick="person:'+b.id+'"]');
   node.animate([{translate:'0 0'},{translate:'0 -8%'},{translate:'0 0'}],{duration:280});
  }
  burst(72,45,+v%2?'heart':'sun');return;
 }
 case 'reset':show('Mulai dari awal?','<p>Semua isi rumah, teman, dan barang akan kembali seperti semula.</p>'+pill('done','Batal')+pill('confirm','Atur ulang'));return;
 case 'confirm':state=initial();upgrade();clearUI();decorPage=0;group=0;camera.resize();camera.enter();break;
 case 'edit':{
  const field=['mood','hair','color','skin'][+v];
  a[field]=(a[field]+1)%(field==='skin'?skins.length:field==='hair'?hairCount:4);
  render();editor();return;
 }
 case 'wake':stand(a,slot(true));break;
 case 'wardrobe':show('Baju '+a.name,grid(clothes.map((name,i)=>tile('wear:'+i,name,svg(shirt(i)),a.dress===i)).join('')));return;
 case 'wear':a.dress=+v;burst(a.x,a.y-39);break;
 case 'fridge':rack='fridge';break;
 case 'start':{
  if(!state.pan){
   const slot=state.stock.fridge.indexOf(v);
   if(slot>=0){state.pan=v;state.stock.fridge[slot]=null}
   else say(v==='melon'?'Ambil semangka di pasar.':'Isi kembali bahan di kulkas.');
  }
  rack='fridge';break;
 }
 case 'empty':if(create(state.pan))state.pan=null;break;
 }
 closePanel();tray='';render();tone();
}
// Resolve the source once. A drag keeps its source until the drop succeeds,
// including when the player crosses into another room.
function source(node){
 const [kind,ref,side]=node.dataset.pick.split(':'),a=atActor(ref);
 let k;
 switch(kind){
 case 'person':case 'friend':return {kind,a};
 case 'loose':return {kind,item:itemBy(ref),k:itemBy(ref).k};
 case 'hand':k=a[side];break;
 case 'stock':k=state.stock[ref][side];break;
 case 'supply':case 'baked':k=ref;break;
 case 'pan':k=state.pan;break;
 case 'decor':k=catalog[ref];break;
 case 'bag':k=state.bag[ref];break;
 case 'mood':return {kind,ref};
 }
 return {kind,k,ref,side};
}
function take(src,replacement=null){
 switch(src.kind){
 case 'loose':
  if(seating.includes(src.item.k))leaveChair(src.item);
  if(replacement){src.item.k=replacement;delete src.item.pattern}
  else remove(src.item);
  return;
 case 'hand':atActor(src.ref)[src.side]=replacement;return;
 case 'bag':state.bag.splice(+src.ref,1,...(replacement?[replacement]:[]));return;
 case 'stock':
  if(inMarket(src.ref))state.coins--;
  else {state.stock[src.ref][src.side]=replacement;return}
  break;
 case 'baked':state.oven=null;break;
 case 'pan':state.pan=null;break;
 }
 if(replacement)put(replacement);
}
function point(ev){
 return camera.point(ev);
}
function inside(node,x,y){
 if(!node||!node.getClientRects().length)return false;
 const r=node.getBoundingClientRect(),[sx,sy]=camera.screen(x,y);
 return sx>=r.left&&sx<=r.right&&sy>=r.top&&sy<=r.bottom;
}
function hit(src,x,y){
 const {a,k}=src;
 if(!a&&inside(el('bag'),x,y))return {type:'bag',node:el('bag')};
 if(!a&&inside(el('tidy'),x,y))return {type:'tidy',node:el('tidy')};
 const spot=spots[state.room].find(([id,,l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
 const id=spot?.[0];
 if(a){
  if(id==='pool'||id==='magic'&&state.room===poolRoom)return {type:'swim',slide:id==='magic',node:el(id)};
  const buddy=state.actors.find(b=>b!==a&&here(b)&&b.pose==='stand'&&Math.abs(b.x-x)<5&&Math.abs(y-(b.y-19*actorScale(b)))<10);
  if(buddy)return {type:'greet',b:buddy,node:actorNode(buddy)};
  const chair=chairAt(x,y);
  if(chair&&!(id==='bed'&&chair.k==='pillow'))return {type:'seat',chair,node:objects.querySelector('[data-pick="loose:'+chair.id+'"]')};
  if(cushions[id]||id==='bed'||id==='bath')return {type:id,node:el(id)};
  return {};
 }
 if(rack&&!inMarket(rack)&&inside(el('cabinet'),x,y)){
  const cell=[...el('cabinet').querySelector('.shelves').children].findIndex(t=>inside(t,x,y));
  return {type:'store',cell,node:el('cabinet')};
 }
 if(isKit(k)){
  const mate=state.items.find(o=>here(o)&&o!==src.item&&isKit(o.k)&&Math.abs(o.x-x)<4&&Math.abs(o.y-y-8)<7);
  if(mate)return {type:'swap',other:mate,node:itemNode(mate)};
 }
 if(id==='pool'&&(isKit(k)||['boat','duck','ball'].includes(k)))return {type:'drift',node:el(id)};
 if(id==='oven'&&['banana','egg'].includes(k))return {type:'bake',node:el(id)};
 if(id==='bath'&&['boat','duck'].includes(k))return {type:'floatToy',node:el(id)};
 if(id==='tap'&&state.tap&&!furnishings.includes(k))return {type:'wash',node:el(id)};
 if(k==='rod'&&id==='sea'||id==='sell'||id==='pan'&&recipes.some(pair=>pair.slice(0,2).includes(k)))return {type:id,node:el(id)};
 if(id==='sink'&&state.water)return {type:'wash',node:el(id)};
 const near=state.items.filter(here).find(o=>o!==src.item&&Math.abs(x-o.x)<shape(o.k)/2&&Math.abs(y-o.y+shape(o.k))<shape(o.k)&&
   (o.k==='shell'&&k==='shell'||o.k==='cat'&&(k==='fish'||readyFood.includes(k))||['table','cubby'].includes(o.k)&&!furnishings.includes(k)));
 if(near)return {type:near.k,other:near,node:objects.querySelector('[data-pick="loose:'+near.id+'"]')};
 const b=state.actors.filter(here).sort((l,r)=>r.y-l.y).find(o=>Math.abs(x-o.x)<7&&y>=o.y-34*actorScale(o)&&y<=o.y);
 if(b&&!furnishings.includes(k)){
  if((washKit.includes(k)||k==='bottle')&&y<b.y-13*actorScale(b))return {type:'care',b,node:actorNode(b)};
  const side=x<b.x?'left':'right';
  const type=k==='beads'?'band':k.startsWith('dress')?'dress':hats.includes(k)&&y<b.y-16*actorScale(b)?'hat':
   readyFood.includes(k)&&y<b.y-15*actorScale(b)&&Math.abs(x-b.x)<6?'eat':side;
  return {type,b,node:objects.querySelector('[data-pick="person:'+b.id+'"]')};
 }

 if(id==='shelf'&&!rack)return {type:'store',storage:id,node:el(id)};
 return {};
}
function drop(src,x,y,t){
 const {a,k,kind}=src,{type,b,other}=t;
 if(a){
  state.active=a.id;
  if(type==='swim'){enterWater(a,x,y);return}
  if(type==='greet')return meet(a,b);
  if(type)seatAt(a,type,x,t.chair);
  else stand(a,{x:clamp(x,9,91),y:clamp(y+15.5*actorScale(a),68,96)});
  return;
 }
 if(kind==='stock'&&inMarket(src.ref)&&state.coins<1)return say('Koinmu habis. Yuk, jual ikan di pasar!');
 switch(type){
 case 'swap':{
  const [t,i,m,f]=readKit(k),[u,j,r,s]=readKit(other.k);
  const first=kitKey(t,i,f===s?r:m,s),second=kitKey(u,j,f===s?m:r,f);
  if(kind==='loose')src.item.k=first;
  else if(kind==='bag')state.bag[+src.ref]=first;
  else if(kind==='hand')atActor(src.ref)[src.side]=first;
  else if(kind==='stock')state.stock[src.ref][src.side]=first;
  else return;
  other.k=second;burst(other.x,other.y-15);say(f===s?'Tukar gerakan!':'Tukar efek!');return;
 }
 case 'drift':return floatInPool(src,x,y);
 case 'tidy':
  if(['stock','decor'].includes(kind))return;
  if(['cat','rod'].includes(k))return say('Simpan di tas atau letakkan kembali.');
  take(src);return;
 case 'bag':
  if(kind==='bag')return;
  if(state.bag.length>=8)return say('Tasmu penuh! Keluarkan dulu satu benda, ya.');
  take(src);state.bag.push(k);tone();return;
 case 'store':{
  const key=t.storage||rack,stock=state.stock[key];
  const pos=t.cell>=0&&!stock[t.cell]?t.cell:stock.indexOf(null);
  if(pos<0)return say('Rak sudah penuh. Ambil satu dulu, yuk!');
  take(src);stock[pos]=k;return;
 }
 case 'bake':return bake(src);
 case 'pan':{
  if(kind==='pan')return;
  if(!state.pan){take(src);state.pan=k;tone();return}
  const pair=recipes.find(([one,two])=>one===state.pan&&two===k||two===state.pan&&one===k);
  if(!pair)return say('Belum cocok. Yuk, intip buku resep!');
  take(src);state.pan=null;put(pair[2],{x:62,y:46});burst(62,40,'sun');tone([523,659,784]);return;
 }
 case 'sea':fishNow();return;
 case 'sell':{
  const price=k==='fish'?3:k==='beads'?4:k==='loaf'||recipes.some(row=>row[2]===k)?5:0;
  if(!price)return say('Kasir menerima ikan, gelang, dan masakan.');
  take(src);state.coins+=price;say('Hore, laku! +'+price+' koin');burst(91,45,'sun');tone([784,988,1175]);return;
 }
 case 'cat':take(src);burst(other.x,other.y-18);tone([659,880,659]);return;
 case 'shell':take(src);other.k='beads';burst(other.x,other.y-13,'sun');tone();return;
 case 'table':case 'cubby':{
  const base=type==='table'?22:y<other.y-18?19:7;
  take(src);put(k,{x:other.x+clamp(x-other.x,-5,5),y:other.y-base,support:other.id});return;
 }
 case 'care':{
  if(kind==='stock'||kind==='bag'||kind==='decor'){
   if(!create(k))return;
   take(src);
  }
  rack='';state.active=b.id;useToy(k,b.x,b.y-7,b);return;
 }
 case 'floatToy':{
  const pos={x:clamp(x,33,63),y:49};
  if(kind==='loose'){delete src.item.support;Object.assign(src.item,pos,{room:10})}
  else if(create(k,pos))take(src);else return;
  state.tub=true;useToy(k,pos.x,pos.y);rack='';return;
 }
 case 'wash':
  if(state.room===10){bubble(14,45);sound('wash');say('Sudah bersih!');return}
  state.water=false;
  if(kind==='loose'){delete src.item.support;Object.assign(src.item,{room:1,x:30,y:52})}
  else if(create(k,{x:30,y:52}))take(src);
  bubble(30,44);tone();return;
 case 'eat':
  take(src);state.active=b.id;b.mood=1;tone([523,659,784]);return;
 case 'band':case 'hat':case 'left':case 'right':case 'dress':{
  if(kind==='hand'&&+src.ref===b.id&&src.side===type)return;
  const old=type==='dress'?'dress'+b.dress:b[type];
  if(kind==='hand'&&old&&((src.side==='hat'&&!hats.includes(old))||(src.side==='band'&&old!=='beads'))){
   take(src);put(old);
  }else take(src,old);
  b[type]=type==='dress'?+k.slice(5):k;state.active=b.id;
  if(type==='dress'||type==='hat')burst(b.x,b.y-35);
  tone([523]);return;
 }
 }
 const pos=restAt(k,x,y);
 if(kind==='loose'){
  if(['table','cubby'].includes(k))for(const o of state.items){
   if(o.support===src.item.id)
    Object.assign(o,{room:state.room,x:pos.x+o.x-src.item.x,y:pos.y+o.y-src.item.y});
  }
  if(seating.includes(k))relocateChair(src.item,pos);
  delete src.item.support;Object.assign(src.item,pos,{room:state.room});return src.item;
 }else if(create(k,pos)){
  const placed=state.items[state.items.length-1];take(src);return placed;
 }
}
function tapSource(src,node){
 const {kind,ref,a,item,k}=src;
 if(kind==='baked')return openOven();
 if((kind==='loose'||kind==='hand')&&isKit(k)){
  launchKit(k,node);return toyAction(src);
 }
 if(kind==='hand'&&k==='ball'&&passBall(src))return;
 if(kind==='mood'){current().mood=+ref;tray='';burst(current().x,current().y-39);render();return}
 if(kind==='friend'){state.active=a.id;if(!here(a))stand(a,slot(true));camera.center(a.x,a.y-20);tray='';render();return}
 if(kind==='person'){
  if(a.pose!=='stand'){stand(a,{x:a.x,y:a.pose==='swim'?95:88});tray=''}
  else tray=tray==='mood'&&state.active===a.id?'':'mood';
  state.active=a.id;rack='';render();tip(a);return;
 }
 if(kind==='loose'){
  if(tapToy(k,item,node))return;
  if(seating.includes(k)&&here(current())&&!(tray==='decor'&&furnitureWidth[k])){
   seatAt(current(),k,current().x,item);tray='';render();return;
  }
  if(furnitureWidth[k]){item.tint=((item.tint||0)+1)%palette.length;render();tone();return}
  if(k==='lamp'){item.on=!item.on;render();return}
  if(k==='book')return act('story');
  if(k==='rod'&&here(item)&&state.room===4)return fishNow();
  if(k==='cat'){
   burst(item.x,item.y-18);tone([784,988,659]);
   const friends=state.actors.filter(here);
   const friend=here(current())?current():friends[0];
   if(friend){
    const start=[item.x,item.y];item.x=clamp(friend.x+(item.x<friend.x?-10:10),9,91);item.y=clamp(friend.y+4,75,96);
    save();node.style.left=item.x+'%';node.style.top=item.y+'%';
    node.animate([{left:start[0]+'%',top:start[1]+'%'},{left:item.x+'%',top:item.y+'%'}],{duration:500});
   }
  }
  else tone([523]);
  node.animate([{translate:'0 0'},{translate:'0 -64%'},{translate:'0 0'},{translate:'0 -23%'},{translate:'0 0'}],{duration:630});
  return;
 }
 if(kind==='stock'&&inMarket(ref)&&state.coins<1)return say('Jual ikan untuk mendapatkan koin.');
 if(create(k)){take(src);tray='';tone();render()}
}
function activate(target,tapX,tapY){
 if(target.id==='destinations'){target.hidden=true;return}
 if(stage.classList.contains('starting')&&(target===shade||target.closest('#close'))){welcome();return}
 if(target===shade){closePanel();return}
 const button=target.closest('button');
 if(!button){if(shade.hidden){tray='';rack='';render()}return}
 const node=target.closest('[data-pick]');
 if(node)return tapSource(source(node),node);
 if(button.id==='close')closePanel();
 else if(button.dataset.cmd)command(button.dataset.cmd);
 else if(shade.hidden)act(button.id,tapX,tapY);
}
function hover(x,y){
 const {src}=drag;
 const [sx,sy]=camera.screen(x,y);
 cursor.style.left=sx+'px';cursor.style.top=sy+'px';
 drag.target?.classList.remove('target');
 if(shade.hidden&&inside(el('map'),x,y)){
  cancelAnimationFrame(edgeTimer);drag.dir=0;
  showMap();drag.atlas=true;
 }
 if(drag.atlas){
  const target=mapTarget(sx,sy);
  drag.target=target;target?.classList.add('target');
  cursor.dataset.tip=target?target.getAttribute('aria-label')||target.textContent:'Pilih tujuan';
  return;
 }
 const t=hit(src,x,y);drag.target=t.node;t.node?.classList.add('target');
 for(const f of state.actors.filter(here)){
  if(f!==src.a)actorNode(f)?.style.setProperty('--look',clamp((x-f.x)*.5,-4,4)+'px');
 }
 const hints={swap:'Tukar efek',swim:'Berenang',drift:'Apungkan',throne:'Duduk',lounger:'Duduk',sofa:'Duduk',bench:'Duduk',deck:'Duduk',woven:'Duduk',rug:'Duduk',stool:'Duduk',flush:'Duduk',bed:'Tidur',care:'Pakai',bath:'Mandi',floatToy:'Apungkan',cubby:'Taruh',seat:'Istirahat',greet:'Sapa',band:'Pakai',eat:'Suap',left:'Pegang',right:'Pegang',dress:'Pakai',hat:'Pakai',bag:'Simpan',pan:'Masak',sea:'Pancing',tidy:'Rapikan',sell:'Jual',shell:'Rangkai',wash:'Cuci',store:'Taruh',cat:'Beri makan'};
 cursor.dataset.tip=hints[t.type]||'';
 const dir=sy>stage.clientHeight*.79||sy<stage.clientHeight*.15?0:
  sx>stage.clientWidth*.95?1:sx<stage.clientWidth*.05?-1:0;

 if(dir!==drag.dir){
  drag.dir=dir;cancelAnimationFrame(edgeTimer);
  if(dir)followEdge(dir);
 }
}
function followEdge(dir){
 let last=performance.now();
 function tick(){
  if(!drag||drag.dir!==dir||drag.atlas)return;
  const now=performance.now();
  // Pause briefly on the far edge of a seam to make a precise drop possible.
  if(now<last){edgeTimer=requestAnimationFrame(tick);return}
  const step=stage.clientWidth*Math.min(50,now-last)/1400;
  const gap=dir>0?-camera.x:camera.x-camera.limitX;
  const aligned=gap>0&&gap<=step;
  if(adjacent(dir)===null&&(dir<0?camera.x<=0:camera.x>=camera.limitX))return;
  camera.scroll(dir*(aligned?gap:step));
  last=now+(aligned?430:0);
  const [x,y]=camera.point(drag.pointer);
  hover(x,y);
  if(drag?.dir===dir)edgeTimer=requestAnimationFrame(tick);
 }
 edgeTimer=requestAnimationFrame(tick);
}
stage.addEventListener('pointerdown',ev=>{
 if(drag||ev.button!==0||!ev.isPrimary)return;
 camera.stop();hush();
 let origin=ev.target;
 if(shade.hidden&&!origin.closest('#tools,#cabinet,#tray')&&camera.focus(ev.clientX)){
  origin=document.elementFromPoint(ev.clientX,ev.clientY)||world;
 }
 const [x,y]=point(ev),node=origin.closest('[data-pick]');
 stage.setPointerCapture(ev.pointerId);
 drag={x,y,clientX:ev.clientX,lastX:ev.clientX,clientY:ev.clientY,id:ev.pointerId,node,origin,code:node?.dataset.pick,
  src:node?source(node):null,swipe:shade.hidden&&!node&&world.contains(origin)};
});
stage.addEventListener('pointermove',ev=>{
 if(!drag||drag.id!==ev.pointerId)return;
 const [x,y]=point(ev),{node,src}=drag;
 if(!drag.moved&&Math.hypot(ev.clientX-drag.clientX,ev.clientY-drag.clientY)<6)return;
 if(!drag.moved&&node&&src.kind!=='mood'){
  const w=src.a?11.1*actorScale(src.a):shape(src.k);
  cursor.innerHTML=src.a?sprite(src.a,true):keepsakeArt(src.k,src.item?.pattern);
  cursor.style.width=w*camera.width/100+'px';cursor.style.height=(src.a?31*actorScale(src.a):w*2)*camera.height/100+'px';
  sound('lift');stage.classList.add('moving');node.classList.add('lifted');
  if(!src.a)stage.classList.add('carrying');
  if(node.closest('#tray')){tray='';drawTray()}
 }
 drag.moved=true;
 if(swipePlay(drag,ev,false))return;
 if(drag.swipe){
  if(rack){rack='';drawRack()}
  camera.pan(drag,ev);
 }else if(node&&src.kind!=='mood'){
  drag.pointer={clientX:ev.clientX,clientY:ev.clientY};
  hover(x,y);
 }
});
function finish(ev){
 if(!drag||ev.pointerId!==drag.id)return;
 const d=drag;
 if(ev.type==='pointerup'&&d.moved&&d.src&&!d.atlas&&d.src.kind!=='mood'&&
    !document.elementFromPoint(ev.clientX,ev.clientY)?.closest('#tools,#cabinet'))camera.focus(ev.clientX);
 const [x,y]=point(ev);drag=null;
 const t=d.moved&&d.src&&!d.atlas?hit(d.src,x,y):{};
 cancelAnimationFrame(edgeTimer);
 stage.classList.remove('moving','carrying');cursor.innerHTML='';
 d.target?.classList.remove('target');camera.paint();
 if(d.atlas){
  const dest=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-cmd^="room:"]');
  closePanel();
  if(ev.type!=='pointerup'||!dest){render();return}
  const room=Number(dest.dataset.cmd.split(':')[1]);
  if(d.src.kind==='stock'&&inMarket(d.src.ref)&&!state.coins){render();say('Koin habis');return}
  // Furniture also moves every object resting on it.
  const incoming=d.src.a||d.src.item?.room===room?0:1+(d.src.item?
   state.items.filter(o=>o.support===d.src.item.id).length:0);
  if(incoming&&state.items.filter(o=>o.room===room).length+incoming>18){
   render();say('Ruangan penuh');return;
  }
  move(room);
  const target=slot(!!d.src.a);
  const placed=drop(d.src,target.x,target.y-(d.src.a?15.5*actorScale(d.src.a):shape(d.src.k)),{});
  camera.center(target.x,target.y-20);render();
  if(placed)land(placed,target.y-32);
  return;
 }
 if(ev.type!=='pointerup'){render();return}
 if(!d.moved){
  if(d.swipe&&!d.origin.closest('button')&&y>67&&!tray&&!rack&&here(current())){
   walk(current(),x,y);return;
  }
  activate(d.origin,d.x,d.y);return;
 }
 if(panel.classList.contains('island'))return switchAtlas(ev.clientX-d.clientX,ev.clientY-d.clientY);
 if(swipePlay(d,ev,true))return;
 if(d.swipe)return;
 if(!d.src||d.src.kind==='mood')return;
 sound(({pan:'cook',eat:'eat',wash:'wash',sell:'coin'})[t.type]||'drop');
 const placed=drop(d.src,x,y,t);render();
 if(placed)land(placed,y);
 if(d.src.a&&!t.type){
  actorNode(d.src.a)?.classList.add('land');
  if(d.src.kind==='friend')tip(d.src.a);
 }
 if(t.type==='swim'){
  if(t.slide)goSwim(35,63,true);else{bubble(d.src.a.x,d.src.a.y-9*actorScale(d.src.a));sound('wash')}
 }
 if(d.src.a&&t.type==='bath')speak(d.src.a,'Byur! Ambil bebek dari lemari, yuk!');
 if(t.type==='eat'&&!serveOrder(t.b,d.src.k))speak(t.b,'Mmm, enak! Terima kasih!');
 if(t.type==='dress')speak(t.b,'Wah, aku suka baju ini!');
 if(t.type==='eat')react(t.b,'eat',d.src.k);
 if(t.type==='pan'&&!state.pan)objects.querySelector('[data-kind][style*="left:62%"]')?.classList.add('cooked');
}
stage.addEventListener('pointerup',finish);
stage.addEventListener('pointercancel',finish);
stage.addEventListener('lostpointercapture',finish);
stage.addEventListener('click',ev=>{if(ev.detail===0)activate(ev.target)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')window.goBack()});
window.addEventListener('resize',()=>camera.resize(camera.zoom));
camera.resize();
render();
boot();
