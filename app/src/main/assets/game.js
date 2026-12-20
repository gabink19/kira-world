'use strict';
const el=id=>document.getElementById(id);
const rooms=['Ruang keluarga','Dapur','Kamar tidur'];
const backgrounds=['ruang','dapur','kamar'];
// Coordinates are percentages of the original 2:1 scenes.
const spots=[
 [['tv','Televisi',9,38,13,18],['sofa','Sofa',31,45,38,27],['music','Gitar',69,38,7,33],['shelf','Rak mainan',77,12,21,58],['story','Wayang',2,8,25,29]],
 [['fridge','Kulkas',0,16,16,60],['sink','Cuci tangan',24,33,14,21],['pan','Wajan',56,36,14,19],['rice','Penanak nasi',81,35,11,18],['cake','Kukusan',92,35,8,18]],
 [['bed','Tempat tidur',9,42,29,34],['light','Lampu',1,33,8,19],['mirror','Cermin',57,24,16,27],['closet','Lemari',76,10,23,61]]
];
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
let player,timeout,drag;
function save(){try{localStorage.setItem(saveKey,JSON.stringify(state))}catch{say('Penyimpanan penuh. Permainan hanya tersimpan sementara.')}}
function say(message){
 clearTimeout(timeout);el('toast').textContent=message;
 timeout=setTimeout(()=>el('toast').textContent='',2100);
}
function tone(notes=[523,659]){
 if(!state.sound||!window.AudioContext)return;
 try{
  player=player||new AudioContext();
  if(player.state==='suspended')player.resume();
  notes.forEach((freq,i)=>{
   const osc=player.createOscillator(),gain=player.createGain(),t=player.currentTime+.14*i;
   osc.frequency.value=freq;osc.type='sine';osc.connect(gain);gain.connect(player.destination);
   gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.11,t+.016);
   gain.gain.exponentialRampToValueAtTime(.001,t+.32);osc.start(t);osc.stop(t+.33);
  });
 }catch{}
}
const place=(x,y)=>'left:'+x+'%;top:'+y+'%;';
function burst(x,y,k='heart'){
 const b=document.createElement('div');b.className='burst';b.style.cssText=place(x,y);
 b.innerHTML=icon(k);stage.append(b);setTimeout(()=>b.remove(),1150);
}
function round(id,k,title,pos){
 return '<button class="round" id="'+id+'" aria-label="'+title+'" style="'+pos+'">'+icon(k)+'</button>';
}
function render(){
 const n=state.room;
 stage.classList.toggle('night',state.night);
 scene.style.backgroundImage='url('+backgrounds[n]+'.png)';
 scene.innerHTML=spots[n].map(([id,title,x,y,w,h])=>
  '<button class="spot" id="'+id+'" aria-label="'+title+'" style="'+place(x,y)+'width:'+w+'%;height:'+h+'%"></button>'+
  '<div class="spark" style="'+place(x+w*.7,y+2)+'">'+svg(p('M50 3Q55 44 97 50Q55 55 50 97Q45 55 3 50Q45 44 50 3',white,'#ef9b38',6))+'</div>').join('');
 if(!n&&state.tv)scene.innerHTML+='<div id="screen">'+avatar(state.actors[2],true)+'</div>';
 if(n===1&&state.pan)scene.innerHTML+='<div class="steam" style="'+place(62,38)+'">♨</div><div style="position:absolute;pointer-events:none;'+place(59,33)+'width:6%">'+picture(state.pan)+'</div>';
 tools.innerHTML=round('map','map','Peta rumah','left:1.4%')+
  round('time',state.night?'moon':'sun','Ganti waktu','left:9%')+
  '<button id="location">'+icon('house')+rooms[n]+'</button>'+
  round('audio',state.sound?'sound':'mute','Suara','right:9%')+
  round('help','help','Cara bermain','right:1.4%')+
  round('prev','left','Ruang sebelumnya','left:.6%')+round('next','right','Ruang berikutnya','right:.6%')+
  round('people','people','Teman','left:1.5%')+round('bag','bag','Tas','right:1.5%');
 el('bag').dataset.count=state.bag.length;
 objects.innerHTML=[...state.actors,...state.items].filter(here).map(a=>{
  const person=!!a.name,w=person?15:8,h=person?42:16;
  const art=person?avatar(a)+(a.hold?'<span class="held">'+picture(a.hold)+'</span>':''):picture(a.k);
  return '<button data-id="'+a.id+'" aria-label="'+(a.name||label(a.k))+'" class="entity '+(person?'actor '+a.pose:'item')+'" style="'+place(a.x,a.y)+'width:'+w+'%;height:'+h+'%;z-index:'+Math.round(a.y+(person?0:70))+'">'+art+'</button>';
 }).join('');
 save();
}
function closePanel(){shade.hidden=true;panel.innerHTML=''}
function show(title,body){
 say('');panel.innerHTML=round('close','close','Tutup','')+'<h1>'+title+'</h1>'+body;shade.hidden=false;
}
window.goBack=()=>{
 if(!shade.hidden){closePanel();return true}
 if(state.room!==0){move(0);return true}
 return false;
};
const pill=(cmd,title,iconName)=>'<button class="pill" data-cmd="'+cmd+'">'+(iconName?icon(iconName):'')+title+'</button>';
const tile=(cmd,title,img,sel=false)=>'<button class="tile '+(sel?'selected':'')+'" data-cmd="'+cmd+'">'+img+title+'</button>';
const grid=(body,cls='')=>'<div class="grid '+cls+'">'+body+'</div>';
function move(n){
 state.room=(n+3)%3;
 const a=state.actors.find(here);if(a)state.active=a.id;
 closePanel();render();tone([392,523]);
}
function friends(){
 show('Panggil teman',grid(state.actors.map(a=>tile('call:'+a.id,a.name,avatar(a,true),here(a))).join(''))+
 '<p class="hint">Pilih teman untuk membawanya ke sini.</p>');
}
function editor(){
 const a=current();
 show(a.name,'<div class="portrait">'+avatar({...a,pose:'stand'})+'</div>'+
 ['Ekspresi','Rambut','Warna rambut','Kulit'].map((v,i)=>pill('edit:'+i,v)).join('')+'<br>'+
 pill('wardrobe','Ganti baju')+(a.hold?pill('drop','Taruh '+label(a.hold)):'')+
 (a.pose!=='stand'?pill('wake','Berdiri'):'')+pill('done','Selesai','heart'));
}
function catalog(type){
 const keys=type==='bag'?state.bag:type==='fridge'?pantry:type==='shelf'?playthings:clothes.map((_,i)=>'dress'+i);
 const titles={bag:'Tas Kira',fridge:'Isi kulkas',shelf:'Rak mainan',closet:'Lemari pakaian'};
 show(titles[type],(keys.length?grid(keys.map((k,i)=>tile(type==='bag'?'unpack:'+i:'get:'+k,label(k),picture(k))).join('')):'<p>Seret benda ke tas untuk membawanya ke ruangan lain.</p>')+
 (type==='fridge'?pill('recipes','Buku resep','book'):'')+
 (type==='closet'?'<p class="hint">Ambil baju, lalu seret ke teman.</p>':''));
}
function cookBook(){
 show('Buku resep',grid(recipes.map(([a,b,k])=>tile('start:'+a,label(k)+'<small>'+label(a)+' + '+label(b)+'</small>',picture(k))).join(''),'recipes')+
 (state.pan?'<p>Di wajan ada '+label(state.pan)+'.</p>'+pill('empty','Ambil kembali'): '<p>Pilih resep untuk menaruh bahan pertama di wajan.</p>')+pill('fridge','Buka kulkas'));
}
function slot(person=false){
 const xs=person?[38,62,21,79,50]:[50,71,28,60,39,81,18];
 const rows=person?[87,74]:[94,74,54];
 const used=(person?state.actors:state.items).filter(here);
 for(const y of rows)for(const x of xs)if(!used.some(a=>Math.abs(a.x-x)<(person?14:8)&&Math.abs(a.y-y)<(person?30:15)))return {x,y};
 return {x:50,y:94};
}
function create(k,pos=slot()){
 if(state.items.filter(here).length>=18){say('Ruangan penuh. Simpan dulu benda di tas.');return false}
 state.items.push({id:++state.next,k,room:state.room,...pos});return true;
}
function give(k){
 closePanel();
 if(create(k)){tone();say(label(k)+' · Seret untuk bermain')}
 render();
}
function recipe(k){
 const pair=recipes.find(([a,b])=>[a,b].includes(k)&&(!state.pan||(state.pan!==k&&[a,b].includes(state.pan))));
 if(!pair){say('Cek pasangan bahan di buku resep.');return false}
 if(!state.pan){
  state.pan=k;say('Tambahkan '+label(pair[0]===k?pair[1]:pair[0])+' ke wajan');tone();return true;
 }
 state.pan=null;return pair[2];
}
function sit(a,bed){
 a.pose=bed?'sleep':'sit';a.x=bed?23:(a.x<50?42:58);a.y=bed?84:69;
 for(const other of state.actors.filter(here))if(other!==a&&other.pose===a.pose&&other.x===a.x)Object.assign(other,slot(true),{pose:'stand'});
 tone(bed?[523,440,392]:[440,659]);
}
function act(id){
 const a=current();
 switch(id){
 case 'next':move(state.room+1);return;
 case 'prev':move(state.room-1);return;
 case 'location':case 'map':
  show('Rumah Kira',grid(rooms.map((v,i)=>tile('room:'+i,v,'<img src="'+backgrounds[i]+'.png" alt="">',i===state.room)).join(''),'maps'));return;
 case 'audio':state.sound=!state.sound;break;
 case 'light':case 'time':state.night=!state.night;break;
 case 'people':friends();return;
 case 'closet':case 'fridge':case 'bag':case 'shelf':catalog(id);return;
 case 'help':show('Yuk, bermain!','<p>Seret teman ke sofa atau kasur. Ketuk teman untuk mengubah penampilannya.</p><p>Ketuk benda berkilau. Seret makanan atau baju ke teman, bahan ke wajan, dan mainan ke tas.</p><p>Ketuk benda yang sudah diambil untuk menyimpan atau merapikannya.</p>'+pill('reset','Atur ulang')+pill('done','Mulai bermain','heart'));return;
 case 'tv':state.tv=!state.tv;break;
 case 'music':tone([392,523,587,659,784,659,523]);burst(73,47);return;
 case 'story':show('Kancil dan kendi',pictureStory()+ '<p>Kancil menemukan kendi berisi sedikit air. Ia memasukkan kerikil satu per satu hingga air naik. Kini semua teman bisa minum!</p>'+pill('done','Tamat','heart'));return;
 case 'mirror':if(!here(a))return friends();editor();return;
 case 'sofa':case 'bed':if(!here(a))return friends();sit(a,id==='bed');render();return;
 case 'rice':case 'cake':give(id);return;
 case 'pan':cookBook();return;
 case 'sink':tone([784,880,988]);burst(31,41,'sun');say('Tangan bersih!');return;
 default:return;
 }
 render();tone();
}
function pictureStory(){return '<div style="height:5em">'+icon('book')+'</div>'}
function stash(item){
 if(state.bag.length>=8){say('Tas penuh. Keluarkan satu benda dulu.');return false}
 state.bag.push(item.k);tone();return true;
}
function remove(item){state.items=state.items.filter(i=>i!==item)}
function command(text){
 const [cmd,v]=text.split(':'),a=current(),item=state.items.find(o=>o.id===+v);
 switch(cmd){
 case 'room':move(+v);return;
 case 'reset':show('Mulai dari awal?','<p>Isi tas, penampilan teman, dan letak benda akan kembali seperti semula.</p>'+pill('done','Batal')+pill('confirm','Atur ulang'));return;
 case 'confirm':state=initial();break;
 case 'call':
  state.active=+v;
  if(!here(current()))Object.assign(current(),slot(true),{room:state.room,pose:'stand'});
  burst(current().x,current().y-40);break;
 case 'edit':{
  const field=['mood','hair','color','skin'][+v];
  a[field]=(a[field]+1)%(field==='skin'?skins.length:4);
  render();editor();return;
 }
 case 'wake':a.pose='stand';a.y=88;break;
 case 'wardrobe':show('Baju '+a.name,grid(clothes.map((name,i)=>tile('wear:'+i,name,svg(shirt(i)),a.dress===i)).join('')));return;
 case 'wear':a.dress=+v;burst(a.x,a.y-39);break;
 case 'get':give(v);return;
 case 'stash':if(stash(item))remove(item);break;
 case 'tidy':remove(item);break;
 case 'unpack':if(create(state.bag[+v]))state.bag.splice(+v,1);break;
 case 'drop':if(create(a.hold))a.hold=null;break;
 case 'recipes':cookBook();return;
 case 'fridge':catalog('fridge');return;
 case 'start':
  if(state.pan){say('Ambil dulu bahan di wajan.');return}
  recipe(v);break;
 case 'empty':if(create(state.pan))state.pan=null;break;
 }
 closePanel();render();tone();
}
function itemMenu(o){
 show(label(o.k),'<div class="portrait">'+picture(o.k)+'</div>'+pill('stash:'+o.id,'Simpan','bag')+pill('tidy:'+o.id,'Rapikan','trash'));
}
function useOn(o,a){
 state.active=a.id;
 if(o.k.startsWith('dress'))a.dress=+o.k.slice(5);
 else if(playthings.includes(o.k)){const old=a.hold;a.hold=o.k;if(old){o.k=old;tone();return}}
 else if(['egg','veggie','sugar','noodles'].includes(o.k)){say('Masak dulu di wajan, ya!');return}
 else {a.mood=1;say('Enak! '+a.name+' suka '+label(o.k)+'.')}
 remove(o);burst(a.x,a.y-34);tone([523,659,784]);
}
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function point(ev){
 const rect=stage.getBoundingClientRect();
 return [(ev.clientX-rect.left)*100/rect.width,(ev.clientY-rect.top)*100/rect.height];
}
function targetAt(x,y,actor){
 if(!actor&&x>89&&y>77)return el('bag');
 const hit=spots[state.room].find(([id,,left,top,w,h])=>
   (actor?['bed','sofa']:['pan']).includes(id)&&x>=left&&x<=left+w&&y>=top&&y<=top+h);
 if(hit)return el(hit[0]);
 if(!actor){
  const a=state.actors.filter(here).sort((a,b)=>b.y-a.y).find(a=>Math.abs(x-a.x)<(a.pose==='sleep'?11:7.8)&&y<=a.y&&y>=a.y-42);
  if(a)return objects.querySelector('[data-id="'+a.id+'"]');
 }
}
objects.addEventListener('pointerdown',ev=>{
 const node=ev.target.closest('.entity');
 if(!node||drag||!ev.isPrimary||ev.button!==0)return;
 const [x,y]=point(ev),o=[...state.actors,...state.items].find(a=>a.id===+node.dataset.id);
 node.setPointerCapture(ev.pointerId);drag={o,node,x,y,id:ev.pointerId};
});
stage.addEventListener('pointermove',ev=>{
 if(!drag||drag.id!==ev.pointerId)return;
 const [x,y]=point(ev),{o,node}=drag;
 if(!drag.moved&&Math.hypot(x-drag.x,(y-drag.y)/2)<.85)return;
 drag.moved=true;node.classList.add('drag');
 node.style.left=x+'%';node.style.top=(y+(o.name?21:8))+'%';
 if(drag.target)drag.target.classList.remove('target');
 drag.target=targetAt(x,y,!!o.name);
 if(drag.target)drag.target.classList.add('target');
});
stage.addEventListener('pointercancel',()=>{drag=null;render()});
stage.addEventListener('pointerup',ev=>{
 if(!drag){
  if(ev.isPrimary&&ev.button===0)activate(ev.target);
  return;
 }
 if(drag.id!==ev.pointerId)return;
 const [x,y]=point(ev),{o,moved,node}=drag;
 const target=targetAt(x,y,!!o.name);drag=null;
 if(o.name)state.active=o.id;
 if(!moved){activate(node);return}
 if(o.name){
  if(target)sit(o,target.id==='bed');
  else Object.assign(o,{x:clamp(x,9,91),y:clamp(y+21,68,96),pose:'stand'});
 }else if(target===el('bag')){
  if(stash(o))remove(o);
 }else if(target&&target.id==='pan'){
  const result=recipe(o.k);
  if(result===true)remove(o);
  else if(result){
   Object.assign(o,slot(),{k:result});tone([523,659,784,1046]);burst(62,40,'sun');say(label(result)+' siap disantap!');
  }
 }else if(target)useOn(o,state.actors[+target.dataset.id]);
 else Object.assign(o,{x:clamp(x,5,95),y:clamp(y+8,31,97)});
 render();
});
// A touch immediately after a drag may have no synthesized click.
function activate(target){
 if(target===shade){closePanel();return}
 const button=target.closest('button');
 if(!button||drag)return;
 if(button.dataset.id!==undefined){
  const id=+button.dataset.id;
  if(state.actors[id]){state.active=id;save();editor()}
  else itemMenu(state.items.find(o=>o.id===id));
  return;
 }
 if(button.id==='close')closePanel();
 else if(button.dataset.cmd)command(button.dataset.cmd);
 else if(shade.hidden)act(button.id);
}
stage.addEventListener('click',ev=>{if(ev.detail===0)activate(ev.target)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')window.goBack()});
render();
