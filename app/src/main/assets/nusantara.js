'use strict';
// IDs follow the six original friends. Keep this order for saved worlds.
const groups=['Sahabat','Jagoan','Wayang','Hantu ramah','Cerita rakyat'];
const kikiId=18,raraId=19;
const actorScale=a=>a.id===kikiId ? .77 :1;
function addSiblings(){
 const child={room:2,y:90,color:1,mood:0,pose:'stand',left:null,right:null,hat:null};
 state.actors.push(
  {...child,id:kikiId,name:'Kiki',age:2,x:33,hair:4,skin:5,dress:2},
  {...child,id:raraId,name:'Rara',age:7,x:65,hair:5,skin:1,dress:0}
 );
}
const guests=[
 // name, room, hair, colour, skin, outfit, accent, emblem
 ['Surya Kilat',6,1,0,1,2,'#e84d39','bolt'],
 ['Bayu Laut',6,3,1,4,7,'#16859e','wave'],
 ['Rimba',6,0,2,2,6,'#268855','leaf'],
 ['Gatotkaca',7,1,1,2,5,'#293857','star'],
 ['Srikandi',7,2,0,3,0,'#159478','arrow'],
 ['Arjuna',7,2,1,1,1,'#7c54a9','gem'],
 ['Poci',8,3,0,3,7,'#eaf9fa','knot'],
 ['Kunti Melati',8,2,1,0,4,'#c0a2ef','jasmine'],
 ['Tuyul Ucil',8,1,3,1,6,'#76d7bd','coin'],
 ['Timun Mas',9,0,0,1,0,'#f9be38','seed'],
 ['Si Kancil',9,1,2,2,2,'#dd8144','deer'],
 ['Bawang Putih',9,2,1,3,5,'#81cddd','garlic']
];
function addGuests(){
 guests.forEach(([name,room,hair,color,skin,dress],i)=>{
  state.actors.push({id:i+6,name,room,hair,color,skin,dress,x:[29,50,71][i%3],
   y:i%3===1?82:91,mood:0,pose:'stand',left:null,right:null,hat:null});
 });
}
function costume(a){
 const spec=guests[a.id-6];
 if(!spec)return {front:'',back:'',badge:''};
 const [,,,,,,f,key]=spec;
 const mirror=body=>body+g('translate(160 0) scale(-1 1)',body);
 const emblem={
  bolt:p('M84 20L62 45H78L73 60L98 35H82Z',gold),
  wave:p('M60 46Q77 11 99 31Q81 28 83 41Q90 49 100 40Q87 63 60 46',blue),
  leaf:p('M79 56Q47 30 94 19Q108 45 79 56',mint)+p('M76 59L88 33'),
  star:p('M80 15L87 31L105 32L91 44L95 60L80 51L65 60L69 44L55 32L73 31Z',gold),
  arrow:p('M62 55L98 19M80 21L98 19L96 37M62 42L62 55H75','none',ink,6),
  gem:p('M80 14L97 36L80 57L63 36Z',mint)+p('M80 23L73 35','none',white,4),
  knot:p('M80 28Q48 -5 69 2L80 12Q114 -8 91 27Z',white)+r(65,20,30,10,5,mint),
  jasmine:flower(80,38,1.55,white),
  coin:c(80,38,17,gold)+r(75,33,10,10,2,white),
  seed:e(80,38,11,19,gold)+p('M77 42L77 34','none',white,4),
  deer:p('M72 46Q80 34 88 46L80 51Z',ink),
  garlic:p('M80 16Q80 30 96 36Q108 60 80 56Q52 60 64 36Q76 29 80 16',white)
 }[key];
 let back='',front='';
 if(a.id<=8){
  back=p('M39 121L10 203L80 178L150 203L121 121Z',f)+p('M32 153L23 185M128 153L137 185','none',gold,5);
  front=mirror(p('M80 78L7 53L28 94Q43 108 80 91Z',f)+e(49,85,16,13,'#ffdeb3',ink,2))+emblem;
 }else if(a.id<=11){
  front=mirror(p('M36 61Q3 59 6 20Q28 42 46 29L80 15V48Z',gold)+
   p('M31 55L13 39L25 73L37 86L40 58',f)+c(26,82,7,gold)+c(26,99,5,f))+
   p('M36 38L58 26L80 4L102 26L124 38L80 65Z',gold)+emblem;
 }else if(key==='knot'){
  front=e(80,74,66,58,'none',white,12)+p('M21 67Q28 8 80 20Q132 8 139 67Q80 37 21 67',white)+emblem;
  back=r(20,91,120,120,56,white);
 }else if(key==='jasmine'){
  back=r(9,22,142,176,48,'#30223e');
  front=mirror(g('translate(-47 8)',emblem))+p('M24 60Q80 30 136 60','none',f,5);
 }else if(key==='deer'){
  front=mirror(p('M44 38Q-4 40 6 5Q35 6 44 38',f)+p('M17 17L29 29','none',white,6)+dot(53,46,5,white))+g('translate(24 61) scale(.7)',emblem);
 }else{
  front=p('M16 60Q80 21 144 60L137 38Q80 0 23 38Z',f)+emblem+
   mirror(flower(34,49,.8,white));
 }
 return {front:a.hat?'':front,back,badge:r(46,164,68,10,4,f,ink,2)+g('translate(52 146) scale(.35)',emblem)};
}
