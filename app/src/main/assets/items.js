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
const label=k=>k.startsWith('dress')?clothes[+k.slice(5)]:toys[k][0];
const picture=k=>svg(k.startsWith('dress')?shirt(+k.slice(5)):toys[k][1]);
