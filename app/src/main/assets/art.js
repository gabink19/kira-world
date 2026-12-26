'use strict';
const ink='#532e29', white='#fff9eb', gold='#ffc444', mint='#38bca1', pink='#ff786e', blue='#64bded';
const svg=(s,box='0 0 100 100',w=4)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}">${s}</svg>`;
const p=(d,f='none',s=ink,w=4)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e=(x,y,a,b,f,s=ink,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const c=(x,y,a,f,s=ink,w=4)=>e(x,y,a,a,f,s,w);
const dot=(x,y,a,f)=>c(x,y,a,f,'none');
const r=(x,y,a,b,h,f,s=ink,w=4)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${h}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const g=(t,b)=>`<g transform="${t}">${b}</g>`;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const flower=(x,y,a,f)=>g(`translate(${x} ${y}) scale(${a})`,many(5,i=>g('rotate('+72*i+')',c(0,-7,6,f,'none')))+dot(0,0,5,gold));
const heart=p('M50 85L15 51C-9 21 30 0 50 28C70 0 109 21 85 51Z','#ff6478');
const smile=(x,y)=>p(`M${x-6} ${y}q6 8 12 0`,'none',ink,3.4);
const icons={
 map:p('M6 21L34 10L65 23L94 11V78L65 90L34 78L6 90Z','#a6e4ad')+p('M34 10L65 23V90L34 78Z','#ffe593')+p('M11 63L33 46L63 62L89 42','none',white,7)+p('M57 59Q19 13 56 9Q94 12 57 59',pink)+c(57,27,7,white),
 bag:r(35,6,30,24,11,gold)+r(6,51,88,34,9,mint)+r(15,17,70,76,22,'#ff907c')+r(24,51,52,34,10,gold)+p('M26 62H74M65 63V70')+flower(50,35,.92,white),
 people:c(69,43,25,'#593a33')+r(45,55,47,32,16,gold)+c(70,47,20,'#e8a573')+dot(62,47,3,ink)+dot(77,47,3,ink)+smile(70,53)+r(9,57,49,35,16,mint)+c(33,40,29,'#693e30')+c(32,47,23,'#ffd4a7')+p('M10 40Q9 12 32 16Q57 12 57 40Q42 39 33 28Q30 39 10 40','#693e30')+dot(24,48,3,ink)+dot(41,48,3,ink)+smile(32,54)+flower(12,26,.8,pink),
 sun:many(8,i=>g('rotate('+45*i+' 50 50)',p('M50 5V14','none',ink,6)))+c(50,50,27,gold)+dot(40,49,3,ink)+dot(60,49,3,ink)+smile(50,56),
 moon:p('M57 10C-1 5 -10 91 52 91Q80 91 92 60C55 75 31 34 57 10',gold)+p('M73 9L79 24L94 30L79 35L73 49L68 35L54 30L68 24Z',white),
 left:p('M62 25L37 50L62 75','none',ink,11), right:p('M38 25L63 50L38 75','none',ink,11),
 close:p('M25 25L75 75M75 25L25 75','none',ink,10),
 help:p('M29 34C29 2 88 7 70 42C63 53 50 49 50 64','none',ink,11)+dot(50,84,6,ink),
 sound:p('M8 34H26L51 15V85L26 66H8Z',gold)+p('M65 34Q80 50 65 66M77 19Q103 50 77 81','none',ink,6),
 mute:p('M8 34H26L51 15V85L26 66H8Z',blue)+p('M64 37L90 63M90 37L64 63','none',ink,6),
 house:p('M18 41H82V91H18Z','#ffe2a2')+p('M5 44L50 7L95 44L85 54L50 26L15 54Z',pink)+r(37,52,26,39,5,mint)+dot(56,73,3,white),
 trash:r(20,23,60,70,9,pink)+r(32,6,36,17,6,gold)+r(10,19,80,15,6,white)+p('M40 46V80M60 46V80'),
 book:r(12,10,75,81,10,'#f87e56')+r(14,71,73,19,8,white)+p('M26 12V69')+flower(56,40,1.6,white),
 heart
};
const icon=k=>svg(icons[k]);
const clothes=['Kebaya','Batik','Lurik','Seragam','Piyama','Tenun','Kaos','Baju koko'];
const fabrics=['#fc857c','#269f9d','#ffbf47','#faf4e9','#af92e5','#e75a4f','#7bc851','#b9e4fd'];
function shirt(i){
 const f=fabrics[i],skirt=[0,5].includes(i);
 let motif=[
 p('M32 19L50 48L68 19M50 48V72','none','#ffda83',4)+flower(34,50,.7,white)+flower(66,60,.68,white),
 many(6,n=>flower(32+n%3*18,39+Math.floor(n/3)*20,.64,white)),
 many(6,n=>p('M'+(29+n*8)+' 32v36','none',n%2?ink:white,3)),
 p('M42 24L50 31L58 24L55 36L59 58L50 66L41 58L45 36Z','#d83c45',ink,2)+r(61,40,10,11,2,'#dc504d',ink,2),
 many(5,n=>dot(33+n%3*16+(n>2?8:0),39+Math.floor(n/3)*17,4,white)),
 many(2,n=>p('M26 '+(36+n*19)+'l12 10 12-10 12 10 12-10','none',n?gold:white,5)),
 g('translate(31 30) scale(.38)',heart),
 p('M47 24V56','none',white,6)+many(3,n=>dot(49,29+n*10,2.5,ink))+p('M58 43H71V53L65 57L58 53Z',white,ink,2)
 ][i];
 return p(skirt?'M25 59H75L84 89Q50 95 16 89Z':'M24 60H76V88H54L50 79L46 88H24Z',i===3?'#cc3f4c':i===4?f:skirt?'#974c38':'#314f66')+
 (skirt?many(5,n=>p('M'+(24+n*12)+' 84l6-7','none',gold,3)):'')+
 p('M36 10Q50 26 64 10L81 17L96 43L78 54L75 44L77 72Q50 78 23 72L25 44L22 54L4 43L19 17Z',f)+motif+p('M36 11Q50 35 64 11',white,ink,3);
}
const skins=['#ffcea0','#d88e56','#ad6742','#f7b578','#8c5037','#edaa76'];
const hairColors=['#50302b','#31232a','#864b32','#b96338'];
const hairCount=6;
function braids(h){
 const plait=p('M20 82Q7 90 16 105L23 104Q28 92 20 82Z',h)+
  many(4,i=>g('translate('+(i%2?21:16)+' '+(104+i*10)+') rotate('+(i%2?36:-36)+')',e(0,0,8,11,h,ink,3)))+
  p('M18 142Q7 151 12 159Q24 156 24 144Z',h,ink,3)+r(10,137,19,9,4,pink,ink,3)+dot(14,140,2,white);
 return plait+g('translate(160 0) scale(-1 1)',plait);
}
function avatar(a,faceOnly=false){
 const skin=skins[a.skin],h=hairColors[a.color],hair=a.hair;
 const asleep=a.pose==='sleep', closed=asleep||a.mood===1;
 const fringe=[
 'M17 65Q10 12 80 12Q147 13 143 69Q113 63 98 38L100 60Q80 58 64 39L63 61Q42 65 17 65',
 'M17 71Q0 13 65 14L62 5L84 13L100 4L98 15Q157 18 142 70L127 50L106 58L109 43L65 62L69 48L32 56Z',
 'M18 69Q4 10 80 12Q154 10 142 69Q93 62 84 34Q65 61 18 69',
 'M17 70Q-1 65 11 43Q3 20 30 20Q43 0 60 13Q75 -4 94 11Q115 0 126 21Q151 19 147 42Q163 63 141 72L130 56Q106 68 96 50Q78 64 64 52Q51 71 34 55Z',
 'M56 17Q68 18 80 34Q88 19 104 17Q91 25 82 44Q80 47 78 44Q69 26 56 17Z',
 'M17 70Q8 12 80 12Q152 12 143 70L128 60L123 44L121 58Q109 61 96 59L92 46L90 60H67L64 47L61 60Q47 61 37 57L34 45L31 60Z'
 ][hair];
 let back=hair===0?c(24,102,21,h)+c(136,102,21,h)+r(11,86,27,10,5,gold)+r(122,86,27,10,5,gold):hair===2?r(13,21,134,128,43,h):'';
 if(hair===5)back=braids(h);
 const suit=costume(a);
 let face=back+(hair===4?'':e(80,68,64,56,h))+c(20,85,12,skin)+c(140,85,12,skin)+
 (hair===4?e(80,68,64,56,skin):p('M22 68Q22 22 80 24Q138 22 138 68V88C138 139 22 139 22 88Z',skin))+
 p(fringe,h,ink,hair===4?2:4)+(hair===4?'':p('M34 32Q47 22 57 23M66 21L73 20','none','#ffffff40',6))+
 suit.front+
 [49,111].map(x=>e(x+(x<80?-6:6),98,10,5,'#ff786da8','none')+
 (closed?p('M'+(x-8)+' 86q8 '+(asleep?10:-12)+' 16 0'):a.mood===3?g('translate('+(x-11)+' 73) scale(.22)',heart):`<g class="eye">${e(x,85,6.5,9,'#382025','none')+dot(x-2,82,2.5,white)}</g>`)+
 p('M'+(x-7)+' 70q7 -4 13 0','none',ink,3)).join('')+
 (asleep||a.mood===2?e(80,101,5,6,'#ac4745'):a.mood===1?p('M69 98H91Q89 117 80 114Q71 117 69 98','#f16c6c'):smile(80,99))+
 (a.id<6&&(hair===0||hair===2)?flower(123,49,1.22,white):'');
 if(faceOnly)return svg(face,hair===5?'0 0 160 163':'0 0 160 155');
 const limbs=[-1,1].map(dir=>{
  const side=dir<0?'left':'right';
  const x=80+19*dir,hand=80+48*dir;
  const knee=198;
  const leg=r(x-11,166,22,knee-158,10,skin)+r(x-14,knee-2,28,19,9,white)+
    r(x-16,knee+3,32,17,8,fabrics[a.dress])+p('M'+(x-9)+' '+(knee+11)+'h17','none',white,3);
  const arm=p('M'+(80+dir*40)+' 137l'+dir*8+' 30','none',ink,20)+
    p('M'+(80+dir*40)+' 137l'+dir*8+' 30','none',skin,12)+c(hand,168,12,skin);
  return '<g class="leg '+side+'">'+(a.pose==='sit'?'':leg)+'</g><g class="arm '+side+(a[side]?' full':'')+'">'+arm+'</g>';
 }).join('');
 const head='<g class="head">'+face+'</g>';
 const feet=a.pose==='sit'?[-1,1].map(dir=>{
  const x=80+dir*23;
  return e(x,193,16,21,skin)+e(x,200,18,20,fabrics[a.dress])+e(x,202,14,15,white,ink,2)+
    p('M'+(x-7)+' 198h14m-12 6h10','none','#d9ba94',3);
 }).join(''):'';
 return svg(suit.back+limbs+g('translate(20 99) scale(1.2 1)',shirt(a.dress))+suit.badge+feet+head,'0 0 160 225');
}
icons.plus=c(40,40,30,white)+p('M62 62L90 90M40 24V56M24 40H56','none',ink,7);
icons.minus=c(40,40,30,white)+p('M62 62L90 90M24 40H56','none',ink,7);
