
'use strict';
// Side profiles share a 180 × 100 grid with a contact line at y=94.
const circuitRoom=27, siteRoom=28;
const racers=[
 ['Cabai','#ff504b'],['Ombak','#289deb'],['Lebah','#ffbf24'],['Pandan','#47d392'],
 ['Anggur','#ad81f7'],['Oranye','#ff872c'],['Permen','#ff83bf'],['Laguna','#22c7d1'],
 ['Langit','#66b5ff'],['Mawar','#ff566e'],['Kiwi','#95d436'],['Senja','#8463ec']
];
const machines=['Ekskavator','Loader','Truk jungkit','Derek','Buldozer','Molen','Pemadat','Forklift'];
const enamel='#35465f',glassBlue='#b4f5ff';
function tyre(x,size=17,y=94-size){
 return c(x,y,size,enamel)+c(x,y,size*.56,'#e4eef5',ink,3)+dot(x,y,size*.25,ink);
}
function racerArt(i){
 const color=racers[i][1],model=i%4,trim=i<4?white:i<8?enamel:gold;
 const body=[
  'M10 61V44H47L65 23H106L135 46L161 50Q176 53 174 78H7Z',
  'M9 75V54L45 49L58 34H83Q109 29 118 51L166 65L176 79H9Z',
  'M8 78V34L26 18H104L128 43H154Q171 43 171 78Z',
  'M8 78V39H64L67 17H111L129 44H158Q171 44 171 78Z'
 ][model];
 return (model<2?p('M24 58L17 25','none',ink,7)+r(3,18,39,11,4,color):'')+
 p(body,color)+p(['M60 44L70 28H102L123 44Z','M72 49Q87 27 109 49Z','M21 39L32 24H101L116 39Z','M74 39V23H107L118 39Z'][model],glassBlue,ink,3)+
 (model===2?p('M59 23V41')+r(55,10,41,8,3,enamel):'')+
 p('M14 66H132L110 51H19',trim,'none')+r(149,52+(model===1?12:0),17,9,4,'#fffab4',ink,2)+
 r(5,71,170,9,4,enamel)+tyre(39,model>1?20:17)+tyre(137,model>1?20:17)+
 c(87,63,16,white,ink,3)+`<text x="87" y="70" font-size="20" font-weight="900" text-anchor="middle" fill="${ink}" stroke="none">${i+1}</text>`;
}
function machineArt(i,loaded=false){
 const color=[gold,'#ff973b',gold,'#fb6362',gold,mint,'#ffac44','#f48a4d'][i];
 const cab=p('M0 53V8Q0 0 8 0H32L45 29V53Z',color)+p('M8 28V7H27L37 28Z',glassBlue,ink,3)+r(10,35,12,4,2,ink,'none')+r(6,-6,13,6,3,'#ff7048',ink,2);
 const tool=art=>'<g class="toolPart">'+art+'</g>';
 const base=r(9,57,116,23,7,color)+g('translate(63 9)',cab)+r(13,39,49,25,5,color)+p('M23 46V55M32 46V55M41 46V55');
 const tracks=r(7,66,119,27,13,enamel)+many(5,j=>tyre(22+j*22,9,79));
 const load=loaded?c(148,61,12,'#b97843')+c(163,67,10,'#dda269'):'';
 switch(i){
 case 0:return base+tracks+tool(g(loaded?'rotate(-15 87 56)':'',
  p('M85 54L117 8L132 10L166 62L154 69L122 27L98 62Z',gold)+c(125,18,5,white)+load+p('M170 58Q185 93 132 88L151 60Z',color)));
 case 1:case 4:return base+(i===4?tracks:tyre(34,21)+tyre(102,21))+
  tool(g(loaded?'rotate(-22 100 60)':'',p('M98 52L148 76','none',ink,15)+p('M98 52L148 76','none',color,8)+load+
  p(i===1?'M131 53Q119 96 175 90Z':'M141 46Q125 93 173 91Q149 79 155 45Z',color)));
 case 2:case 5:return r(10,58,151,22,5,enamel)+g('translate(111 17)',cab)+tyre(28)+tyre(64)+tyre(135)+
  tool(i===2?(loaded?many(4,j=>c(23+j*22,32,14,'#b47948')):'')+p('M5 30H92L99 18H116V29H107V60H23Z',color)+p('M32 39V51M53 39V51M74 39V51'):
   g('rotate(14 56 35)',p('M7 17L36 8H74L104 28V42L74 61H36L7 53Z',white)+p('M29 12V57M55 11V57M80 15V53','none',color,10)));
 case 3:return base+tyre(31)+tyre(98)+p('M23 46L146 6H161V17L29 60Z',gold)+tool(p('M153 17V44q12 14 -7 14')+
  (loaded?r(129,58,45,20,3,'#c49474'):''));
 case 6:return base+tyre(34,21)+c(133,67,26,'#90a9bd')+c(133,67,15,'#d7e8ee')+p('M89 57L131 67','none',ink,9);
 case 7:return base+tyre(31)+tyre(100)+r(120,8,10,78,3,enamel)+tool(g(loaded?'translate(0 -18)':'',r(125,78,52,8,3,enamel)+(loaded?r(133,41,41,36,3,'#dda269')+p('M154 44V75'):'')));
 }
}
function installVehicles(){
 for(const n of [circuitRoom,siteRoom]){
  const site=n===siteRoom,keys=[];
  rooms.push(site?'Proyek Kira':'Sirkuit Kira');routes.push([n]);backgrounds.push('mesin');spots.push([]);
  for(let i=0;i<8;i++){
   const key=(site?'machine':'racer')+i;
   keys.push(key);
   toys[key]=[site?machines[i]:racers[i][0],g('translate(2 23) scale(.53)',site?machineArt(i):racerArt(i))];
  }
  themes.push([rooms[n],keys.join(' '),site?'Alat berat':'Balapan','motors']);
  outings.push([site?'Alat berat':'Balapan',keys[0]]);
  chatLines.push(site?['Pilih alat berat, yuk!','Ikuti bintang untuk bekerja.']:['Mobil mana yang kamu suka?','Ambil bintang di lintasan!']);
  lineIndex.push(0);
 }
}
function vehicleMap(){
 const dest=el('destinations');
 dest.hidden=false;
 dest.innerHTML='<section class="motorMap"><h2>Dunia kendaraan</h2>'+[circuitRoom,siteRoom].map((n,i)=>
  tile('room:'+n,rooms[n],`<span class="motorThumb" style="background-position:${i*100}% 0"></span>`,n===state.room)).join('')+mapBack()+'</section>';
}
function parking(n){
 const site=n===siteRoom;
 return (site?[0,2,1]:[state.car||0,((state.car||0)+5)%12,((state.car||0)+10)%12]).map((i,j)=>
  `<button class="parked" style="left:${7+30*j}%;top:${j===1?50:41}%" data-cmd="motor:${site?'job'+i:'garage'+i}" aria-label="${site?machines[i]:racers[i][0]}">${svg(e(90,91,85,7,'#49333944','none')+(site?machineArt(i):racerArt(i)),'0 0 180 102')}</button>`).join('');
}

