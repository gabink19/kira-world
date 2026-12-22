'use strict';
const version='0.7.0';
let updateVersion='',checking=false,downloadPercent=-1,offerPending=false;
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
 ['Rumah Kira',17,43,[0,1,2,10]],['Pasar pagi',48,43,[3,11]],['Rumah Pohon',85,42,[8,9]],
 ['Rumah Joglo',17,82.5,[6,7]],['Studio Kira',47,82.5,[5]],['Pantai',79,82.5,[4]]
];
function welcome(){
 hush();chatRoom=-1;clearUI();stage.classList.add('starting');showMap(true);
}
function mapBadge(art){return '<b class="mapBadge">'+art+'</b>'}
function showMap(home=false){
 const badges=[icon('house'),picture('melon'),picture('banana'),picture('drum'),picture('cameraToy'),picture('shell')];
 panel.className='island'+(home?'':' atlas');
 const head=home?'<button data-cmd="check"><span>Periksa update</span></button>':round('close','close','Tutup','');
 panel.innerHTML='<img class="terrain" src="kampung.png" alt="">'+
  '<header><img class="brand" src="judul.png" alt="Kira World">'+head+'</header>'+
  landmarks.map(([name,x,y,ids],i)=>{
   const cmd=ids.length===1?'room:'+ids[0]:'area:'+i;
   return '<button class="landmark place'+i+(ids.includes(state.room)?' current':'')+'" data-cmd="'+cmd+'" aria-label="'+name+'" style="'+place(x,y)+'"><span>'+
    mapBadge(badges[i])+name+(ids.length>1?icon('right'):'')+'</span></button>';
  }).join('')+
  '<div id="destinations" hidden></div>'+
  (home?'<button class="resume" data-cmd="visit:'+state.room+'">'+mapBadge(face(current()))+'Main lagi · '+rooms[state.room]+icon('play')+'</button><small class="version">v'+version+'</small>':'');
 shade.hidden=false;
 if(home){updateButton();offerUpdate()}
}
function chooseArea(i){
 const [name,,,ids]=landmarks[i];
 const dest=el('destinations');
 dest.hidden=false;
 dest.innerHTML='<section><h2>'+name+'</h2>'+ids.map(id=>tile('room:'+id,rooms[id],
  '<img src="'+backdrop(id)+'" alt="">'+mapBadge(icon(id===state.room?'heart':'right')),id===state.room)).join('')+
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
function updateButton(){
 const button=panel.querySelector('[data-cmd="check"]');
 if(button)button.querySelector('span').textContent=updateVersion?'Pasang update':downloadPercent>=0?'Mengunduh '+downloadPercent+'%':checking?'Memeriksa…':'Periksa update';
}
function checkVersion(manual){
 if(updateVersion){offerPending=true;offerUpdate();return}
 if(checking)return;
 if(!window.KiraUpdates){if(manual)say('Periksa update dari aplikasi Android.');return}
 checking=true;updateButton();
 window.KiraUpdates.check(manual);
}
function updateProgress(percent){
 downloadPercent=percent;updateButton();
}
function updateResult(next,manual){
 checking=false;downloadPercent=-1;
 if(/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(next)){
  const here=version.split('.').map(Number);
  const parts=next.split('.').map(Number);
  const i=parts.findIndex((v,j)=>v!==here[j]);
  if(i>=0&&parts[i]>here[i]){
   updateVersion=next;offerPending=true;
   updateButton();offerUpdate();return;
  }
 }
 updateButton();
 if(manual)say(next?'Hore, versimu sudah terbaru!':'Update belum bisa diunduh. Coba lagi nanti, ya.');
}
function offerUpdate(){
 if(!offerPending||!stage.classList.contains('starting')||!panel.classList.contains('island')||!el('destinations')?.hidden)return;
 offerPending=false;
 panel.className='update';
 show('Update siap dipasang!', '<p>Kira World '+updateVersion+' sudah diunduh. Minta bantuan orang tua untuk memasangnya, ya.</p>'+pill('later','Nanti')+pill('install','Pasang sekarang'));
}
function installProblem(missing){
 if(missing){updateVersion='';updateButton()}
 say(missing?'Unduhan belum siap. Periksa update lagi, ya.':'Minta orang tua mengizinkan pemasangan di Android, ya.');
}
