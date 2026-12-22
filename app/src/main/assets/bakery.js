'use strict';
const bakerySpots=[
 ['basket','Ambil pisang',12,37,16,18],['eggs','Ambil telur',29,39,12,16],
 ['oven','Oven roti pisang',50,29,19,26],['register','Pesanan roti',73,36,14,19]
];
function bakeryPick(id){
 if(id==='basket')return 'data-pick="supply:banana" ';
 if(id==='eggs')return 'data-pick="supply:egg" ';
 if(id==='oven'&&state.oven)return 'data-pick="baked:'+state.oven+'" ';
 return '';
}
function ovenView(){
 if(!state.oven)return '';
 return '<div class="ovenWindow '+(state.oven==='loaf'?'golden':'')+'">'+picture(state.oven)+'</div>';
}
function bake(src){
 if(state.oven==='loaf')return say('Ketuk oven untuk mengambil roti dulu.');
 if(state.oven===src.k)return say(state.oven==='egg'?'Tinggal pisang!':'Tinggal telur!');
 take(src);
 state.oven=state.oven?'loaf':src.k;
 if(state.oven==='loaf'){
  sound('cook');burst(58,35,'sun');say('Harum sekali! Ketuk oven untuk mengambil roti.');
 }else say(src.k==='egg'?'Tambahkan pisang, yuk!':'Tambahkan telur, yuk!');
}
function openOven(){
 if(!state.oven)return say('Seret satu pisang dan satu telur ke oven.');
 if(!create(state.oven))return;
 state.oven=null;render();tone();
}
function bakeryOrder(){
 const guests=state.actors.filter(a=>here(a)&&a.pose!=='sleep');
 if(!guests.length){
  tray='people';drawTray();say('Panggil teman untuk memesan roti, yuk!');return;
 }
 const guest=guests.find(a=>a.id===state.customer)||guests[(state.served||0)%guests.length];
 state.customer=guest.id;
 tray='';rack='';drawTray();drawRack();save();
 camera.center(guest.x);
 const node=actorNode(guest);
 node.classList.add('ordering');
 setTimeout(()=>node.classList.remove('ordering'),1450);
 speak(guest,'Aku pesan satu roti pisang, ya!');
}
function serveOrder(guest,k){
 if(state.room!==11||k!=='loaf'||state.customer!==guest.id)return false;
 delete state.customer;state.served=(state.served||0)+1;state.coins+=5;
 save();el('coins').innerHTML=coin+state.coins;
 burst(guest.x,guest.y-30,'sun');sound('coin');
 speak(guest,'Rotinya enak! Ini 5 koin. Terima kasih!');
 return true;
}