const motorShortcut=()=>dotButton('toMotors','vehicles','Sirkuit dan proyek','car');
const motorButton=(action,text,style='')=>`<button class="drive ${style}" data-cmd="motor:${action}">${text}</button>`;
let race=null,job=null;
function stopMotors(){
 if(race)cancelAnimationFrame(race.frame);
 race=job=null;
}
function motorPanel(title,html){
 panel.className='vehiclePanel';
 show(title,html);
}
function openMotors(){
 const pick=state.car||0;
 clearUI();drawTray();drawRack();hush();
 const site=state.room===siteRoom;
 const cards=(site?machines:racers).map((name,i)=>{
  const selected=site?state.built?.[i]:pick===i;
  return tile('motor:'+(site?'job':'pick')+i,(site?name:name[0])+(selected?' ✓':''),svg(site?machineArt(i):racerArt(i),'0 0 180 100'),selected);
 }).join('');
 motorPanel(site?'Pilih alat berat':'Garasi Sirkuit Kira',`<div class="fleet ${site?'heavy':''}">${cards}</div>`+
  (site?'<div>Ketuk kendaraan untuk mulai bermain</div>':motorButton('go','Balapan dengan '+racers[pick][0]+' ▶','green')));
}
function motorAction(v){
 if(v.startsWith('job'))return startJob(+v.slice(3));
 if(v.startsWith('garage')||v.startsWith('pick')){
  state.car=Number(v.match(/\d+/)[0]);save();sound('pop');
  scene.innerHTML=sceneContent(state.room);
  return openMotors();
 }
 if(v==='menu')return openMotors();
 if(v==='go')return startRace();
 if(job)return work(v);
 if(!race)return;
 if(v==='pause'){
  race.paused=!race.paused;race.last=null;
  el('racePause').textContent=race.paused?'Lanjut ▶':'Jeda Ⅱ';
  el('raceTrack').classList.toggle('paused',race.paused);
 }else if(!race.paused&&v.startsWith('lane')){
  race.lane=+v.slice(4);
  el('myCar').style.top=laneY(race.lane)+'%';
 }
}
const laneY=lane=>lane*30+20;
const raceLength=800;
function startRace(){
 stopMotors();
 const index=state.car||0;
 const q=race={lane:1,seconds:0,meters:0,boost:0,stars:0,posts:[],opponents:[34,36],last:null};
 const car=(i,id,lane)=>`<div id="${id}" class="runner" style="top:${laneY(lane)}%">${svg(racerArt(i),'0 0 180 100')}</div>`;
 const bonus=p('M50 6L63 34L95 39L71 62L78 94L50 78L22 94L29 62L5 39L37 34Z',gold,'#fff9d5',6);
 const cone=p('M13 83L42 9H58L87 83Z','#fc6f37')+p('M35 40H65M25 65H75','none',white,12)+r(5,80,90,12,5,gold);
 for(let at=65;at<raceLength;at+=65){
  const lane=Math.floor(Math.random()*3);
  q.posts.push({at,lane,bonus:true},{at,lane:(lane+1+Math.floor(Math.random()*2))%3,bonus:false});
 }
 motorPanel('Balapan · '+racers[index][0],`<div class="raceHUD"><span id="raceRank"></span><progress max="${raceLength}" value="0"></progress><span id="raceStars">★ 0</span></div>
 <div id="raceTrack">
  <div class="laneMarks"></div><div id="finish"></div>
  ${q.posts.map(t=>`<div class="racePost" style="top:${laneY(t.lane)}%">${svg(t.bonus?bonus:cone)}</div>`).join('')}
  ${car((index+5)%12,'rival0',0)+car((index+7)%12,'rival1',2)+car(index,'myCar',1)}
  ${many(3,i=>`<button class="toLane" data-cmd="motor:lane${i}" aria-label="Jalur ${i+1}" style="top:${i*33.33}%"></button>`)}
 </div><div class="driveBar">${motorButton('menu','Garasi')}Ketuk jalur untuk ambil ★
 <button id="racePause" class="drive" data-cmd="motor:pause">Jeda Ⅱ</button></div>`);
 panel.querySelectorAll('.racePost').forEach((node,i)=>q.posts[i].node=node);
 tickRace(q,0);
 function animate(now){
  if(q!==race)return;
  if(!document.hidden&&!q.paused)tickRace(q,q.last?Math.min(.12,(now-q.last)/1000):0);
  q.last=now;
  if(q===race)q.frame=requestAnimationFrame(animate);
 }
 q.frame=requestAnimationFrame(animate);
}
function tickRace(q,dt){
 q.seconds+=dt;
 q.meters+=dt*(32+q.boost);
 q.boost*=Math.exp(-dt);
 const position=distance=>(23+(distance-q.meters)*.61)+'%';
 for(const t of q.posts){
  if(t.done)continue;
  if(t.at<=q.meters){
   t.done=true;t.node.hidden=true;
   if(t.lane===q.lane){
    if(t.bonus)q.stars++;
    q.boost=t.bonus?24:-10;
    sound(t.bonus?'coin':'drop');
    el('raceStars').textContent='★ '+q.stars;
   }
  }else if(t.at-q.meters<145)t.node.style.left=position(t.at);
 }
 const rank=1+q.opponents.filter((speed,i)=>{
  const lead=speed*q.seconds;
  el('rival'+i).style.left=position(lead);
  return lead>q.meters;
 }).length;
 el('raceRank').textContent='Posisi '+rank+'/3';
 panel.querySelector('progress').value=q.meters;
 el('finish').style.left=position(raceLength);
 el('raceTrack').style.setProperty('--roll',(-(q.meters*.61%8))+'%');
 el('myCar').className='runner '+(q.boost>5?'turbo':q.boost<-2?'slowed':'');
 if(q.meters<raceLength)return;
 stopMotors();
 state.bestStars=Math.max(state.bestStars||0,q.stars);save();sound('coin');
 motorPanel('Hore, sampai finis!',`<div class="winner">${svg(racerArt(state.car||0),'0 0 180 100')}</div>
 <h2>Posisi ${rank} · ★ ${q.stars} · Rekor ★ ${state.bestStars}</h2>`+
 motorButton('menu','Garasi')+motorButton('go','Balapan lagi ▶','green'));
}


