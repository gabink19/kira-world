'use strict';
const leaf='#66b345', cocoa='#ae5631', shell='#ffcca0';
const bowl=f=>e(50,62,45,26,'#72c5ca')+e(50,55,45,26,white)+e(50,54,37,19,f);
const grains=f=>p('M16 56Q11 41 22 38Q20 25 34 25Q48 11 64 24Q80 22 80 37Q91 40 84 57Q50 73 16 56',f)+many(12,i=>r(26+13*(i%4),33+10*Math.floor(i/4),5,3,2,i%2?'#fff5ca':'#eda854','none'));
const banana=p('M13 25Q35 78 75 31L78 16L87 19L85 35Q85 80 44 80Q9 78 7 29Z',gold)+p('M17 53Q51 93 79 47','none','#e59830',5);
const egg=e(50,51,29,38,shell)+e(39,39,6,11,white,'none');
const noodle=many(6,i=>p('M19 '+(35+i*5)+'q8 -12 16 0t16 0t16 0t15 0','none',i%2?gold:'#db7a2a',6));
const greens=many(3,i=>g('rotate('+(i-1)*29+' 50 83)',p('M46 82L42 58Q17 18 50 12Q82 19 57 56L54 82Z',i===1?'#97d352':leaf)+p('M50 36V74','none',white,3)));
const sweet=p('M14 63Q58 10 88 27Q99 40 65 63Q15 97 14 63Z',cocoa)+p('M28 64L55 46M66 41L74 36','none','#ee9357',5);
const fried=p('M20 50Q11 28 40 33Q56 15 71 34Q95 41 76 56Q67 72 39 64Q16 70 20 50Z',white)+c(51,47,12,gold);
const garnish=many(5,i=>dot(18+i*16,i%2?60:50,4,i%2?leaf:pink));
const glass=r(62,28,29,40,13,white)+p('M14 21H74L67 86H22Z','#d4faf7')+p('M20 39H68L63 80H26Z','#b95f34','none')+p('M39 64L53 9H69','none',ink,5)+r(28,43,16,15,4,white,ink,2)+r(47,54,14,16,4,white,ink,2);
const toys={
 rice:['Nasi',bowl(white)+grains(white)],
 egg:['Telur',egg],
 noodles:['Mi',bowl(gold)+noodle],
 veggie:['Sawi',greens],
 banana:['Pisang',banana],
 sugar:['Gula aren',sweet],
 tea:['Es teh',glass],
 loaf:['Roti pisang',r(13,42,74,40,10,'#b85831')+p('M8 49Q7 17 34 24Q51 10 66 24Q93 17 92 49Q54 62 8 49Z','#f5a341')+
  many(3,i=>c(29+21*i,38,9,'#ffe793','#cb7338',3)+dot(29+21*i,38,2,cocoa))+p('M24 67H54','none','#f78c46',5)],
 cake:['Klepon',bowl(leaf)+many(3,i=>g('translate('+(i===2?50:30+i*40)+' '+(i===2?30:54)+')',c(0,0,21,'#94c943')+many(4,j=>p('M'+(-13+j*6)+' -6l4 4','none',white,4))))],
 friedrice:['Nasi goreng',bowl(cocoa)+grains('#d98745')+fried+garnish],
 friednoodles:['Mi goreng',bowl(cocoa)+noodle+garnish],
 soup:['Sayur bening',bowl('#f7c54f')+g('translate(24 8) scale(.55)',greens)+garnish],
 kolak:['Kolak pisang',bowl('#c57e4a')+many(4,i=>e(27+15*i,i%2?56:44,8,6,'#ffe58b',cocoa,2))],
 book:['Buku cerita',icons.book],
 ball:['Bola takraw',c(50,50,41,gold)+many(5,i=>g('rotate('+72*i+' 50 50)',p('M13 33Q47 17 88 54L79 65Q58 38 10 47Z','#ffe084',ink,3)))],
 kite:['Layang-layang',p('M45 68Q69 62 72 79T95 88')+p('M6 30L44 6L82 30L44 78Z',pink)+p('M6 30L44 6V78L82 30Z',mint)+p('M6 30H82')],
 doll:['Boneka',c(22,27,15,cocoa)+c(78,27,15,cocoa)+e(50,70,29,23,shell)+e(50,43,38,29,cocoa)+e(50,53,18,12,shell,'none')+dot(50,49,5,ink)+dot(31,41,4,ink)+dot(69,41,4,ink)+smile(50,54)+flower(75,21,1,pink)]
};
const recipes=[
 ['rice','egg','friedrice'],['noodles','egg','friednoodles'],
 ['veggie','egg','soup'],['banana','sugar','kolak']
];
const pantry=Object.keys(toys).slice(0,8);
const playthings=['book','ball','doll','kite'];
const label=k=>isKit(k)?kitLabel(k):k.startsWith('dress')?clothes[+k.slice(5)]:toys[k][0];
const picture=k=>svg(isKit(k)?kitArt(k):k.startsWith('dress')?shirt(+k.slice(5)):toys[k][1]);

