'use strict';
// The frame and floor use the same coordinates on both sides of a scroll.
function interior(n){
 const style=[17,4,18].includes(n)?'coast':[11,3,12].includes(n)?'market':[6,7,14].includes(n)?'joglo':[8,9,13].includes(n)?'pohon':'kira';
 return '<div class="interior '+style+' room'+n+'"><div class="boards"></div><div class="beam"></div>'+
  '<div class="pillar"></div><div class="pillar end"></div></div>';
}
// Fronts follow the printed outlines. Each drawer has its own saved inventory.
const storage=[
 // room, id, label, x, y, width, height, action, contents
 [0,'tvBox','Lemari TV',2,57,27,11,'pair',['drum','bell','cameraToy','book']],
 [1,'fridge','Kulkas',.7,16,14.6,58,'cold'],
 [1,'sinkBox','Lemari wastafel',16,55,20.5,19,'pair',['tea','bottle','sponge','soap']],
 [1,'sideBox','Lemari bahan',36.7,55,9.6,19,'left',['egg','sugar','noodles','veggie']],
 [1,'topDrawer','Laci atas',46.6,55,11.6,6,'pull',['tea','cake','banana','rice']],
 [1,'midDrawer','Laci tengah',46.6,61,11.6,6,'pull',['melon','egg','fish','sugar']],
 [1,'lowDrawer','Laci bawah',46.6,67,11.6,7,'pull',['coconut','banana','noodles','rice']],
 [1,'stoveBox','Lemari kompor',58.5,55,20,19,'pair',['rice','egg','veggie','fish']],
 [1,'snackBox','Lemari camilan',79,55,20.4,19,'pair',['cake','ice','banana','melon']],
 [2,'closet','Lemari pakaian',77,22,21,43,'pair'],
 [2,'bedDrawer','Laci samping kasur',2,56,7.8,8,'pull',['book','doll','bell','ball']],
 [2,'vanity','Laci meja rias',57,51,16,6,'pull',['comb','crown','peci','hat']],
 [10,'basinBox','Lemari wastafel',3.8,51,19.8,18,'pair',['soap','brush','towel','comb']],
 [10,'bathbox','Lemari mandi',86,59,11,11,'pair']
];
function addStorage(){
 for(const [n,id,title,x,y,w,h,,contents] of storage){
  if(!contents)continue;
  spots[n].push([id,title,x,y,w,h]);
  racks[id]=contents;rackRoom[id]=n;
 }
}
// Animate a cropped copy of the very same background, hinged at the door jamb.
function openFront(id){
 const spec=storage.find(s=>s[1]===id);
 if(!spec)return;
 const [n,,,x,y,w,h,action]=spec;
 const box=document.createElement('div');
 box.className='opening '+action;
 box.style.cssText=place(x,y)+'width:'+w+'%;height:'+h+'%';
 const leaf=(l,t,width,height,side)=>{
  const node=document.createElement('div');
  node.className='leaf '+side;
  node.style.cssText=place(l*100,t*100)+'width:'+width*100+'%;height:'+height*100+'%;'+
   'background-image:url('+backdrop(n)+');background-size:'+10000/(width*w)+'% '+10000/(height*h)+'%;'+
   'background-position:'+100*(x+l*w)/(100-width*w)+'% '+100*(y+t*h)/(100-height*h)+'%';
  box.append(node);
 };
 if(action==='pair'){leaf(0,0,.5,1,'left');leaf(.5,0,.5,1,'right')}
 else if(action==='cold'){leaf(0,0,1,.67,'right');leaf(0,.67,1,.33,'right')}
 else leaf(0,0,1,1,action);
 scene.append(box);
}
function revealStorage(box,id,opening){
 scene.querySelector('.opening')?.remove();
 const spec=storage.find(s=>s[1]===id);
 if(!spec)return;
 openFront(id);
 const [,,,x,y,w,h]=spec;
 const small=!!spec[8];
 box.classList.add('fitted');
 box.classList.toggle('smallRack',small);
 // Keep the open shelves reachable even with the camera partly in the next room.
 const [cx,cy]=camera.screen(x+w/2,y+h/2);
 const width=box.offsetWidth,height=box.offsetHeight;
 const margin=stage.clientWidth*.018;
 const left=clamp(cx-width/2,margin,stage.clientWidth-width-margin);
 const top=clamp(cy-height/2,stage.clientHeight*.17,stage.clientHeight*.8-height);
 box.style.setProperty('--rack-left',left+'px');
 box.style.setProperty('--rack-top',top+'px');
 box.classList.toggle('railRight',cx<stage.clientWidth/2);
 if(opening)box.classList.add('revealing');
 else scene.querySelector('.opening').classList.add('opened');
}