// Each target is a work position, the tool to use, and how many strokes it needs.
const siteTasks=[
 [[1,'Gali tanah',2],[3,'Isi bak',1],[0,'Gali tanah',2],[3,'Isi bak',1]],
 [[0,'Sekop pasir',1],[2,'Tuang pasir',1],[1,'Sekop pasir',1],[3,'Tuang pasir',1]],
 [[0,'Muat batu',3],[4,'Angkat bak',1],[2,'Muat batu',2],[4,'Tuang batu',1]],
 [[0,'Kait balok',1],[4,'Pasang balok',2],[1,'Kait balok',1],[4,'Pasang balok',2]],
 [[0,'Dorong',1],[1,'Dorong',1],[2,'Dorong',1],[3,'Ratakan',2]],
 [[0,'Isi semen',1],[0,'Aduk',3],[2,'Cor lantai',1],[4,'Cor lantai',1]],
 [[0,'Padatkan',1],[1,'Padatkan',1],[2,'Padatkan',1],[3,'Padatkan',1],[4,'Padatkan',1]],
 [[1,'Angkat peti',1],[4,'Susun peti',1],[0,'Angkat peti',1],[4,'Susun peti',1]]
];
function startJob(i){
 clearUI();drawTray();drawRack();hush();
 job={i,x:2,step:0,strokes:0,tasks:siteTasks[i]};
 motorPanel(machines[i],`<div id="workSite"><div id="materials"></div><div id="rig"></div><div id="aim">★</div></div>
 <div id="workHint"></div><div class="driveBar">${motorButton('menu','Ganti alat')+motorButton('left','◀')+motorButton('tool','')+motorButton('right','▶')}</div>`);
 drawWork();
}
function materials(i,step){
 const piles=(x,up=0)=>g(`translate(${x} ${92-up})`,many(6,k=>c(k<4?k*8:9+(k-4)*9,k<4?0:-8,6,i===1?gold:'#b57b4b',ink,1)));
 const block=(x,y)=>r(x,y,36,11,2,'#9aabba',ink,1.5);
 const crate=(x,y)=>r(x,y,22,22,2,'#efac65',ink,1.5)+p(`M${x+3} ${y+3}l16 16m-16 0l16 -16`,'none',ink,1);
 const loads=Math.floor(step/2),left=step===0,right=step<3;
 switch(i){
 case 0:return g('translate(317 51) scale(.46)',machineArt(2,loads>0))+(left?piles(120):'')+(right?piles(42):'')+many(loads,k=>e(134-k*78,97,22,5,'#995938',ink,1));
 case 1:return (left?piles(40):'')+(right?piles(118):'')+many(loads,k=>piles(196+k*78));
 case 2:return (left?piles(40):'')+(right?piles(196):'')+many(loads,k=>piles(345,k*11));
 case 3:return (left?block(34,84):'')+(right?block(112,84):'')+many(loads,k=>block(344,84-k*11));
 case 4:return many(step,k=>r(16+k*78,90,79,8,2,'#c9904d','none'))+(step<4?piles(75+step*78):'');
 case 5:return g('translate(30 48) scale(.5)',machineArt(5))+many(Math.max(0,step-2),k=>r(136+k*129,84,127,16,3,'#a5b7bd',ink,1));
 case 6:return many(5,k=>k<step?r(7+k*78,85,78,12,0,enamel,'none')+r(21+k*78,90,48,2,0,white,'none'):piles(33+k*78));
 case 7:return (left?crate(121,75):'')+(right?crate(43,75):'')+many(loads,k=>crate(352,75-k*22));
 }
}
function drawWork(){
 const {i,x,step,strokes,tasks}=job;
 const done=step===tasks.length,[goal,action,count]=tasks[step]||[];
 const loaded=step%2===1&&![4,5,6].includes(i);
 el('materials').innerHTML=svg(materials(i,step),'0 0 400 106');
 const rig=el('rig');
 rig.style.left=(11+x*19.5)+'%';
 rig.innerHTML=svg(machineArt(i,loaded),'0 0 180 100');
 if(done){
  state.built??={};state.built[i]=true;save();sound('coin');job=null;
  el('aim').hidden=true;
  el('workHint').textContent='Hebat! Tugas selesai ★';
  panel.querySelector('.driveBar').innerHTML=motorButton('menu','Ganti alat')+motorButton('job'+i,'Main lagi','green');
  return;
 }
 el('aim').style.left=(11+goal*19.5)+'%';
 el('workHint').textContent=`${step+1}/${tasks.length} · `+(x===goal?'Ketuk '+action+(count>1?` (${strokes}/${count})`:''):'Arahkan ke ★');
 for(const [cmd,lit] of [['left',goal<x],['tool',goal===x],['right',goal>x]]){
  const b=panel.querySelector(`[data-cmd="motor:${cmd}"]`);
  b.classList.toggle('green',lit);
  if(cmd==='tool')b.textContent=action;
  else b.setAttribute('aria-label',cmd==='left'?'Kiri':'Kanan');
 }
}
function work(v){
 const [goal,,count]=job.tasks[job.step];
 if(v==='left'||v==='right'){
  job.x=clamp(job.x+(v==='left'?-1:1),0,4);
  sound('pop');
 }else if(v==='tool'){
  if(job.x!==goal){
   el('aim').animate([{scale:'1.5'},{scale:'1'}],{duration:400});return;
  }
  sound('lift');
  if(++job.strokes>=count){job.step++;job.strokes=0}
  const i=job.i;
  drawWork();
  const rig=el('rig'),part=rig.querySelector('.toolPart')||rig;
  const pivot=['50% 55%','55% 55%','8% 60%','85% 17%','55% 55%','30% 35%','center','75% 68%'];
  const motion=['rotate(-18deg)','rotate(-16deg)','rotate(-24deg)','translateY(13%)','translateX(6%)','rotate(18deg)','translateX(-8%)','translateY(-14%)'];
  part.style.transformOrigin=pivot[i];
  part.animate([{transform:'none'},{transform:motion[i]},{transform:'none'}],{duration:420});
  return;
 }
 drawWork();
}
