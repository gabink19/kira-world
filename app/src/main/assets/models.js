'use strict';
const realms=['Kota Masa Depan','Kolam Renang','Stasiun Bulan','Hutan Peri','Akuarium','Istana Mawar','Desa Salju','Lembah Dino'];
const poolRoom=20;
const models=[
 'Robot Kiko|Taksi terbang|Drone mini|Kereta magnet|Papan layang|Jam pintar|Kapsul energi|Kucing siber',
 'Ban pelangi|Bola pantai|Perahu karet|Kacamata renang|Bebek apung|Payung pantai|Ember pasir|Papan selancar',
 'Roket|Saturnus|Piring terbang|Penjelajah bulan|Astronaut|Satelit|Teleskop|Komet',
 'Jamur peri|Kupu-kupu|Tongkat ajaib|Rumah bunga|Daun ajaib|Lentera hutan|Siput|Lebah',
 'Gurita|Ikan badut|Ubur-ubur|Penyu|Bintang laut|Kerang mutiara|Kepiting|Paus',
 'Mahkota putri|Kereta labu|Menara|Kunci emas|Perisai|Mawar merah|Kipas pesta|Harpa',
 'Manusia salju|Penguin|Pohon cemara|Kereta luncur|Bola salju|Sarung tangan|Topi wol|Kristal es',
 'Telur dino|Tiranosaurus|Triseratops|Brakiosaurus|Stegosaurus|Pteranodon|Gunung api|Fosil'
].map(row=>row.split('|'));
const extras=['Balon','Piala','Bendera','Bola kaca','Lencana','Kado','Kartu','Koper'];
const motions=['Lompat','Berputar','Melayang','Meluncur','Menari','Memantul','Mengorbit','Membesar'];
const powers=['Bintang','Busa','Bunga','Salju','Hati','Pelangi','Petir'];
const kitKey=(t,i,m=i%8,f=t%7)=>'kit'+[t,i,m,f].join('_');
// The legacy kite is not a kit.
const isKit=k=>/^kit[0-7]_(?:[0-9]|1[0-5])_[0-7]_[0-6]$/.test(k);
const readKit=k=>k.slice(3).split('_').map(Number);
const modelName=(t,i)=>i<8?models[t][i]:extras[i-8]+' '+models[t][i-8].toLowerCase();
function kitLabel(k){
 const [t,i,m,f]=readKit(k);
 return modelName(t,i)+' · '+motions[m]+' · '+powers[f];
}
const inks=['#48d7de','#ff8563','#9488ff','#83cc62','#42bce2','#fd80a1','#a2e6fd','#89bf4b'];
function emblem(i){
 return [icons.play,c(50,50,39,'#88e6f8')+dot(36,32,10,white),flower(50,50,4,pink),
  many(6,j=>g('rotate('+j*60+' 50 50)',p('M50 50V7M36 20L50 34L64 20','none',blue,9))),
  heart,[pink,gold,mint].map((v,j)=>p('M'+(7+j*12)+' 72a'+(43-j*12)+' '+(43-j*12)+' 0 0 1 '+(86-j*24)+' 0','none',v,12)).join(''),
  p('M55 4L13 58H43L35 96L88 38H58L72 4Z',gold)][i];
}
function modelArt(t,i){
 const a=inks[t],b=[gold,blue,pink,gold,'#fc9f69',gold,pink,'#fb984e'][t],dark='#384469';
 const eyes=(x=50,y=52)=>dot(x-10,y,4,ink)+dot(x+10,y,4,ink)+smile(x,y+4);
 const pair=s=>s+g('translate(100 0) scale(-1 1)',s);
 const wheel=x=>c(x,76,12,dark)+dot(x,76,5,white);
 const wheels=wheel(26)+wheel(74);
 const spokes=(n,d)=>many(n,j=>g('rotate('+360*j/n+' 50 50)',d));
 const ears=pair(p('M17 43V9L42 31Z',a));
 const ring=(x,y)=>c(x,y,21,a)+c(x,y,14,'#bcf7ff')+dot(x-4,y-5,5,white);
 const antenna=p('M50 31V10')+c(50,10,6,b);
 const dino=p('M9 54Q16 87 70 72L77 46Q90 91 65 83L57 91L48 81L32 88Z',a)+r(30,23,61,45,19,a)+eyes(61,45);
 if(i>=8){
  const motif=modelArt(t,i-8);
  const badge=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',motif);
  return [
   p('M50 63Q70 79 44 95')+e(50,38,34,35,a)+badge(23,11,.54),
   pair(c(23,36,18,gold))+r(44,56,12,28,3,gold)+r(21,81,58,12,4,b)+r(20,9,60,56,18,gold)+badge(28,14,.44),
   p('M14 6V93M6 93H35','none',cocoa,6)+p('M15 10H94L81 40L94 68H15Z',a)+badge(21,10,.58),
   c(50,43,39,'#d6f6ff')+badge(19,12,.62)+r(17,77,66,15,6,a)+dot(30,23,6,white),
   p('M29 46L13 96L38 85L50 94L62 85L87 96L71 46Z',b)+c(50,41,35,gold)+badge(24,15,.52),
   pair(e(37,18,14,11,b))+r(12,31,76,59,6,a)+r(5,23,90,19,6,b)+badge(27,43,.46),
   g('rotate(9 50 50)',r(16,6,68,88,7,white)+r(20,12,60,58,5,a)+badge(21,12,.58)+p('M30 80H68')),
   r(33,7,34,28,9,b)+r(6,25,88,60,10,a)+pair(r(16,25,9,60,4,b))+badge(25,29,.5)
  ][i-8];
 }
 switch(t){
 case 0:return [
  antenna+r(25,57,50,33,8,a)+r(12,22,76,42,15,white)+r(19,29,62,28,12,dark)+pair(dot(36,43,5,a))+dot(50,76,7,pink),
  r(24,23,53,38,14,'#c3f1ff')+r(8,47,84,24,11,a)+dot(76,57,5,gold)+pair(e(25,79,14,6,blue)),
  pair(p('M5 27H38M21 27V52','none',ink,6))+r(13,46,74,23,11,a)+c(50,66,14,dark)+dot(50,66,7,blue),
  r(6,27,88,46,22,white)+r(13,35,74,20,10,blue)+p('M12 64H84M26 36V54M48 36V54M70 36V54')+p('M15 83H85','none',mint,6),
  g('rotate(-16 50 50)',r(5,40,90,17,9,a)+pair(e(28,65,13,6,b))),r(34,5,32,90,7,a)+r(19,24,62,53,11,dark)+p('M26 51H39L48 36L56 66L63 51H75','none',a,5),
  g('rotate(32 50 50)',r(26,8,48,84,24,white)+r(26,32,48,38,12,a)+g('translate(32 33) scale(.36)',emblem(6))),
  ears+r(12,26,76,56,22,a)+eyes()+pair(p('M8 56L27 59M12 67L27 64'))
 ][i];
 case 1:return [
  c(50,50,41,white)+spokes(4,p('M50 20V10','none',a,19))+c(50,50,20,blue),
  c(50,50,41,gold)+spokes(3,p('M50 50Q11 23 50 9Q79 29 50 50Z',a))+c(50,50,9,white),
  toys.boat[1],p('M5 33Q50 12 95 33M22 50H78','none',ink,7)+ring(26,50)+ring(74,50),toys.duck[1]+e(50,78,41,10,a),
  p('M50 12V90','none',cocoa,7)+p('M6 54Q50 -30 94 54Z',a)+p('M32 54L50 13L68 54Z',white),
  p('M16 34H84L73 88H27Z',gold)+e(50,34,34,9,b)+p('M16 34Q50 -20 84 34')+flower(50,63,1.5,a),
  g('rotate(28 50 50)',e(50,50,23,45,b)+p('M50 6V94M29 40H71M29 64H71','none',white,5))
 ][i];
 case 2:return [
  p('M22 52L8 84L50 72L92 84L78 52Z',pink)+p('M50 5Q85 28 73 76H27Q15 28 50 5Z',white)+p('M50 5L31 27H69Z',pink)+c(50,46,12,blue)+p('M36 77L50 96L64 77Z',gold),
  c(50,50,31,b)+g('rotate(-25 50 50)',e(50,50,46,11,'none',a,9)),
  c(50,43,29,'#bcecff')+eyes(50,39)+e(50,61,44,15,a)+many(4,j=>dot(23+j*18,61,5,gold)),
  antenna+r(14,25,72,51,10,a)+wheels+wheel(50)+r(25,36,50,17,6,white),r(27,53,46,37,9,white)+c(50,36,31,white)+r(25,20,50,33,15,dark)+dot(36,30,6,blue),
  pair(r(4,28,28,44,4,blue)+p('M18 28V72M5 50H31'))+antenna+r(33,18,34,62,9,white),
  p('M25 89L50 45L75 89')+g('rotate(-32 50 50)',r(10,33,58,27,6,b)+r(44,25,40,42,5,a)+r(76,21,13,50,6,white)),
  p('M45 27L96 9L72 57L51 78Z',gold)+c(35,61,29,a)+eyes(35,60)
 ][i];
 case 3:return [
  r(31,39,38,51,14,white)+p('M6 51Q50 -34 94 51Q53 66 6 51Z',pink)+dot(40,30,8,white)+dot(65,41,6,white)+eyes(50,69),
  pair(e(29,36,22,25,b)+e(30,68,16,17,a)+dot(26,32,8,white))+r(44,28,12,52,6,cocoa)+p('M34 10L50 29L66 10'),toys.wand[1],
  r(20,42,60,46,6,b)+p('M6 47L50 9L94 47Z',a)+r(40,60,20,28,8,cocoa)+flower(50,25,2,pink),
  p('M17 80Q2 21 84 14Q88 84 17 80Z',leaf)+p('M8 91L67 32M36 61L32 41M49 49L65 49'),
  r(38,5,24,21,10,'none')+r(21,24,58,61,14,gold)+r(15,20,70,12,6,a)+flower(50,57,1.8,white),
  r(8,60,83,23,12,b)+c(37,46,30,a)+c(37,46,14,white)+c(78,50,14,b)+dot(82,46,4,ink),
  pair(e(34,27,16,20,white))+e(50,59,39,25,gold)+p('M40 36V82M56 36V82','none',ink,8)+dot(74,54,4,ink)
 ][i];
 case 4:return [
  many(5,j=>r(10+16*j,50,15,36-j%2*8,8,b))+c(50,39,33,b)+eyes(50,42),
  fish+p('M43 30V69M70 29V71','none',white,8),
  many(4,j=>p('M'+(20+j*19)+' 43q-11 14 0 26t0 20','none',pink,7))+p('M8 54Q8 -33 92 54Z',pink)+eyes(50,38),
  pair(e(28,22,12,14,leaf)+e(28,78,12,14,leaf))+c(82,50,14,leaf)+dot(86,47,4,ink)+c(43,50,33,mint)+c(43,50,17,leaf),
  icons.play,shellArt+c(50,51,16,white)+dot(45,46,4,blue),
  pair(p('M25 68L8 76M29 56L12 57M24 60L17 30')+p('M5 12Q4 54 30 34L36 12L20 22Z',pink))+e(50,57,33,22,b)+eyes(),
  p('M6 28L19 40L33 27L26 56Q86 5 93 60Q97 91 38 78Q16 72 6 28Z',a)+eyes(64,56)+p('M62 31Q44 5 38 24M62 31Q68 4 82 21','none',blue,5)
 ][i];
 case 5:return [
  toys.crown[1],wheels+e(50,42,38,32,b)+c(50,44,24,a)+r(40,36,20,30,9,white)+flower(50,12,1,pink),
  r(22,32,56,60,3,b)+p('M11 36L50 5L89 36Z',a)+r(38,54,24,39,12,cocoa),
  g('rotate(38 50 50)',r(43,33,14,61,5,gold)+r(49,69,22,11,2,gold)+c(50,27,22,gold)+c(50,27,10,a)),
  p('M50 8L90 23Q87 80 50 94Q13 80 10 23Z',b)+g('translate(24 22) scale(.52)',heart),
  p('M50 35V90M50 73L77 52','none',leaf,9)+flower(50,36,3.3,a)+c(50,36,14,pink),
  p('M50 86L5 32Q50 -15 95 32Z',a)+p('M30 25L50 86L70 25')+flower(50,32,1.5,gold),
  many(4,j=>p('M'+(29+13*j)+' 25V76','none',cocoa,3))+p('M17 11Q50 51 84 13L72 84H32Z','none',gold,10)
 ][i];
 case 6:return [
  c(50,67,25,white)+c(50,32,21,white)+eyes(50,31)+r(25,48,50,9,4,pink),
  e(50,51,34,42,dark)+e(50,60,25,29,white)+eyes(50,43)+p('M42 55H58L50 63Z',gold),
  r(40,60,20,34,3,cocoa)+p('M50 6L22 39H32L10 72H90L66 39H78Z',mint)+p('M28 41H72M15 71H85','none',white,7),
  p('M20 51V78M73 51V78M5 80H75Q97 78 93 57','none',cocoa,7)+r(8,37,78,19,8,b),
  c(50,50,39,white)+e(50,62,31,16,a,'none')+eyes(),
  p('M27 82V67Q-5 35 26 39V27Q33 -3 72 16Q93 34 72 83Z',a)+r(21,73,58,17,6,b)+flower(52,43,1.7,white),
  p('M15 69Q16 -12 76 29L88 69Z',b)+r(8,63,84,21,10,white)+c(62,16,11,white),emblem(3)
 ][i];
 case 7:return [
  e(50,52,33,40,'#fff4bd')+dot(36,40,10,a)+dot(65,66,12,a)+dot(57,25,5,a),
  dino+p('M60 60H89L82 69L78 61L69 70Z',white),
  ears+e(50,49,42,29,b)+e(50,61,27,25,a)+eyes(50,58)+pair(p('M30 49L23 17L42 44Z',white)),
  e(37,74,30,15,a)+r(51,20,16,57,8,a)+e(68,24,25,18,a)+eyes(69,20),
  many(4,j=>p('M'+(10+14*j)+' 53l9 -25 13 26Z',b))+e(43,63,37,19,a)+c(78,60,16,a)+dot(82,54,4,ink)+pair(wheel(30)),
  pair(p('M50 40L5 19L22 62L37 49L50 78Z',b))+c(50,42,15,a)+eyes(50,40),
  p('M11 88L35 27H65L91 88Z',cocoa)+p('M35 27H65L76 57L55 44L45 63L34 50L23 58Z',pink)+dot(48,11,8,gold),
  g('rotate(-33 50 50)',p('M21 39Q-4 19 11 50Q-3 82 21 61H79Q105 82 89 50Q105 19 79 39Z',white))
 ][i];
 }
}
const motionGlyph=['↑','↻','↟','→','♪','↕','◎','+'];
function kitArt(k){
 const [t,i,m,f]=readKit(k);
 return g('translate(3 3) scale(.88)',modelArt(t,i))+
  c(81,77,16,white,ink,2)+g('translate(68 64) scale(.26)',emblem(f))+
  c(17,81,13,inks[t],ink,2)+'<text x="17" y="87" font-size="18" stroke="none" fill="'+ink+'" text-anchor="middle">'+motionGlyph[m]+'</text>';
}
