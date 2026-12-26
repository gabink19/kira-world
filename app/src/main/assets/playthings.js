'use strict';
const washKit=['soap','brush','comb','towel','duck','boat','sponge','shampoo'];
const playBox=['drum','pinwheel','cameraToy','trumpet','wand','balloon','bottle','bell','yo','watering'];
const catalog=[...furnishings,...playBox];
racks.bathbox=washKit;
rackRoom.bathbox=10;
const fizz=dot(72,16,9,white)+c(44,21,9,'#bef5ff')+c(61,30,6,white);
const bottleArt=f=>r(36,6,27,19,4,gold)+r(23,22,54,71,17,f)+flower(50,56,1.6,white);
Object.assign(toys,{
 soap:['Sabun wangi',r(10,37,80,49,23,pink)+r(10,29,80,43,20,'#ffb7cb')+flower(50,50,1.15,white)+fizz],
 brush:['Sikat gigi',g('rotate(30 50 50)',r(37,7,15,86,7,mint)+many(5,i=>r(52,9+i*6,21,6,2,white,ink,2)))],
 comb:['Sisir',r(7,20,86,24,12,'#c5a6ff')+many(8,i=>r(12+i*10,36,7,42,3,'#c5a6ff',ink,2))],
 towel:['Handuk',r(11,15,78,72,9,gold)+r(11,50,78,37,9,'#ff985e')+p('M22 20V82M33 20V82','none',white,5)+flower(65,34,1,white)],
 duck:['Bebek karet',p('M12 43Q25 57 54 48Q93 44 83 76Q72 96 31 87Q7 80 12 43',gold)+c(58,33,24,gold)+e(83,41,13,6,'#fa7844')+dot(65,29,4,ink)+e(42,67,18,10,'#ffac32',ink,2)],
 boat:['Perahu layar',p('M49 71V8L12 57H49',white)+p('M56 17V57H88Z',mint)+p('M5 67H95L79 89H21Z',pink)+dot(49,77,5,white)],
 sponge:['Spons busa',r(10,25,80,58,18,gold)+many(8,i=>dot(24+i%4*17,41+23*Math.floor(i/4),6,'#da8c31'))+fizz],
 shampoo:['Sampo',bottleArt('#a084ef')],
 drum:['Gendang',r(12,28,76,58,15,pink)+p('M14 38L32 78L50 38L68 78L86 38','none',gold,6)+e(50,28,39,16,white)],
 pinwheel:['Kincir angin',r(45,37,10,59,5,gold)+[pink,blue,mint,gold].map((f,i)=>g('rotate('+90*i+' 50 40)',p('M50 40L22 10Q63 -5 50 40',f))).join('')+c(50,40,8,white)],
 cameraToy:['Kamera',r(28,12,34,26,6,gold)+r(6,27,88,57,11,mint)+c(48,55,23,white)+c(48,55,15,blue)+dot(43,51,5,white)+dot(81,40,6,pink)],
 trumpet:['Terompet',p('M6 43H45L85 17V85L45 59H6Z',gold)+r(78,12,13,77,6,pink)+p('M24 41V24H46V40')],
 wand:['Tongkat bintang',p('M16 90L66 35','none',ink,14)+p('M16 90L66 35','none',mint,7)+g('translate(32 1) scale(.66)',icons.play)],
 balloon:['Balon',p('M50 58Q65 80 41 94')+e(50,37,32,33,pink)+p('M44 67L39 76H61L55 67',gold)+e(36,26,6,10,white,'none')],
 bottle:['Botol minum',bottleArt(blue)],
 bell:['Lonceng',c(50,79,11,pink)+p('M12 76Q25 64 25 41Q25 12 50 12Q75 12 75 41Q75 64 88 76Z',gold)+c(50,12,7,mint)],
 yo:['Yoyo',p('M52 41V8H74')+c(50,59,34,blue)+c(44,57,30,mint)+flower(44,57,1.65,white)],
 watering:['Penyiram bunga',c(76,50,19,'none',ink,7)+p('M25 31H72V85H27L6 31L13 26L26 51Z',mint)+flower(49,59,1.2,white)]
});
function bathScene(){
 let out='';
 if(state.tub)out+='<div class="suds">'+many(22,i=>'<i style="left:'+i*4.4+'%;bottom:'+i%3*9+'%;animation-delay:-'+i*.18+'s"></i>')+'</div>';
 if(state.shower)out+='<div class="shower">'+many(7,i=>'<i style="left:'+i*15+'%;animation-delay:-'+i*.083+'s"></i>')+'</div>';
 if(state.tap)out+='<div class="water faucet"></div>';
 return out;
}
function bathroom(id){
 switch(id){
 case 'shower':state.shower=!state.shower;if(state.shower)state.tub=true;break;
 case 'bath':state.tub=!state.tub;if(!state.tub)state.shower=false;break;
 case 'tap':state.tap=!state.tap;break;
 case 'flush':bubble(77,56);say('Wuuus! Bersih lagi!');tone([330,247,165]);return;
 case 'bathTowel':create('towel');break;
 }
 render();sound('wash');
}
function useToy(k,x,y,a){
 const msgs={soap:'Busa wangi!',brush:'Sikat, sikat. Senyum lebar!',comb:'Rambut rapi!',towel:'Sudah kering!',duck:'Kwek kwek!',boat:'Ayo berlayar!',sponge:'Gosok sampai bersih!',shampoo:'Keramas dulu, yuk!',bottle:'Gluk, gluk… segar!'};
 if(msgs[k])say((a?a.name+' · ':'')+msgs[k]);
 if(a){
  a.mood=1;
  if(k==='comb')a.hair=(a.hair+1)%hairCount;
  if(k==='towel'&&a.pose==='bath')stand(a,{x:48,y:92});
 }
 if(['duck','boat','soap','sponge','shampoo','brush','bottle'].includes(k))bubble(x,y-9);
 else burst(x,y-13,k==='wand'?'sun':'heart');
 const notes={bell:[880,1318,880],duck:[494,392,494],trumpet:[392,523,659,784],drum:[147,110,147],pinwheel:[659,740,831,988],wand:[523,659,784,1047]};
 tone(notes[k]||[659,784]);
 if(k==='cameraToy'){
  const frame=document.createElement('div');frame.className='photo';
  frame.innerHTML=state.actors.filter(here).slice(0,4).map(face).join('')||picture('cat');
  stage.append(frame);setTimeout(()=>frame.remove(),1900);
 }
 if(k==='watering'){
  if(state.room===9)return activityEffect('garden');
  bubble(x,y);say('Byur! Bunganya segar!');
 }
}
function tapToy(k,item,node){
 if(!washKit.includes(k)&&!playBox.includes(k))return false;
 useToy(k,item.x,item.y);
 const turn=k==='pinwheel',up=k==='balloon'?-150:k==='yo'?85:-45;
 node.animate(turn?[{rotate:'0deg'},{rotate:'720deg'}]:[{translate:'0 0'},{translate:'0 '+up+'%'},{translate:'0 0'}],{duration:turn?1250:680,easing:'ease-out'});
 return true;
}