const fish=p('M27 47L6 27V73L27 57Q56 100 95 50Q61 3 27 47Z','#5ac8cc')+
 p('M54 27Q29 3 34 39M49 71L38 87L37 66','#63b4ea')+dot(73,45,5,ink)+smile(79,52)+p('M50 37q-15 12 0 25M61 35q-15 12 0 30','none',white);
const melon=p('M8 37H92Q83 93 50 89Q13 89 8 37',leaf)+p('M13 32H87Q79 80 50 77Q22 77 13 32',pink)+many(5,i=>dot(28+11*i,45+i%2*11,2.6,ink));
const hat=p('M5 59L50 18L95 59Q53 82 5 59Z','#ffd777')+p('M50 25L30 58M51 25L70 58M25 50Q51 60 77 50','none','#b7682e',3);
const seat= r(15,56,12,39,4,cocoa)+r(73,56,12,39,4,cocoa)+r(6,38,88,31,12,'#e19d4f')+r(6,29,88,26,12,mint)+p('M13 43L23 49L33 43L43 49L53 43L63 49L73 43L83 49','none',white,3);
const pot=p('M25 60H75L67 94H33Z','#f88c6d')+r(20,51,60,14,6,'#ffcd77')+flower(48,79,1,white);
const shellArt=p('M30 79C-20 46 18 17 27 34Q27 13 45 21Q56 3 69 27Q96 17 90 44Q102 59 67 79L74 88H24Z','#ffa688')+p('M28 38L40 69M47 25L50 67M69 32L60 68M85 48L70 67','none',white,5);
const cat=p('M71 79Q106 79 90 41Q80 30 81 47Q84 66 65 66Z','#f89a43')+
 e(48,68,29,25,'#f89a43')+e(48,75,17,15,white)+e(28,87,12,7,white)+e(66,87,12,7,white)+
 p('M12 39L15 6L35 20Q48 16 60 20L80 5L85 41Q86 67 48 68Q11 66 12 39Z','#ffb44e')+
 p('M19 26L20 16L29 24M67 24L76 15L77 26',pink,'none')+p('M44 23V29M53 23V29','none',cocoa,4)+
 dot(31,40,4,ink)+dot(65,40,4,ink)+e(48,53,17,9,white,'none')+dot(48,47,3,ink)+smile(42,50)+smile(54,50);
const rod=p('M13 91Q34 2 80 12','none',ink,9)+p('M13 91Q34 2 80 12','none',gold,4)+p('M80 12V70','none',ink,2)+c(80,71,9,pink)+c(21,72,11,mint);
const lamp=r(44,43,12,43,5,cocoa)+r(24,83,52,11,5,cocoa)+p('M8 56L26 10H74L92 56Q50 68 8 56',gold)+flower(50,36,1.6,white);
const flowerpot=many(3,i=>g('rotate('+(i-1)*35+' 50 55)',p('M50 59V25','none',leaf,6)+flower(50,24,1.4,i===1?pink:white)))+pot;
const crown=p('M13 76L4 22L33 44L50 11L67 44L96 22L87 76Z',gold)+r(13,69,74,14,4,'#ffae43')+c(50,53,10,pink);
const ice=r(42,53,16,41,6,'#eabe86')+r(23,8,54,62,19,'#fc89a2')+p('M32 31H69M32 46H69','none',white,7);
const beads=many(10,i=>g('rotate('+36*i+' 50 50)',c(50,17,11,i%2?'#ff9b86':white,ink,3)))+flower(50,79,1.55,pink);
const peci=p('M13 70L17 30Q48 14 83 30L87 70Q46 80 13 70Z','#3c3542')+p('M22 56Q49 63 78 56','none',gold,5);
const cup=p('M15 38Q7 77 47 92Q95 79 84 38Z',leaf)+e(50,38,35,11,white)+p('M49 39L61 9H80','none',pink,6)+flower(22,39,1.25,white);
const cloud=e(50,65,42,19,'#fef1da')+r(14,27,72,47,17,'#9bdbf0')+flower(50,49,1.65,white);
Object.assign(toys,{
 fish:['Ikan',fish],melon:['Semangka',melon],coconut:['Kelapa muda',cup],ice:['Es lilin',ice],
 nasiikan:['Nasi ikan',bowl(white)+grains(white)+g('translate(14 8) scale(.73)',fish)],
 salad:['Rujak',bowl('#eb9e45')+g('translate(15 2) scale(.68)',melon)+garnish],
 rod:['Pancing',rod],shell:['Kerang',shellArt],beads:['Gelang kerang',beads],
 hat:['Caping',hat],crown:['Mahkota',crown],peci:['Peci',peci],cat:['Oyen',cat],
 seat:['Bangku',seat],pot:['Bunga',flowerpot],lamp:['Lampu',lamp],pillow:['Bantal',cloud],
 table:['Meja',r(12,51,9,41,4,cocoa)+r(79,51,9,41,4,cocoa)+r(3,29,94,33,8,'#e19147')+r(3,24,94,23,8,'#ffce88')+p('M13 36H50M61 36H72','none','#df9949',3)]
});
recipes.push(['rice','fish','nasiikan'],['melon','sugar','salad']);
const furnishings=['seat','table','pillow','lamp','pot'];
const hats=['hat','crown','peci'];
const readyFood=['loaf','rice','banana','tea','cake','coconut','melon','ice',...recipes.map(pair=>pair[2])];
const racks={
 fridge:pantry,closet:clothes.map((_,i)=>'dress'+i),shelf:[...playthings,'peci','crown'],
 fruit:['melon','banana','coconut','sugar'],cloth:['hat','peci','dress1','dress5'],snacks:['cake','ice','tea','rice']
};
const rackRoom={fridge:1,closet:2,shelf:0,fruit:3,cloth:3,snacks:3};
const coin=svg(c(50,50,43,gold)+c(50,50,33,'#f6a02a','#fff38a')+flower(50,50,2,white));

