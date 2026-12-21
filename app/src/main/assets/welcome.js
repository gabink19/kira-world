'use strict';
const version='0.5.0';
let updateVersion='',checking=false;
function boot(){
 const intro=el('intro');
 function enter(){
  if(intro.hidden)return;
  intro.hidden=true;welcome();score();checkVersion(false);
 }
 intro.onclick=enter;
 tone([392,523,659,784,1047],.19);
 setTimeout(enter,2450);
}
function welcome(){
 clearUI();stage.classList.add('starting');
 const places=[['Rumah Kira',[0,1,2]],['Pasar & pantai',[3,4]],['Sanggar seni',[5]],['Rumah Joglo',[6,7]],['Rumah Pohon',[8,9]]];
 panel.className='island';
 panel.innerHTML=landscape()+'<header><b>Kira World</b><button data-cmd="check">Periksa update</button></header>'+
 places.map(([title,ids],i)=>'<div class="district d'+i+'"><button class="building" data-cmd="visit:'+ids[0]+'" aria-label="'+title+'">'+building(i)+'<strong>'+title+'</strong></button><div>'+
 ids.map(n=>'<button data-cmd="room:'+n+'">'+rooms[n]+'</button>').join('')+'</div></div>').join('')+
 '<button class="resume" data-cmd="visit:'+state.room+'">Lanjut · '+rooms[state.room]+'  ▶</button>'+
 '<small class="version">v'+version+'</small>';
 shade.hidden=false;
}
function landscape(){
 const tree=(x,y)=>g('translate('+x+' '+y+')',r(-5,0,10,30,3,'#ac6447')+c(0,-6,23,'#45b080')+c(0,-22,16,'#8ace59'));
 const cloud=(x,y)=>g('translate('+x+' '+y+')',r(0,0,116,22,11,white,'none')+dot(47,-4,24,white)+dot(79,0,16,white));
 const coast='M-25 174 Q98 140 280 204T620 172 Q977 96 1220 178V405Q1167 480 1000 450T621 526Q480 561 298 483T-30 535Z';
 const path='M-10 282Q185 187 312 321T645 300Q816 136 996 221T1133 429M583 314L545 462L330 548';
 return svg(r(0,0,1200,600,0,'#9be0f6','none')+c(860,98,42,'#ffe284',white,7)+cloud(80,90)+cloud(640,120)+cloud(950,66)+
  p('M0 162L195 87L389 177L570 91L774 167L940 114L1200 181V226H0Z','#5ebca8','none')+
  r(0,195,1200,450,0,'#5fcad5','none')+many(14,i=>p('M'+i*92+' '+(512+(i*19)%80)+'q16 9 32 0t32 0','none','#d9fffc',4))+
  p(coast,'#ffd884','#eafffc',13)+g('translate(0 -17)',p(coast,'#b6de74','#74b766',6))+
  p(path,'none','#ffedb9',42)+p(path,'none','#efc989',3)+
  many(22,i=>tree(12+i*57,156+Math.sin(i*.72)*26))+many(30,i=>flower(i*77%1200,225+i*43%214,.72,i%2?white:pink))+
  tree(40,420)+tree(565,398)+tree(1147,322),'0 0 1200 600').replace('<svg ','<svg class="terrain" preserveAspectRatio="none" ');
}
function building(i){
 const f=[pink,blue,'#af83dc','#bb5b39',mint][i];
 const roof=i===3?'M5 75Q52 71 73 16H128Q148 71 195 75Z':'M15 75L100 11L185 75Z';
 const top=i===1?many(6,j=>r(16+j*28,51,28,32,9,j%2?white:pink))+r(16,40,168,18,6,gold):
 p(roof,f)+p(i===3?'M49 61H151M68 42H132':'M51 60L100 26L149 60','none','#fff6be',6);
 return svg(e(100,139,92,11,'#59864266','none')+
 (i===4?r(88,51,25,90,7,'#994e30')+c(57,60,45,mint)+c(135,55,50,'#65bc50')+c(99,43,41,'#89d061'):'')+
 g(i===4?'translate(25 -2) scale(.75)':'translate(0 0)',r(31,64,138,72,7,'#fff1be')+
 r(83,87,34,49,12,f)+dot(109,112,3,white)+[44,130].map(x=>r(x,86,26,29,4,'#90deed')+p('M'+(x+13)+' 87v27')).join('')+
 top+flower(100,57,.98,white))+flower(22,123,.91,pink)+flower(176,126,.82,gold),'0 0 200 155');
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
 if(!next||next===version){
  if(manual)say(next?'Versi ini sudah terbaru.':'Server update belum terjangkau. Kamu tetap bisa bermain.');
  return;
 }
 if(!/^\d+\.\d+\.\d+$/.test(next))return;
 updateVersion=next;
 panel.className='update';
 show('Pembaruan tersedia','<p>Kira World '+next+' siap diunduh. Minta bantuan orang tua untuk memasang pembaruan.</p>'+pill('later','Nanti')+pill('download','Buka unduhan'));
}
