
'use strict';
// Each activity can be played on its own. Only finished stickers persist.
const outings=[
 ['Pilah mainan','ball'],['Dapur kecil','friedrice'],['Pilih baju','dress0'],
 ['Belanja buah','melon'],['Untai gelang','beads'],['Cap batik','view'],
 ['Tari cermin','doll'],['Tebak bayangan','crown'],['Rasi bintang','wand'],
 ['Kebun kecil','watering'],['Mandi bebek','duck'],['Hias roti','loaf'],
 ['Tuang teh','tea'],['Buket bunga','pot'],['Duet bunyi','drum'],
 ['Jepret Oyen','cameraToy'],['Campur cat','pinwheel'],['Pancing ikan','rod'],['Menara es','ice']
];
const trails=[
 ['Pagi bersama Kiki',[2,10,0]],['Piknik Rara',[3,1,12]],['Pesta di Joglo',[6,14,7]],
 ['Jalan sore',[17,4,18]],['Kebun ajaib',[9,13,8]],['Hadiah untuk Oyen',[16,5,11,15]]
];
let pastime=null;
const sample=list=>list[Math.floor(Math.random()*list.length)];
function mixed(list){
 const pool=[...list],out=[];
 while(pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 return out;
}
const miniButton=(action,html,title,cls='')=>`<button class="mb ${cls}" data-cmd="mini:${action}" aria-label="${title}">${html}</button>`;
const miniature=(k,cls='')=>`<div class="miniPic ${cls}">${picture(k)}</div>`;
const miniRow=html=>`<div class="miniRow">${html}</div>`;
const dots=(n,total)=>'<div class="steps">'+many(total,i=>`<i class="${i<n?'lit':''}"></i>`)+'</div>';
function sheet(title,body){
 if(!panel.classList.contains('workshop')){
  panel.className='workshop';
  show(title,'<section id="workbench"></section>');
 }
 panel.querySelector('h1').textContent=title;
 el('workbench').innerHTML=body;
}
function playIdeas(index=0){
 pastime=null;
 const [title,path]=trails[index];
 sheet('Ide main',`<div class="trailTabs">${trails.map(([name,ids],i)=>miniButton('path'+i,picture(outings[ids[0]][1]),name,i===index?'picked':'')).join('')}</div>
 <h2>${title}</h2><div class="cards">${path.map(id=>miniButton('visit'+id,keepsakeArt(outings[id][1],state.crafts?.[id])+outings[id][0]+'<small>'+rooms[id]+'</small>'+(state.stickers?.[id]?'<b>✓</b>':''),outings[id][0])).join('')}</div>
 <div class="miniFoot">Pilih yang kamu suka. ${pill('done','Main bebas','heart')}</div>`);
}
function openPlay(){
 if(state.room>=circuitRoom)return openMotors();
 if(state.room===poolRoom)return goSwim();
 if(state.room>=firstRealm){closePanel();return worldMagic()}
 gameRound=null;tray='';rack='';drawTray();drawRack();hush();
 const room=state.room;
 const q=pastime={room,n:0,marks:[],choices:[],hint:false};
 switch(room){
 case 1:return recipeMenu();
 case 0:q.list=mixed(['ball','book','doll','tea','loaf','banana']);break;
 case 2:q.actor=state.stickers?.[2]?sample([18,19]):18;q.colors=mixed([0,1,2,4,5,6]);q.goal=sample(q.colors);break;
 case 3:q.list=mixed(['banana','melon','coconut']);q.counts=q.list.map(()=>1+Math.floor(Math.random()*3));break;
 case 4:{const [a,b,c]=mixed(['shell','heart','flower']);q.list=sample([[a,b,a,b,a,b],[a,a,c,a,a,c],[a,b,c,a,b,c]]);q.n=3;break}
 case 5:q.list=Array(12).fill(null);q.paint=0;break;
 case 6:case 14:q.list=Array.from({length:5},()=>Math.floor(Math.random()*3));break;
 case 7:q.list=mixed(['crown','doll','kite','cat','hat','boat','pinwheel','fish','lamp']);q.trio=mixed(q.list.slice(0,3));break;
 case 8:q.list=sample([[0,5,2,7,3],[4,0,1,6,3],[0,1,6,7,3]]);break;
 case 9:q.list=[0,0,0];break;
 case 10:q.list=Array(9).fill(0);break;
 case 11:case 13:q.list=[];break;
 case 12:q.list=mixed([2,3,4]);q.fill=0;break;
 case 15:case 17:q.pos=2;q.goal=sample([0,1,3,4]);break;
 case 16:q.list=mixed([0,1,2]);break;
 case 18:q.list=[...mixed([0,1,2]),sample([0,1,2])];break;
 }
 drawPlay();
}
function completePlay(prize){
 const q=pastime;
 q.done=true;
 state.stickers??={};
 state.stickers[q.room]=true;
 const pattern=[5,11,13].includes(q.room)?[...q.list]:null;
 if(pattern){
  state.crafts??={};
  state.crafts[q.room]=pattern;
 }
 const collected=prize&&create(prize);
 if(collected&&pattern)state.items[state.items.length-1].pattern=pattern;
 render();sound('page');
 const route=trails.findIndex(([,ids])=>ids.includes(q.room));
 sheet('Asyik, berhasil!',`<div class="keepsake">${keepsakeArt(prize||outings[q.room][1],pattern)}</div>
 <h2>${prize?(collected?label(prize)+' siap di '+rooms[q.room]+'!':'Stiker tersimpan. Ruangan penuh.'):'Stiker '+outings[q.room][0]+'!'}</h2>
 ${pill('mini:open','Lagi','play')+pill('mini:path'+route,'Ide main','book')+pill('done','Main bebas','heart')}`);
}
const dishes=[
 ['friedrice',['egg','stir','rice','veggie','stir','serve']],
 ['friednoodles',['egg','veggie','noodles','stir','serve']],
 ['soup',['bottle','veggie','egg','stir','serve']],
 ['kolak',['bottle','sugar','banana','stir','serve']],
 ['nasiikan',['fish','flip','rice','serve']],
 ['salad',['melon','banana','sugar','stir','serve']]
];
const actions={
 stir:['Aduk',p('M21 58L37 75L83 23','none',cocoa,11)+e(29,64,16,22,gold)+p('M14 37Q33 12 56 27L40 30M56 27L51 12','none',ink,5)],
 flip:['Balik',p('M65 32L88 9','none',ink,9)+p('M12 59L46 25L74 53L40 87Z','#bce9ec')+p('M32 60L49 43M42 70L59 53')],
 serve:['Sajikan',e(50,55,46,30,mint)+e(50,52,37,22,white)+flower(50,51,1.6,gold)]
};
const stepName=k=>actions[k]?.[0]||(k==='bottle'?'Air':label(k));
const stepPic=k=>actions[k]?svg(actions[k][1]):picture(k);
function recipeMenu(){
 sheet('Mau masak apa?',`<div class="menuGrid">${dishes.map(([k],i)=>miniButton('dish'+i,picture(k)+label(k),label(k))).join('')}</div>
 <div class="miniFoot">Bahan sudah siap. Yuk, pilih menu!</div>`);
}
function hotPan(q){
 const cold=q.dish==='salad',liquid=['kolak','soup'].includes(q.dish);
 const ingredients=q.list.slice(0,q.n).filter(k=>!actions[k]&&k!=='bottle');
 const fillings=ingredients.map((k,i)=>{
  const art={egg:fried,rice:grains(white),noodles:noodle,banana:many(3,j=>e(22+j*26,j===1?38:60,15,12,gold))}[k]||toys[k][1];
  const x=100+(i-(ingredients.length-1)/2)*48;
  return g('translate('+x+' 52) scale(.77 .58)',art);
 }).join('');
 const vapor=many(3,i=>`<g class="vapor" style="animation-delay:-${i*.45}s">${p('M'+(100+i*38)+' 53q-12 -10 0 -21t0 -21','none',white,6)}</g>`);
 const stove=r(25,103,235,70,18,'#229d9c')+r(25,99,235,43,15,'#95e4d5')+
  e(139,117,91,20,'#493846')+r(58,148,54,14,7,white)+dot(67,155,4,pink)+
  [185,226].map(x=>c(x,156,12,'#f5c578')+p('M'+x+' 156l6 -7')).join('')+
  many(9,i=>g('translate('+(64+i*18)+' 113)',p('M0 12Q-12 6 0 -14Q14 3 0 12',gold,'#ff753b',3)));
 const vessel=cold?r(40,118,205,14,7,cocoa):stove+p('M213 88L306 54','none',ink,18)+p('M225 84L305 54','none','#d8813b',10);
 return svg(vessel+p('M35 78Q45 125 137 123Q228 125 239 78Z',cold?mint:'#3e4559')+
 e(137,76,102,32,cold?white:'#666980')+e(137,78,92,24,cold?'#ffe9bf':liquid&&q.n?'#ffc158':'#343347')+
 (cold?'':vapor)+`<g class="tossFood">${fillings}</g>`,'0 0 325 182');
}
function drawDish(q){
 const want=q.list[q.n];
 sheet(label(q.dish),`<div class="cooktop"><div class="orderStrip">${q.list.map((k,i)=>'<div class="'+(i===q.n?'now':i<q.n?'used':'')+'">'+stepPic(k)+'</div>').join('')}</div>
 ${miniButton('pot',hotPan(q),'Wajan','skillet')}
 <aside>${picture(q.dish)}<strong>${stepName(want)}</strong><small>${want==='stir'?'Usap atau ketuk wajan':want==='flip'?'Ketuk wajan':actions[want]?'Ketuk piring':'Masukkan bahan ini'}</small>${stepPic(want)}</aside></div>
 <div class="pantry">${q.choices.map(k=>miniButton('add'+k,stepPic(k)+stepName(k),stepName(k),q.hint&&k===want?'picked':'')).join('')}</div>
 <div class="miniFoot">${pill('mini:open','Ganti menu','book')}</div>`);
}
function cookStep(q,k){
 const want=q.list[q.n];
 if(k==='pot'&&['stir','flip'].includes(want))k=want;
 if(k!==want){q.hint=true;drawDish(q);return}
 if(k==='serve')return completePlay(q.dish);
 q.n++;q.hint=false;sound('cook');drawDish(q);
}

const dyes=['#f95762','#ffd343','#449cee','#fb9446','#ae78df','#58be83'];
const dyeNames=['Merah','Kuning','Biru','Jingga','Ungu','Hijau'];
const swatch=i=>svg(c(50,50,37,dyes[i])+e(38,32,11,7,'#fff9','none'));
const bead=k=>k==='flower'?svg(flower(50,50,4,pink)):k==='heart'?icon('heart'):picture(k);
const stamp=i=>svg(flower(50,50,4,dyes[i]));
const scoop=i=>svg(p('M9 73Q5 59 14 53Q12 14 50 14Q88 14 86 53Q96 63 91 73Q82 89 66 76Q49 90 34 76Q18 89 9 73Z',dyes[i])+dot(34,35,7,white)+dot(52,42,3,cocoa)+dot(67,31,4,pink));
function moves(i,n){
 return `<div class="dancer pose${n}">${avatar({...atActor(i),pose:'stand',left:null,right:null})}</div>`;
}
function drawPlay(){
 const q=pastime,{room,n,list,marks}=q;
 const key=(i,html,name,extra='')=>miniButton('key'+i,html,name,extra+(q.hint&&i===answer(q)?' picked':''));
 const choices=(count,fn)=>miniRow(many(count,fn));
 let lead='',body='',progress='';
 switch(room){
 case 0:
  lead='Simpan di mana?';
  body=miniature(list[n],'bigToy')+miniRow(key(0,picture('doll')+'Mainan','Mainan')+key(1,picture('rice')+'Makanan','Makanan'));
  progress=dots(n,list.length);break;
 case 2:
  lead='Cari baju yang sama untuk '+atActor(q.actor).name;
  body=miniRow(moves(q.actor,0)+miniature('dress'+q.goal,'outfit'))+choices(6,i=>key(i,picture('dress'+q.colors[i]),label('dress'+q.colors[i])));
  break;
 case 3:
  lead='Ketuk buah sesuai daftar Rara';
  body=choices(3,i=>key(i,picture(list[i])+`<strong>${marks[i]||0} / ${q.counts[i]}</strong>`,label(list[i]),marks[i]===q.counts[i]?'picked':''))+
   miniRow(many(3,i=>`<div class="basketSlot">${many(q.counts[i],j=>miniature(list[i],j<(marks[i]||0)?'':'faded'))}</div>`));break;
 case 4:
  lead='Lanjutkan pola gelang';
  body=miniRow(list.map((k,i)=>i<n?'<div class="miniPic">'+bead(k)+'</div>':'<div class="socket">'+(i===n?'?':'')+'</div>').join(''))+
   miniRow(['shell','heart','flower'].map((k,i)=>key(i,bead(k),'Manik '+(i+1))).join(''));break;
 case 5:
  lead='Pilih warna, cap kain sesukamu';
  body=`<div class="cloth">${list.map((v,i)=>key(i,v===null?'+':stamp(v),'Cap '+(i+1))).join('')}</div>`+
  choices(4,i=>miniButton('color'+i,stamp(i),dyeNames[i],i===q.paint?'picked':''));break;
 case 6:
  lead='Tiru gerakan Rara';
  body=miniRow(moves(19,list[n])+moves(18,n?list[n-1]:0))+choices(3,i=>key(i,['↖ Kiri','↑ Atas','Kanan ↗'][i],'Gaya '+(i+1)));
  progress=dots(n,5);break;
 case 7:
  lead='Bayangan siapa ini?';
  body=miniature(list[n*3+1],'bigToy silhouette')+choices(3,i=>key(i,picture(q.trio[i]),label(q.trio[i])));
  progress=dots(n,3);break;
 case 8:{
  lead='Sambungkan bintang dari angka 1';
  const pts=list.map(i=>[12+i%4*25,25+Math.floor(i/4)*50]);
  const line=pts.slice(0,n).map(([x,y])=>x*4+','+y*1.5).join(' ');
  body=`<div class="sky"><svg viewBox="0 0 400 150" preserveAspectRatio="none"><polyline points="${line}" stroke="#ffe88b" stroke-width="4" fill="none"/></svg>`+
  pts.map(([x,y],i)=>`<div style="left:${x}%;top:${y}%">${key(i,i<n?'★':i+1,'Bintang '+(i+1),i<=n?'picked':'')}</div>`).join('')+'</div>';break;
 }
 case 9:
  lead='Siram tiga benih sampai berbuah';
  body=miniature('watering')+choices(3,i=>key(i,svg(r(18,73,64,20,6,cocoa)+
   (list[i]?p('M50 73V43','none',leaf,6)+e(35,50,14,8,leaf):e(50,70,10,6,gold))+
   (list[i]===2?flower(50,32,2,pink):list[i]===3?g('translate(14 -1) scale(.7)',melon):'')), 'Siram pot '+(i+1),'pot'));
  progress=dots(list.reduce((a,b)=>a+b),9);break;
 case 10:
  lead='Usap atau ketuk busa di bebek';
  body=`<div class="duckBath">${picture('duck')}<div>${list.map((v,i)=>key(i,v?'':svg(c(50,50,45,'#d3f9ff','#6bbacb',3)+dot(32,33,11,white)), 'Busa '+(i+1))).join('')}</div></div>`;break;
 case 11:case 13:{
  const bread=room===11;
  lead=bread?'Hias roti dengan buah pilihanmu':'Pilih lima bunga untuk buketmu';
  const deco=i=>bread?picture(['banana','melon','coconut'][i]):stamp(i);
  body=`<div class="decorBase">${picture(bread?'loaf':'pot')}${list.map((v,i)=>`<i style="left:${[19,51,35,5,66][i]}%;top:${[12,12,34,35,35][i]}%">${deco(v)}</i>`).join('')}</div>`+
  choices(bread?3:5,i=>key(i,deco(i),bread?label(['banana','melon','coconut'][i]):dyeNames[i]));break;
 }
 case 12:
  lead='Tuang sampai garis, lalu sajikan';
  body=miniRow(`<div class="teaGlass"><i style="height:${q.fill*20}%"></i><b style="bottom:${list[n]*20}%"></b></div>`+
    key(0,picture('tea')+'Tuang','Tuang')+key(1,stepPic('serve')+'Sajikan','Sajikan')+key(2,'Ulang','Ulang'));
  progress=dots(n,3);break;
 case 14:{
  lead='Balas ketukan Kiki dari kiri';
  const instruments=['drum','bell','trumpet'];
  body=miniRow(list.map((i,j)=>miniature(instruments[i],j===n?'beat':j<n?'faded':'')).join(''))+
   choices(3,i=>key(i,picture(instruments[i]),label(instruments[i])));
  progress=dots(n,5);break;
 }
 case 15:case 17:{
  const photo=room===15;
  lead=photo?'Geser bingkai ke Oyen, lalu jepret':'Geser kail ke ikan, lalu tarik';
  body=`<div class="aim ${photo?'meadow':'ocean'}"><div style="left:${q.goal*20}%">${picture(photo?'cat':'fish')}</div><i style="left:${q.pos*20}%">${photo?'':svg(p('M50 0V72Q50 91 29 80L28 69','none',ink,5))}</i></div>`+
  miniRow(key(0,icon('left'),'Kiri')+key(1,picture(photo?'cameraToy':'rod'),photo?'Jepret':'Tarik')+key(2,icon('right'),'Kanan'));
  progress=dots(n,3);break;
 }
 case 16:
  q.target=5-list[n];
  lead='Campur dua warna agar sama';
  body=miniRow(`<div class="swatch">${swatch(q.target)}${dyeNames[q.target]}</div><strong>=</strong>`+
   many(2,i=>marks[i]===undefined?'<div class="socket">?</div>':swatch(marks[i])))+
   choices(3,i=>key(i,swatch(i)+dyeNames[i],dyeNames[i],marks.includes(i)?'picked':''));
  progress=dots(n,3);break;
 case 18:{
  lead='Susun es seperti contoh, mulai dari bawah';
  const stack=a=>`<div class="iceTower">${svg(p('M18 4H82L50 95Z',gold)+p('M33 15L58 52M67 15L42 52'))}${a.map(scoop).join('')}</div>`;
  body=miniRow(stack(list)+'<strong>→</strong>'+stack(list.slice(0,n)))+choices(3,i=>key(i,scoop(i),dyeNames[i]));break;
 }
 }
 const creative=[5,11,13].includes(room);
 const ready=room===5?list.some(v=>v!==null):creative&&list.length>=(room===11?3:5);
 sheet(outings[room][0],`<div class="lead">${lead}</div><div class="playArea">${body}</div>
 <div class="miniFoot">${progress}${creative?(pill('mini:open','Ulang')+(ready?pill('mini:finish','Selesai','heart'):'')):pill('mini:hint','Bantu','help')}${pill('mini:ideas','Ide main','book')}</div>`);
}
function answer(q){
 const {room,n,list}=q;
 switch(room){
 case 0:return ['ball','book','doll'].includes(list[n])?0:1;
 case 2:return q.colors.indexOf(q.goal);
 case 3:return q.counts.findIndex((v,i)=>v!==(q.marks[i]||0));
 case 4:return ['shell','heart','flower'].indexOf(list[n]);
 case 6:case 14:case 18:return list[n];
 case 7:return q.trio.indexOf(list[3*n+1]);
 case 8:return n;
 case 9:return list.findIndex(v=>v<3);
 case 10:return list.indexOf(0);
 case 12:return q.fill===list[n]?1:0;
 case 15:case 17:return Math.sign(q.goal-q.pos)+1;
 case 16:return [0,1,2].find(i=>i!==list[n]&&!q.marks.includes(i));
 }
}
function playKey(q,i){
 const {room,n,list,marks}=q;
 const help=()=>{q.hint=true;drawPlay()};
 q.hint=false;
 switch(room){
 case 3:
  if(marks[i]===q.counts[i])return help();
  marks[i]=(marks[i]||0)+1;
  if(answer(q)===-1)return completePlay('banana');
  break;
 case 5:list[i]=q.paint;break;
 case 9:
  if(list[i]===3)return help();
  list[i]++;sound('wash');
  if(list.every(v=>v===3))return completePlay('melon');
  break;
 case 10:
  if(list[i])return;
  list[i]=1;sound('wash');
  if(list.every(Boolean))return completePlay('duck');
  break;
 case 11:case 13:
  if(list.length===(room===11?3:5))list.shift();
  list.push(i);break;
 case 12:
  if(i===2)q.fill=0;
  else if(i!==answer(q))return help();
  else if(i===0){q.fill++;sound('wash')}
  else if(++q.n===3)return completePlay('tea');
  else q.fill=0;
  break;
 case 15:case 17:
  if(i!==1)q.pos=clamp(q.pos+i-1,0,4);
  else if(q.goal!==q.pos)return help();
  else if(++q.n===3)return completePlay(room===17?'fish':null);
  else{q.goal=(q.pos+sample([1,2,3,4]))%5;sound('page')}
  break;
 case 16:
  if(i===list[n]||marks.includes(i))return help();
  marks.push(i);
  if(marks.length===2){
   q.marks=[];if(++q.n===3)return completePlay();
  }
  break;
 default:
  if(i!==answer(q))return help();
  if(room===2){atActor(q.actor).dress=q.goal;return completePlay()}
  if(room===14)tone([[165,660,330][i]]);
  q.n++;
  if(room===7&&q.n<3)q.trio=mixed(list.slice(q.n*3,q.n*3+3));
  if(q.n===(room===7?3:list.length))return completePlay(({4:'beads',18:'ice'})[room]);
 }
 if(![9,10,14].includes(room))tone();
 drawPlay();
}
function playChoice(v){
 if(v==='open')return openPlay();
 if(v==='ideas')return playIdeas(Math.max(0,trails.findIndex(([,ids])=>ids.includes(state.room))));
 if(v.startsWith('path'))return playIdeas(+v.slice(4));
 if(v.startsWith('visit')){
  move(+v.slice(5));return openPlay();
 }
 const q=pastime;
 if(!q||q.done||q.room!==state.room)return;
 if(v.startsWith('dish')){
  const [dish,list]=dishes[+v.slice(4)];
  Object.assign(q,{dish,list,choices:mixed([...new Set(list)])});
  return drawDish(q);
 }
 if(v==='pot'||v.startsWith('add'))return cookStep(q,v==='pot'?v:v.slice(3));
 if(v==='finish')return completePlay(({5:'view',11:'loaf',13:'pot'})[q.room]);
 if(v==='hint'){q.hint=true;return drawPlay()}
 if(v.startsWith('color')){q.paint=+v.slice(5);return drawPlay()}
 if(v.startsWith('key'))return playKey(q,+v.slice(3));
}

// Use the game's single captured pointer, including after a swipe repaints the panel.
function swipePlay(d,ev,release){
 const q=pastime;
 if(!q||q.done||!panel.classList.contains('workshop'))return false;
 const hit=document.elementFromPoint(ev.clientX,ev.clientY);
 const start=d.origin.closest('button')?.dataset.cmd||'';
 if(q.room===1&&q.dish&&release&&hit?.closest('.skillet')){
  if(start.startsWith('mini:add'))cookStep(q,start.slice(8));
  else if(start==='mini:pot')cookStep(q,'pot');
 }else if(q.room===10||q.room===5){
  const cell=hit?.closest('.duckBath button,.cloth button');
  if(cell&&cell.dataset.cmd!==d.lastCell){
   d.lastCell=cell.dataset.cmd;playChoice(d.lastCell.slice(5));
  }
 }else if([15,17].includes(q.room)&&hit?.closest('.aim')){
  const rect=hit.closest('.aim').getBoundingClientRect();
  const pos=clamp(Math.floor((ev.clientX-rect.left)*5/rect.width),0,4);
  if(pos!==q.pos){q.pos=pos;drawPlay()}
 }
 return true;
}

// Keep only palette indices in the save. Never persist or interpolate user markup.
function keepsakeArt(k,pattern){
 if(!Array.isArray(pattern))return picture(k);
 if(k==='view'){
  return svg(r(4,20,92,60,6,cocoa)+r(10,26,80,48,3,white)+many(12,i=>{
   const color=dyes[pattern[i]];
   return color?flower(18+13*(i%6),40+20*Math.floor(i/6),.64,color):'';
  }));
 }
 if(k==='pot'){
  return svg(many(5,i=>p('M50 79L'+[16,36,64,84,50][i]+' '+[33,19,19,33,40][i],'none',leaf,4))+
   many(5,i=>flower([16,36,64,84,50][i],[33,19,19,33,40][i],1.68,dyes[pattern[i]]||pink))+
   r(27,58,46,34,9,mint)+r(21,56,58,10,4,gold)+flower(50,79,1,white));
 }
 if(k==='loaf')return svg(toys.loaf[1]+many(3,i=>g('translate('+(11+26*i)+' 14) scale(.27)',[banana,melon,cup][pattern[i]]||banana)));
 return picture(k);
}
