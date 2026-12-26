'use strict';
const version='0.13.0';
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
 for(const src of ['kampung.png','pulau.png','mesin.png']){const image=new Image();image.src=src}
}
function welcome(){
 hush();chatRoom=-1;clearUI();stage.classList.add('starting');showMap(true);
}
function mapTarget(x,y){
 let target=document.elementFromPoint(x,y)?.closest('[data-cmd]');
 if(target?.dataset.cmd==='vehicles'){vehicleMap();return null}
 if(target?.dataset.cmd==='worlds'){worldList();return null}
 if(target?.dataset.cmd.startsWith('area:')){
  chooseArea(+target.dataset.cmd.split(':')[1]);return null;
 }
 if(target?.dataset.cmd==='areas')el('destinations').hidden=true;
 return target?.dataset.cmd.startsWith('room:')?target:null;
}
function updateButton(){
 const button=panel.querySelector('[data-cmd="check"]');
 if(!button)return;
 button.classList.toggle('busy',!!updateVersion||downloadPercent>=0||checking);
 button.querySelector('span').textContent=updateVersion?'Pasang update':downloadPercent>=0?'Mengunduh '+downloadPercent+'%':checking?'Memeriksa…':'Periksa update';
 button.title=button.querySelector('span').textContent;button.setAttribute('aria-label',button.title);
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
