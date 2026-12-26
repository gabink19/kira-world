'use strict';
const chatLines=[
 ['Yuk, nyalakan TV! Ketuk layarnya, ya.','Mau main musik? Coba petik gitar itu!','Ada mainan di lemari bawah TV, lho!'],
 ['Buka kulkas, yuk! Kita masak apa hari ini?','Coba taruh nasi dan telur di wajan.','Ada tiga laci di dapur. Intip yang tengah, yuk!'],
 ['Mau pilih baju? Buka lemari di kanan, yuk!','Seret aku ke kasur kalau sudah mengantuk.','Ada apa di laci meja rias, ya?'],
 ['Pisangnya harum sekali. Yuk, lihat kios buah!','Punya ikan? Coba bawa ke kasir.'],
 ['Tarik pancing ke laut. Kita tunggu ikannya, ya!','Coba satukan dua kerang. Bisa jadi gelang, lho!'],
 ['Bantu aku tata studio, yuk! Ketuk ikon rumah kecil.','Coba ketuk sofa buatanmu. Warnanya bisa berubah!'],
 ['Mau dengar bunyi kendang? Ketuk, yuk!','Coba nyalakan lentera itu!'],
 ['Ketuk gunungan, yuk! Pertunjukan mau mulai.','Kita main kendang bersama, yuk!'],
 ['Lihat, ada kunang-kunang! Coba ketuk di tengah.','Mau lihat kebun? Geser ke kiri, ya!'],
 ['Wah, pisangnya sudah matang! Yuk, petik!','Coba ketuk penyiram hijau itu!'],
 ['Temani aku main busa di bak, yuk!','Ada bebek di lemari. Coba apungkan!','Mau lihat hujan kecil? Nyalakan pancuran!'],
 ['Yuk, seret pisang dan telur ke oven!','Ketuk kasir untuk menerima pesanan roti.'],
 ['Mau teh dan klepon? Seret dari meja, yuk!'],
 ['Bunganya cantik! Boleh bawa pot ke teras.'],
 ['Yuk, main gong dan kendang bergantian!'],
 ['Pakai mahkota, lalu ketuk kamera di lantai!'],
 ['Ambil lukisan, lalu ketuk palet untuk ganti warna!'],
 ['Bawa pancing ke pantai di sebelah kanan, yuk!'],
 ['Mau es atau kelapa segar?']
];
let chatTimer,chatRoom=-1,chatTurn=0;
const lineIndex=chatLines.map(()=>0);
function hush(){
 clearTimeout(chatTimer);el('speech')?.remove();
}
function speak(a,text,reply){
 hush();
 if(!a||!here(a)||a.pose==='sleep'||!shade.hidden||drag?.moved)return;
 const [sx,sy]=camera.screen(a.x,a.y-31);
 if(sx<0||sx>stage.clientWidth)return;
 const box=document.createElement('div');
 box.id='speech';box.setAttribute('role','status');
 const name=document.createElement('strong');
 name.textContent=a.name;
 box.append(name,document.createTextNode(text));
 world.append(box);
 const w=box.offsetWidth;
 const x=clamp(sx,w/2+8,stage.clientWidth-w/2-8);
 box.style.left=(x+camera.x)+'px';
 box.style.top=(camera.y+Math.max(sy-8,stage.clientHeight*.14+box.offsetHeight))+'px';
 box.style.setProperty('--tip',clamp(w/2+sx-x,16,w-16)+'px');
 chatTimer=setTimeout(()=>{box.remove();if(reply)reply()},reply?2550:4200);
}
function tip(a){
 const n=state.room,lines=chatLines[n];
 if(n===0&&state.tv&&lineIndex[n]===0)lineIndex[n]++;
 speak(a,lines[lineIndex[n]++%lines.length]);
}
function greetRoom(){
 if(stage.classList.contains('starting')||!shade.hidden){chatRoom=-1;hush();return}
 if(chatRoom===state.room)return;
 chatRoom=state.room;hush();
 chatTimer=setTimeout(()=>{
  if(tray||rack||drag||!shade.hidden)return;
  const friends=state.actors.filter(a=>here(a)&&a.pose!=='sleep'&&camera.screen(a.x,a.y)[0]>0&&camera.screen(a.x,a.y)[0]<stage.clientWidth);
  if(!friends.length)return;
  const a=friends[0],b=friends[1]||a;
  const hello=['Halo! Aku '+a.name+'. Mau main bareng?','Asyik, kamu datang!','Hai! Senang bertemu kamu!'];
  speak(a,hello[chatTurn++%hello.length],()=>tip(b));
 },550);
}
function chatPair(a,b){
 if([a.id,b.id].includes(kikiId)&&[a.id,b.id].includes(raraId)){
  speak(atActor(kikiId),'Kak Rara, lihat! Kiki bisa jalan!',()=>speak(atActor(raraId),'Pintar, Dik! Ayo jalan sama Kakak!'));
  return;
 }
 speak(a,'Hai, '+b.name+'! Mau main bareng?',()=>speak(b,'Mau dong, '+a.name+'!',()=>tip(a)));
}
