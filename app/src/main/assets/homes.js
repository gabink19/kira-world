'use strict';
// The original route keeps its six stops. Each new house has its own loop.
const routes=[[0,1,2,3,4,5],[6,7],[8,9]];
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[(route.indexOf(state.room)+dir+route.length)%route.length];
}
function village(){
 const places=[['Rumah Kira',[0,1,2]],['Kampung',[3,4,5]],['Rumah Joglo',[6,7]],['Rumah Pohon',[8,9]]];
 show('Kampung Kira','<div class="village">'+places.map(([name,ids])=>
  '<section><h2>'+name+'</h2>'+ids.map(i=>tile('room:'+i,rooms[i],
   '<img src="'+backdrop(i)+'" alt="">',i===state.room)).join('')+'</section>').join('')+'</div>');
}
// Draw the new 2:1 backdrops once, with a different view and props per room.
function home(i){
 const tree=i>=8,open=i%2===0;
 const wood=tree?'#985344':'#995037',honey=tree?'#ffc175':'#ef9858';
 const sky=['#8bd9ef','#ffc287','#9389db','#8cded9'][i-6];
 const trim=['#20998b','#b23952','#396e9c','#5c995a'][i-6];
 const cloud=(x,y)=>g('translate('+x+' '+y+')',r(0,0,127,28,14,white,'none')+dot(44,0,24,white)+dot(78,0,31,white));
 const bush=(x,y,n)=>g('translate('+x+' '+y+') scale('+n+')',
  c(0,0,56,'#388d74')+c(44,-43,61,'#56b479')+c(88,0,57,'#69c17f')+flower(24,-33,1.1,white)+flower(63,-68,.88,gold));
 const view=r(0,0,1200,600,0,sky,'none')+c(800,142,61,'#fff1ab','#fff8c3',10)+cloud(259,164)+cloud(880,98)+
  (i===8?many(20,j=>dot(25+j*59,97+j*73%130,4,white)):'')+
  p('M0 295L270 149L440 268L638 131L920 306L1200 159V440H0Z','#78bba8','#50958b')+
  many(8,j=>bush(j*169-26,354+(j%3)*21,1.3))+
  many(14,j=>r(6+88*j,308,26,104,7,honey))+r(-10,294,1220,24,8,wood);
 const wall=side=>g(side?'translate(1200 0) scale(-1 1)':'',
  many(open?3:6,j=>r(j*65-22,-12,66,432,7,honey)+p('M'+(j*65+19)+' 119v128','none','#b7583438',6))+
  r(open?160:350,10,52,402,9,wood)+r(open?169:359,17,10,373,5,honey,'none'));
 const floor=r(-8,395,1216,213,0,'#ffcd8a')+
  many(4,j=>p('M0 '+(422+j*52)+'h1200m-'+(j%2?110:230)+' -52v52m-420 0v-52m-420 0v52','none','#db9259',3))+
  e(600,509,380,71,trim)+e(600,509,349,57,'none','#ffe4a6',6)+
  many(15,j=>g('translate('+(320+j*40)+' 508)',p('M-16 0L0 -13L16 0L0 13Z',honey,'none')));
 const roof=r(-9,-9,1218,84,4,wood)+r(-8,61,1216,24,5,honey)+
  many(20,j=>g('translate('+(j*60)+' 63)',p('M0 0H60L30 35Z',j%2?trim:gold)+dot(30,13,6,white)));
 const light=x=>g('translate('+x+' 0)',p('M0 86V140')+r(-34,129,68,75,28,gold)+r(-23,119,46,13,4,trim)+r(-23,200,46,12,4,trim)+p('M0 137V192M0 213V235','none',white,6));
 const pot=x=>g('translate('+x+' 380)',many(5,j=>g('rotate('+(j*29-58)+')',e(0,-70,19,79,j%2?mint:'#509753')))+
  r(-43,-33,86,74,23,trim)+r(-50,-46,100,25,7,honey)+flower(0,0,1.6,white));
 const drum=x=>g('translate('+x+' 319)',r(-47,-36,94,119,26,wood)+many(4,j=>p('M'+(j*21-42)+' -26l11 98 10 -98','none',gold,3))+e(0,-35,51,20,'#ffeabc'));
 const curtains=side=>g(side?'translate(1200 0) scale(-1 1)':'',p('M371 82H595Q581 175 434 219L507 394H364Z',trim)+p('M412 90Q419 137 391 195M520 99Q496 160 435 189','none','#ffffff44',10)+r(365,204,81,20,8,gold));
 const branches=tree?many(12,j=>bush(j*117,-8+(j%3)*14,.97)):'';
 let detail;
 if(i===6)detail=drum(253)+drum(353)+pot(985);
 if(i===7)detail=curtains(false)+curtains(true)+g('translate(224 225)',p('M0 -75L70 26L0 88L-70 26Z',gold)+p('M0 82V-24M0 13L-41 -2M0 36L43 5','none',wood,11)+flower(0,-20,2,trim))+drum(991);
 if(i===8)detail=pot(181)+pot(1019)+many(16,j=>g('translate('+(238+j*47)+' '+(240+Math.sin(j)*32)+')',dot(0,0,13,'#fffaba55')+dot(0,0,5,'#fff9ac')));
 if(i===9)detail=pot(215)+r(898,149,184,163,20,wood)+r(910,161,160,139,16,white)+many(3,j=>g('translate('+(935+j*54)+' 237) scale(.47)',bush(-38,-11,.6)+r(-30,0,60,49,10,trim)));
 const drawing=svg(view+wall(false)+wall(true)+floor+roof+detail+light(307)+light(893)+branches,'0 0 1200 600');
 return 'data:image/svg+xml,'+encodeURIComponent(drawing).replace(/\(/g,'%28').replace(/\)/g,'%29');
}
