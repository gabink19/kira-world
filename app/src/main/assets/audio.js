'use strict';
// Short original melodies. Schedule one beat at a time so Android can pause instantly.
const stations=[
 ['Senandung',440,330,[0,4,7,9,7,4,2,0,4,7,12,9,7,2,4,null]],
 ['Riang Pagi',392,225,[0,7,4,9,12,7,9,4,2,5,9,12,11,7,4,2]],
 ['Bunyi Bambu',330,275,[7,3,0,10,7,5,3,5,0,3,7,12,10,5,7,null]],
 ['Ombak Senja',294,440,[0,7,12,16,14,9,7,null,5,9,12,14,9,7,4,null]],
 ['Bintang Tidur',262,505,[12,7,4,2,0,4,7,null,9,7,2,4,0,null,7,null]],
 ['Pentas Kecil',349,200,[0,2,3,7,10,12,10,7,3,5,7,5,3,2,0,null]]
];
const effects={lift:[420,680],drop:[392,262],page:[494,740],cook:[330,392,494,660],eat:[550,330,880],wash:[600,850,1160],coin:[880,1320],pop:[660],wrong:[294,220],win:[523,659,784,1047]};
let beatTimer,beatIndex=0,playing=-1,paused=false;
function audioReady(){
 if(paused||document.hidden||!window.AudioContext)return false;
 try{
  player=player||new AudioContext();
  if(player.state==='suspended')player.resume().catch(()=>{});
  return true;
 }catch{return false}
}
function note(freq,t,duration,volume,wave='sine'){
 const osc=player.createOscillator(),level=player.createGain();
 osc.frequency.value=freq;osc.type=wave;osc.connect(level);level.connect(player.destination);
 level.gain.setValueAtTime(.0001,t);level.gain.linearRampToValueAtTime(volume,t+.014);
 level.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.start(t);osc.stop(t+duration+.01);
}
function tone(notes=[523,659],step=.14){
 if(!state.sound||!audioReady())return;
 notes.forEach((freq,i)=>note(freq,player.currentTime+i*step,.33,.086));
}
function sound(name){tone(effects[name]||effects.pop,.078)}
function score(){
 const station=state.radio??(state.night?4:[0,1,4,2,3,0,2,5,4,1,1,2,2,1,5,0,0,3,3][state.room]??0);
 const track=paused||document.hidden||state.music===false?-1:station;
 if(track===playing)return;
 clearTimeout(beatTimer);playing=track;beatIndex=0;
 if(track<0||!audioReady()){playing=-1;return}
 const [,root,delay,line]=stations[track];
 function beat(){
  const step=beatIndex++%line.length,t=player.currentTime;
  const pitch=line[step];
  if(pitch!==null)note(root*2**(pitch/12),t,.56,.028,track===2?'triangle':'sine');
  if(step%4===0)note(root*(step===8?.375:.5),t,.88,.022,'triangle');
  if(step%8===6)note(root*.75,t,.35,.013);
  beatTimer=setTimeout(beat,delay);
 }
 beat();
}
function audioPause(value){
 paused=value;score();
 if(player&&paused)player.suspend().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>audioPause(document.hidden));
document.addEventListener('pointerdown',()=>{if(state.sound||state.music!==false){audioReady();score()}},true);
icons.radio=r(6,26,88,64,12,'#fb986d')+p('M19 25L73 4')+c(32,58,18,'#6acac1')+c(32,58,8,white)+r(59,42,25,8,3,gold)+c(71,69,9,white);
function radioMenu(){
 show('Radio Kira',grid(stations.map(([name],i)=>tile('station:'+i,name,icon(i%2?'sun':'radio'),state.radio===i&&state.music!==false)).join(''),'radioGrid')+
 pill('auto','Ikuti lokasi', 'map')+pill('musicToggle',state.music===false?'Musik nyala':'Musik mati')+pill('sfx',state.sound?'Efek mati':'Efek nyala'));
}
const channels=['Mati','Pentas wayang','Dunia laut','Dapur Kira','Langit malam','Oyen bermain'];
function broadcast(){
 const ch=+state.tv;
 if(!ch)return '';
 const frames=[[],[9,10,11].map(i=>face(state.actors[i])),['fish','shell','fish'].map(picture),
 ['rice','egg','friedrice'].map(picture),['moon','sun','moon'].map(icon),['cat','ball','cat'].map(picture)];
 return '<div id="screen" class="ch'+ch+'">'+frames[ch].map((img,i)=>'<span style="animation-delay:-'+(i*1.6)+'s">'+img+'</span>').join('')+'</div>';
}
function changeChannel(){
 state.tv=(+state.tv+1)%channels.length;
 say('TV · '+channels[state.tv]);tone([[330],[523,659,784],[392,588,784],[440,554,659],[392,330,262],[784,659,880]][state.tv]);
 render();
 speak(state.actors.find(a=>here(a)&&a.pose!=='sleep'),['Mau petik gitar sekarang?','Hore, pentas wayang!','Wah, ikannya berenang!','Ayo masak di dapur juga!','Bintangnya cantik, ya!','Lihat, Oyen main bola!'][state.tv]);
}
