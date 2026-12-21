'use strict';
const version='0.6.0';
let updateVersion='',checking=false;
function boot(){
 const intro=el('intro'),splash=el('splash');
 let timer;
 function begin(){
  if(intro.hidden)return;
  intro.classList.add('ready');
  tone([392,523,659,784,1047],.19);
  timer=setTimeout(enter,2700);
 }
 function enter(){
  if(intro.hidden)return;
  clearTimeout(timer);intro.hidden=true;welcome();score();checkVersion(false);
 }
 intro.onclick=enter;
 if(splash.complete)begin();
 else {splash.onload=begin;splash.onerror=enter}
 for(const src of ['kampung.png','judul.png']){const image=new Image();image.src=src}
}
// Anchors are the clear ground below each landmark on kampung.png.
const landmarks=[
 ['Rumah Kira',17,43,[0,1,2,10]],['Pasar pagi',48,43,[3]],['Rumah Pohon',85,42,[8,9]],
 ['Rumah Joglo',17,86,[6,7]],['Studio Kira',47,86,[5]],['Pantai',79,86,[4]]
];
function welcome(){
 clearUI();stage.classList.add('starting');showMap(true);
}
function showMap(home=false){
 panel.className='island'+(home?'':' atlas');
 const head=home?'<button data-cmd="check">Periksa update</button>':round('close','close','Tutup','');
 panel.innerHTML='<img class="terrain" src="kampung.png" alt="">'+
  '<header><img class="brand" src="judul.png" alt="Kira World">'+head+'</header>'+
  landmarks.map(([name,x,y,ids],i)=>{
   const cmd=ids.length===1?'room:'+ids[0]:'area:'+i;
   return '<button class="landmark" data-cmd="'+cmd+'" aria-label="'+name+'" style="'+place(x,y)+'"><span>'+
    (ids.includes(state.room)?'<i></i>':'')+name+(ids.length>1?' ›':'')+'</span></button>';
  }).join('')+
  '<div id="destinations" hidden></div>'+
  (home?'<button class="resume" data-cmd="visit:'+state.room+'">Main lagi · '+rooms[state.room]+' ▶</button><small class="version">v'+version+'</small>':'');
 shade.hidden=false;
}
function chooseArea(i){
 const [name,,,ids]=landmarks[i];
 const dest=el('destinations');
 dest.hidden=false;
 dest.innerHTML='<section><h2>'+name+'</h2>'+ids.map(id=>tile('room:'+id,rooms[id],
  '<img src="'+backdrop(id)+'" alt="">',id===state.room)).join('')+
  '<button class="areaBack" aria-label="Kembali ke peta" data-cmd="areas">'+icon('close')+'</button></section>';
}
function mapTarget(x,y){
 let target=document.elementFromPoint(x,y)?.closest('[data-cmd]');
 if(target?.dataset.cmd.startsWith('area:')){
  chooseArea(+target.dataset.cmd.split(':')[1]);return null;
 }
 if(target?.dataset.cmd==='areas')el('destinations').hidden=true;
 return target?.dataset.cmd.startsWith('room:')?target:null;
}
function checkVersion(manual){
 if(checking){if(manual)say('Sedang memeriksa…');return}
 if(!window.KiraUpdates){if(manual)say('Periksa update dari aplikasi Android.');return}
 checking=true;
 if(manual)say('Memeriksa versi…');
 window.KiraUpdates.check(manual);
}
function updateResult(next,manual){
 checking=false;
 if(!stage.classList.contains('starting')||!panel.classList.contains('island'))return;
 const here=version.split('.').map(Number);
 const parts=next?.split('.').map(Number)||[];
 const different=parts.findIndex((value,i)=>value!==here[i]);
 if(!next||different<0||parts[different]<here[different]){
  if(manual)say(next?'Versi ini sudah terbaru.':'Server update belum terjangkau. Kamu tetap bisa bermain.');
  return;
 }
 if(!/^\d+\.\d+\.\d+$/.test(next))return;
 updateVersion=next;
 panel.className='update';
 show('Pembaruan tersedia','<p>Kira World '+next+' siap diunduh. Minta bantuan orang tua untuk memasang pembaruan.</p>'+pill('later','Nanti')+pill('download','Buka unduhan'));
}
