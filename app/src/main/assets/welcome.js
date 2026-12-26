'use strict';
const version='0.11.0';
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
 for(const src of ['peta.png','judul.png','lencana.png','papan.png']){const image=new Image();image.src=src}
}
function welcome(){
 hush();chatRoom=-1;clearUI();stage.classList.add('starting');showMap(true);
}
function mapBadge(i){
 return '<b class="mapBadge" aria-hidden="true"><i style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></i></b>';
}
function showMap(home=false){
 panel.className='island'+(home?'':' atlas');
 const head=home?'<button data-cmd="check">'+mapBadge(6)+'<span>Periksa update</span></button>':'<button id="close">Tutup</button>';
 panel.innerHTML='<img class="terrain" src="peta.png" alt="">'+
  '<header><img class="brand" src="judul.png" alt="Kira World"><button data-cmd="worlds">'+mapBadge(8)+'Dunia baru</button>'+head+'</header>'+
  landmarks.map(([name,x,y,ids],i)=>{
   const cmd=ids.length===1?'room:'+ids[0]:'area:'+i;
   return '<button class="landmark place'+i+(ids.includes(state.room)?' current':'')+'" data-cmd="'+cmd+'" aria-label="'+name+'" style="'+place(x,y)+'"><span>'+
    mapBadge(i)+name+(ids.includes(state.room)?mapBadge(7):'')+'</span></button>';
  }).join('')+
  '<div id="destinations" hidden></div>'+
  (home?'<button class="resume" data-cmd="visit:'+state.room+'">'+mapBadge(8)+'Main lagi · '+rooms[state.room]+'</button><small class="version">v'+version+'</small>':'');
 shade.hidden=false;
 if(home){updateButton();offerUpdate()}
}
function chooseArea(i){
 const [name,,,ids]=landmarks[i];
 const dest=el('destinations');
 dest.hidden=false;
 dest.innerHTML='<section><h2>'+name+'</h2>'+ids.map(id=>tile('room:'+id,rooms[id],
  '<img src="'+backdrop(id)+'" alt="">'+mapBadge(id===state.room?7:8),id===state.room)).join('')+
  '<button class="areaBack" aria-label="Kembali ke peta" data-cmd="areas">Tutup</button></section>';
}
function mapTarget(x,y){
 let target=document.elementFromPoint(x,y)?.closest('[data-cmd]');
 if(target?.dataset.cmd==='worlds'){worldList();return null}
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