// Furniture uses the same 100-unit drawing grid as the small props.
const foot=x=>r(x,85,8,12,3,cocoa,ink,2);
const tuft=(x,y)=>dot(x,y,1.8,'#267774');
Object.assign(toys,{
 couch:['Sofa',foot(9)+foot(83)+r(7,42,86,45,12,'#4db9af',ink,2)+r(11,45,38,28,8,'#80ddc7',ink,2)+r(51,45,38,28,8,'#80ddc7',ink,2)+
 many(6,i=>tuft(20+10*(i%3)+40*Math.floor(i/3),56))+r(6,68,88,22,6,'#279e97',ink,2)+r(8,68,84,12,6,'#a6e5c2',ink,2)+
 r(1,61,13,27,6,mint,ink,2)+r(86,61,13,27,6,mint,ink,2)+g('translate(19 50) rotate(-9)',r(0,0,18,18,4,gold,ink,1.5)+flower(9,9,.56,white))],
 cot:['Tempat tidur',foot(6)+foot(86)+r(3,42,8,50,3,'#da905b',ink,2)+c(7,41,5,gold,ink,2)+r(5,70,89,22,3,cocoa,ink,2)+r(4,63,91,20,5,white,ink,2)+
 r(10,54,26,10,4,'#ffc9bc',ink,2)+p('M33 61H93Q98 62 98 70V85H29V66Q29 62 33 61Z','#fd7976',ink,2)+many(5,i=>flower(37+i*13,73,.51,'#fff2c4'))],
 mat:['Karpet',e(50,73,48,22,'#c65d41',ink,1.3)+e(50,72,44,19,'#ffdf91','#ffeec8',1)+e(50,72,39,16,'#ffc473','#c86346',.9)+
  many(14,i=>flower(50+34*Math.cos(i*Math.PI/7),72+12*Math.sin(i*Math.PI/7),.24,white))+e(50,72,22,8,'#f69157',white,1)+flower(50,72,.57,white)],
 cubby:['Rak kayu',foot(12)+foot(80)+r(6,13,88,78,4,'#d58b51',ink,2.7)+r(12,20,76,64,2,'#965239',ink,2)+
  many(2,i=>r(12,25+i*33,76,26,1,'#ffc379','none'))+r(3,9,94,10,4,'#f5af65',ink,2.5)+r(8,49,84,8,2,'#f8b76b',ink,2)],
 view:['Lukisan',r(3,13,94,76,5,'#c17640',ink,3)+r(10,20,80,62,1,white,ink,2)+r(14,24,72,54,1,blue,'none')+
 dot(68,38,9,gold)+p('M14 60L36 35L65 65L76 55L86 66V78H14Z','#439e85','none')+p('M14 66Q45 54 86 74V78H14Z','#adcf5b','none')]
});
furnishings.push('couch','cot','mat','cubby','view');
const furnitureWidth={couch:27,cot:31,mat:36,cubby:19,view:14};
const palette=[0,70,150,238,300];
