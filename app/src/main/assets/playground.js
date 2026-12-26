'use strict';
icons.play=p('M50 6L64 33L94 38L72 60L77 92L50 77L23 92L28 60L6 38L36 33Z',gold)+dot(40,51,4,ink)+dot(60,51,4,ink)+smile(50,59);
const themes=[
 ['Kotak mainan','ball kite doll book cat pillow lamp hat','Terbangkan layangan','kite'],
 ['Warung kecil','rice egg sugar banana veggie noodles tea cake','Siapkan es teh','tea'],
 ['Lemari kostum','dress0 dress1 dress3 dress4 hat crown peci beads','Pesta piyama','pajama'],
 ['Keranjang pasar','melon coconut tea cake ice hat fish banana','Buka lapak','stall'],
 ['Jejak pesisir','fish shell beads rod coconut hat kite ice','Cari kerang','shell'],
 ['Galeri warna','couch cot mat cubby view lamp seat table','Cat perabot','paint'],
 ['Pesta pendopo','tea cake ball hat kite dress1 peci doll','Tari bersama','dance'],
 ['Lakon wayang','book crown dress5 beads lamp doll dress2 hat','Pentas bayangan','shadow'],
 ['Hutan malam','lamp cat crown pillow book pot tea doll','Kejar cahaya','firefly'],
 ['Kebun buah','banana melon coconut sugar veggie pot hat tea','Rawat tanaman','garden'],
 ['Pesta busa','soap brush comb towel duck boat sponge shampoo','Main air','foam'],
 ['Kedai roti','loaf egg banana sugar tea cake ice coconut','Pesanan roti','bakery'],
 ['Teh sore','tea cake loaf banana melon sugar ice coconut','Tuang teh','tea'],
 ['Taman anggrek','pot melon banana lamp coconut veggie hat tea','Ambil pot bunga','pot'],
 ['Irama Joglo','drum bell doll crown hat peci book lamp','Tari bersama','dance'],
 ['Foto bersama','cameraToy crown dress1 dress2 hat peci beads doll','Ambil kamera','cameraToy'],
 ['Galeri kecil','view pot lamp mat cubby couch table seat','Warnai perabot','paint'],
 ['Nelayan kecil','rod fish shell coconut beads hat boat tea','Ambil pancing','rod'],
 ['Es pantai','ice coconut melon banana sugar tea cake loaf','Ambil es','ice']
];
const modes=['Cari kembarnya','Tiru nadanya','Pesanan teman','Susun gambar','Mana bendanya?'];
const modeIcons=['heart','radio','bag','house','play'];
let gameRound=null;
function activities(){
 const [name,,special]=themes[state.room];
 gameRound=null;tray='';rack='';drawRack();drawTray();
 const wins=state.wins?.[state.room]||[];
 show(name,'<div class="suggestions">'+(state.room>=firstRealm?pill('workshop','Bengkel','play'):pill('mini:open',outings[state.room][0],'play'))+pill('mini:ideas','Ide main','heart')+'</div><div class="activities">'+modes.map((title,i)=>tile('fun:'+i,title+'<small>'+(wins[i]||0)+' / 100</small>',icon(modeIcons[i]))).join('')+
 tile('fun:special',special,icon('sun'))+'</div>'+pill('fun:delivery','Antar barang','bag')+pill('fun:weather','Cuaca','sun')+pill('fun:party','Pesta','heart'));
}
function activityEffect(type){
 const friends=state.actors.filter(here);
 switch(type){
 case 'bakery':closePanel();return bakeryOrder();
 case 'motors':return openMotors();
 case 'realm':closePanel();return worldMagic();
 case 'foam':closePanel();return bathroom('shower');
 case 'radio':return radioMenu();
 case 'weather':{
  state.weather??={};
  state.weather[state.room]=((state.weather[state.room]||0)+1)%4;
  say(['Cerah','Hujan','Bunga berguguran','Bintang jatuh'][state.weather[state.room]]);
  break;
 }
 case 'party':case 'dance':
  closePanel();
  if(!friends.length){toggleTray('people');return}
  friends.forEach(a=>react(a,'dance','silent'));tone([392,523,659,784,1047]);return;
 case 'pajama':
  if(!friends.length){closePanel();toggleTray('people');return}
  friends.forEach(a=>{
   if(a.previousDress!==undefined){a.dress=a.previousDress;delete a.previousDress}
   else{a.previousDress=a.dress;a.dress=4}
  });break;
 case 'paint':
  for(const o of state.items.filter(here))if(furnishings.includes(o.k))o.tint=((o.tint||0)+1)%palette.length;
  if(!state.items.some(o=>here(o)&&furnishings.includes(o.k)))create('couch');
  break;
 case 'stall':closePanel();return openRack('fruit');
 case 'shadow':state.shadow=!state.shadow;break;
 case 'garden':
  state.growth=((state.growth||0)+1)%4;
  if(!state.growth){if(create('melon'))say('Panen semangka!')}
  else say(['','Benih ditanam','Tunas tumbuh','Buah mulai matang'][state.growth]);
  break;
 case 'firefly':closePanel();return chase();
 case 'kite':
  closePanel();flyKite();return;
 default:create(type);
 }
 closePanel();render();sound('page');
}
function weatherLayer(n){
 let html='';
 const weather=state.weather?.[n];
 if(weather)html='<div class="weather w'+weather+'">'+many(24,i=>'<i style="left:'+((i*37)%100)+'%;animation-delay:-'+(i*.37)+'s">'+(weather===2?'✿':weather===3?'✦':'')+'</i>')+'</div>';
 return html;
}
function roomFX(n){
 let html=weatherLayer(n);
 if(n===9&&state.growth)html+='<button id="sprout" aria-label="Rawat tanaman" style="'+place(46,39)+'">'+
  picture(['','sugar','pot','melon'][state.growth])+'</button>';
 return html;
}
function flyKite(){
 const k=document.createElement('div');k.className='flying';k.innerHTML=picture('kite');world.append(k);
 k.animate([{left:'20%',top:'68%'},{left:'52%',top:'14%'},{left:'72%',top:'32%'},{left:'84%',top:'-25%'}],{duration:3200,easing:'ease-in-out'}).onfinish=()=>k.remove();
 tone([392,494,587,740]);
}
function chase(){
 let count=0;
 const b=document.createElement('button');b.id='firefly';b.setAttribute('aria-label','Tangkap kunang-kunang');b.innerHTML=icon('sun');
 const placeFly=()=>{b.style.left=(32+Math.random()*32)+'%';b.style.top=(23+Math.random()*37)+'%'};
 placeFly();stage.append(b);
 b.onpointerdown=ev=>ev.stopPropagation();
 b.onclick=()=>{
  sound('pop');if(++count<5){placeFly();return}
  b.remove();state.coins++;save();sound('win');say('Lima cahaya! +1 koin');
 };
 setTimeout(()=>b.remove(),18000);
}
function startRound(mode){
 const room=state.room,level=(state.wins?.[room]?.[mode]||0)%100;
 // Each level starts with a unique ordered triple (8 × 7 × 6 possibilities).
 const keys=themes[room][1].split(' ');
 const order=[],pool=[...keys];
 let code=(level*73+room*19+mode*31)%336;
 while(pool.length){const n=pool.length;order.push(pool.splice(code%n,1)[0]);code=Math.floor(code/n)}
 const size=3+Math.floor(level/34);
 const q=gameRound={room,level,mode,order,size,progress:0,selected:-1,matched:[],busy:false};
 q.client=state.actors[(room*3+level)%state.actors.length];
 if(mode===0){
  q.cards=[...order.slice(0,6),...order.slice(0,6)];
  let seed=(room+1)*1000+level;
  for(let i=q.cards.length-1;i>0;i--){
   seed=seed*16807%2147483647;
   const j=seed%(i+1);
   [q.cards[i],q.cards[j]]=[q.cards[j],q.cards[i]];
  }
 }
 if(mode===1)q.notes=order.slice(0,size).map(k=>keys.indexOf(k));
 if(mode===2||mode===4)q.choices=keys;
 if(mode===3){
  q.parts=order.map(k=>keys.indexOf(k));
  if(q.parts.every((v,i)=>v===i))q.parts.reverse();
 }
 drawRound();if(mode===1)playNotes(q);
}
function cell(i,body,cls='',name=''){
 return '<button class="cell '+cls+'" aria-label="'+(name||'Kartu '+(i+1))+'" data-cmd="fun:cell'+i+'">'+body+'</button>';
}
function drawRound(){
 const q=gameRound;
 let board='',hint='';
 switch(q.mode){
 case 0:
  hint='Buka dua kartu yang sama · '+q.matched.length/2+' / 6';
  board=q.cards.map((k,i)=>cell(i,q.matched.includes(i)||i===q.selected||i===q.second?picture(k):icon('play'),q.matched.includes(i)?'found':'')).join('');
  break;
 case 1:
  hint='Ulangi bunyinya · '+q.progress+' / '+q.size+' '+pill('fun:listen','Dengar lagi');
  board=many(8,i=>cell(i,'<b style="background:hsl('+i*42+',80%,78%)">'+['Do','Re','Mi','Fa','Sol','La','Si','Do↑'][i]+'</b>','key'));
  break;
 case 2:
  hint=face(q.client)+q.client.name+' minta '+q.order.slice(q.progress,q.size).map(picture).join('')+' dari kiri';
  board=q.choices.map((k,i)=>cell(i,picture(k),'',label(k))).join('');break;
 case 3:
  hint='Tukar dua keping sampai gambar tersusun';
  board=q.parts.map((piece,i)=>cell(i,puzzleImage(q.room,piece),i===q.selected?'chosen':'')).join('');break;
 case 4:
  hint='Temukan '+label(q.order[q.progress])+' '+picture(q.order[q.progress])+' · '+q.progress+' / '+q.size;
  board=q.choices.map((k,i)=>cell(i,picture(k),q.matched.includes(i)?'found':'',label(k))).join('');
 }
 show(modes[q.mode]+' · '+(q.level+1),'<div class="task">'+hint+'</div><div class="board mode'+q.mode+'">'+board+'</div>'+pill('fun:menu','Aktivitas'));
}
function playNotes(q){
 if(q.busy)return;
 q.busy=true;
 q.notes.forEach((n,i)=>setTimeout(()=>{
  if(gameRound!==q||!panel.querySelector('.mode1'))return;
  const key=panel.querySelectorAll('.cell')[n];
  noteKey(n);key.classList.add('chosen');setTimeout(()=>key.classList.remove('chosen'),350);
 },i*550+250));
 setTimeout(()=>q.busy=false,q.notes.length*550+200);
}
function noteKey(n){tone([[262,294,330,349,392,440,494,523][n]])}
function won(q){
 const scores=state.wins??={};
 const wins=scores[q.room]??=[0,0,0,0,0];
 if(wins[q.mode]<100){wins[q.mode]++;state.coins++}
 gameRound=null;render();sound('win');
 show('Hore, kamu hebat!', '<p>'+modes[q.mode]+' · '+wins[q.mode]+' / 100</p><p>'+coin.replace('<svg ','<svg style="width:2em;height:2em;margin:auto" ')+' '+state.coins+' koin</p>'+pill('fun:menu','Aktivitas')+(wins[q.mode]<100?pill('fun:'+q.mode,'Lanjut','right'):''));
}
function playAction(v){
 if(v==='delivery')return startDelivery();
 if(v==='menu')return activities();
 if(/^[0-4]$/.test(v))return startRound(+v);
 if(v==='special')return activityEffect(themes[state.room][3]);
 if(['party','weather','radio'].includes(v))return activityEffect(v);
 const q=gameRound;
 if(!q||q.busy)return;
 if(v==='listen')return playNotes(q);
 const i=Number(v.slice(4));
 if(q.matched.includes(i))return;
 if(q.mode===0||q.mode===3){
  if(q.selected===i)return;
  if(q.selected<0){q.selected=i;sound('pop');drawRound();return}
  const j=q.selected;q.selected=-1;
  if(q.mode===0){
   if(q.cards[i]===q.cards[j]){
    q.matched.push(i,j);
    if(q.matched.length===12)return won(q);
   }else{
    q.busy=true;q.selected=j;q.second=i;drawRound();sound('wrong');
    setTimeout(()=>{if(gameRound===q&&panel.querySelector('.mode0')){q.selected=-1;q.second=-1;q.busy=false;drawRound()}},720);return;
   }
  }else{
   [q.parts[i],q.parts[j]]=[q.parts[j],q.parts[i]];
   if(q.parts.every((v,n)=>v===n))return won(q);
  }
 }else{
  if(q.mode===1)noteKey(i);
  if(q.mode===1?q.notes[q.progress]!==i:q.choices[i]!==q.order[q.progress]){
   sound('wrong');if(q.mode===1){q.progress=0;drawRound();playNotes(q)}
   else panel.querySelectorAll('.cell')[i].animate([{transform:'translateX(-7%)'},{transform:'translateX(7%)'},{transform:'none'}],{duration:240});
   return;
  }
  q.matched.push(i);
  if(++q.progress>=q.size)return won(q);
 }
 if(q.mode!==1)sound('pop');
 drawRound();
}

