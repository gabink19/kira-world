
'use strict';
// Single-color glyphs share a 48-unit grid. Open areas show the button color.
const glyphs={
 car:'M7 23L12 11H36L41 23M5 24Q5 21 10 21H38Q43 21 43 24V34H5ZM11 34V39M37 34V39M12 27H14M34 27H36',
 home:'M4 23L24 5L44 23H38V42H29V29H19V42H10V23Z',
 compass:'M24 4a20 20 0 1 0 .01 0ZM24 9a15 15 0 1 0 .01 0ZM34 14L28 28L14 34L20 20Z',
 person:'M24 5a11 11 0 1 0 .01 0ZM8 41Q8 27 24 27T40 41Q24 45 8 41Z',
 close:'M12 12L36 36M36 12L12 36',
 check:'M24 6V30M13 20L24 31L35 20M8 32V40H40V32',
 back:'M8 22L22 8M8 22L22 36M9 22H28Q41 22 41 39',
 next:'M18 9L33 24L18 39',
 prev:'M30 9L15 24L30 39',
 map:'M5 12L17 6L31 12L43 6V36L31 42L17 36L5 42ZM17 7V35M31 13V41',
 bag:'M8 20Q8 11 24 11T40 20V40H8ZM18 10Q18 1 24 1T30 10M15 25H33V34H15Z',
 play:'M24 3L31 16L46 19L35 29L38 44L24 37L10 44L13 29L2 19L17 16Z',
 help:'M14 16C14 2 35 3 35 16C35 24 24 23 24 31M24 40V40.2',
 audio:'M19 34V13L37 8V29M19 34Q19 42 12 42T6 37Q6 32 19 34M37 29Q37 37 30 37T24 32Q24 27 37 29',
 zoom:'M31 31L42 42M6 20A14 14 0 1 0 34 20A14 14 0 1 0 6 20M14 20H26',
 plus:'M31 31L42 42M6 20A14 14 0 1 0 34 20A14 14 0 1 0 6 20M14 20H26M20 14V26',
 decor:'M12 22V14Q12 9 19 9H29Q36 9 36 14V22M8 35V23Q8 18 14 23V28H34V23Q40 18 40 23V35ZM13 36V40M35 36V40',
 maker:'M10 38L31 17M20 6L42 28M19 7L11 15M29 37L37 29',
 sun:'M24 15a9 9 0 1 0 .01 0ZM24 4V7M24 41V44M4 24H7M41 24H44M10 10L12 12M36 36L38 38M10 38L12 36M36 12L38 10',
 moon:'M32 6C17 2 4 13 6 28C9 45 34 50 42 30C26 35 18 15 32 6Z',
 recipes:'M24 13Q15 7 5 10V37Q15 34 24 40Q33 34 43 37V10Q33 7 24 13V40'
};
function glyph(key){
 const solid=['home','person','play','moon','compass'].includes(key);
 return `<svg aria-hidden="true" viewBox="0 0 48 48"><path d="${glyphs[key]}" fill="${solid?'white':'none'}" fill-rule="evenodd" stroke="white" stroke-width="${solid?1.5:key==='help'?6:4.4}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function roundArt(id,k){
 const key=({time:k,zoom:k==='plus'?'plus':'zoom',people:'person'})[id]||id;
 return glyphs[key]?glyph(key):icon(k);
}
function dotButton(cls,cmd,title,key,extra=''){
 return `<button class="mapDot ${cls}" data-cmd="${cmd}" aria-label="${title}" title="${title}">${glyph(key)}${extra}</button>`;
}
function daylight(){
 const rays=many(12,j=>g('rotate('+j*30+' 50 50)',p('M50 4V11','none','#ffcb47',4)));
 const disk=state.night?c(50,50,33,'#ffefad','white',2)+dot(32,35,6,'#f2dc92')+dot(42,27,3,'#f2dc92'):
  rays+c(50,50,33,'#ffdb51','#fff3aa',3);
 return svg(disk+dot(35,50,3.7,ink)+dot(65,50,3.7,ink)+e(29,58,5,3,'#ff9972','none')+e(71,58,5,3,'#ff9972','none')+p('M44 55Q50 64 56 55','none',ink,3));
}
function setMapLight(){
 state.night=!state.night;render();
 panel.classList.toggle('evening',state.night);
 const sun=panel.querySelector('.skySwitch');
 sun.innerHTML=daylight();
 sun.setAttribute('aria-label',state.night?'Jadikan siang':'Jadikan malam');
 sound('pop');
}
function destination(name,cmd,x,y,w,h,selected){
 return `<button class="landmark${selected?' current':''}" style="${place(x,y)}width:${w}%;height:${h}%" aria-label="${name}" data-cmd="${cmd}"><span>${name}</span>${selected?'<i>'+icon('heart')+'</i>':''}</button>`;
}
function lights(coords){
 return coords.map(([x,y])=>'<i class="nightGlow" style="'+place(x,y)+'"></i>').join('');
}
function showMap(home=false){
 panel.className='island'+(home?'':' atlas')+(state.night?' evening':'');
 const first=home?dotButton('resume','visit:'+state.room,'Main lagi · '+rooms[state.room],'home'):
  '<button id="close" class="mapDot" aria-label="Tutup peta">'+glyph('close')+'</button>';
 panel.innerHTML='<img class="terrain" src="kampung.png" alt="Peta Kampung Kira">'+
  lights([[14,33],[21.8,34],[25.4,33],[46,29],[60,29],[85.6,22],[17,77],[40,62],[52,62],[47,84],[78,65],[89,63]])+
  '<header>'+first+dotButton('toWorlds','worlds','Dunia baru','compass')+
  motorShortcut()+dotButton('toPeople','friends','Cari teman','person','<b>+</b>')+'</header>'+
  '<button class="skySwitch" data-cmd="daylight" aria-label="'+(state.night?'Jadikan siang':'Jadikan malam')+'">'+daylight()+'</button>'+
  landmarks.map(([name,x,y,ids],i)=>destination(name,'area:'+i,x,y,29,35,ids.includes(state.room))).join('')+
  (home?dotButton('download','check','Periksa update','check','<span>Periksa update</span>')+'<small class="version">v'+version+'</small>':'')+
  '<div id="destinations" hidden></div>';
 shade.hidden=false;
 if(home){updateButton();offerUpdate()}
}
function mapBack(){
 return dotButton('areaBack','areas','Kembali ke peta','back');
}
function chooseArea(i){
 const [name,,,ids]=landmarks[i],dest=el('destinations');
 dest.hidden=false;
 dest.innerHTML='<section><h2>'+name+'</h2>'+ids.map(id=>tile('room:'+id,rooms[id],
  '<img src="'+backdrop(id)+'" alt="">'+(id===state.room?'<b class="mapBadge">'+icon('heart')+'</b>':''),id===state.room)).join('')+
  mapBack()+'</section>';
}
function worldList(){
 const dest=el('destinations');
 if(!dest||!dest.hidden)return;
 dest.hidden=false;
 dest.innerHTML='<div class="worldCards"><img class="terrain" src="pulau.png" alt="Dunia baru">'+
  lights([[16,38],[38,23],[61,22],[87,32],[82,35],[13,73],[37,72],[59,74],[63,65],[67,75],[92,55]])+
  realms.map((name,i)=>destination(name,'room:'+(firstRealm+i),[14,38,62,86][i%4],i<4?29:67,22.5,34,state.room===firstRealm+i)).join('')+
  mapBack()+motorShortcut()+'</div>';
}
function findFriends(){
 const dest=el('destinations');
 dest.hidden=false;
 const cast=[18,19,...state.actors.slice(0,18).map(a=>a.id)];
 dest.innerHTML='<section class="findFriends"><h2>Cari teman</h2>'+cast.map(id=>{
  const a=atActor(id);
  return tile('friendRoom:'+id,a.name,face(a),a.id===state.active);
 }).join('')+mapBack()+'</section>';
}
function followFriend(id){
 const a=atActor(id);
 command('room:'+a.room);state.active=id;clearUI();camera.center(a.x);render();burst(a.x,a.y-32);
}
function switchAtlas(dx,dy){
 if(!panel.classList.contains('island')||Math.abs(dx)<stage.clientWidth*.12||Math.abs(dx)<Math.abs(dy)*1.4)return;
 const dest=el('destinations');
 if(dx<0&&dest.hidden)worldList();
 else if(dx>0&&!dest.hidden)command('areas');
}