// A delivery uses temporary props so it never spends the player's own items.
let delivery=null;
function startDelivery(){
 closePanel();clearDelivery();
 const room=state.room,level=state.deliveries?.[room]||0;
 const items=themes[room][1].split(' ');
 const choices=[];
 for(let i=0;i<5;i++)choices.push(items.splice((level*(i+1)+room+3*i)%items.length,1)[0]);
 const client=state.actors[(room+level)%state.actors.length];
 delivery={room,client,choices,requested:[level%5,(level+2)%5,(level+4)%5],done:0};
 const box=document.createElement('div');box.id='delivery';
 stage.append(box);drawDelivery();
}
function clearDelivery(){
 delivery=null;el('delivery')?.remove();
}
function drawDelivery(){
 const {client,choices,requested,done}=delivery;
 const box=el('delivery');
 box.innerHTML='<div id="receiver">'+face(client)+'<span>'+client.name+' mau</span>'+picture(choices[requested[done]])+'<b>'+done+' / 3</b></div>'+
 '<button id="stopDelivery" aria-label="Batal">'+icon('close')+'</button>'+
 '<div class="basket">'+choices.map((k,i)=>'<button aria-label="'+label(k)+'" class="parcel" data-index="'+i+'" '+(requested.slice(0,done).includes(i)?'disabled':'')+'>'+picture(k)+'</button>').join('')+'</div>';
 box.onpointerdown=ev=>{
  ev.stopPropagation();
  if(ev.target.closest('#stopDelivery')){clearDelivery();return}
  const b=ev.target.closest('.parcel');
  if(!b||!ev.isPrimary||b.disabled)return;
  const receiver=el('receiver'),rect=b.getBoundingClientRect();
  b.setPointerCapture(ev.pointerId);sound('lift');
  b.onpointermove=e=>{
   b.style.transform='translate('+(e.clientX-rect.left-rect.width/2)+'px,'+(e.clientY-rect.top-rect.height/2)+'px)';
   b.style.zIndex=2;
   receiver.classList.toggle('target',over(e));
  };
  function over(e){
   const r=receiver.getBoundingClientRect();
   return e.clientX>=r.left&&e.clientY>=r.top&&e.clientX<=r.right&&e.clientY<=r.bottom;
  }
  b.onpointercancel=()=>{if(delivery)drawDelivery()};
  b.onpointerup=e=>{
   if(!delivery)return;
   if(over(e)&&+b.dataset.index===requested[done]){
    if(++delivery.done===3){
     const counts=state.deliveries??={};
     counts[state.room]=(counts[state.room]||0)+1;
     state.coins++;save();clearDelivery();sound('win');say('Pesanan lengkap! +1 koin');return;
    }
    sound('coin');
   }else sound('wrong');
   drawDelivery();
  };
 };
}
