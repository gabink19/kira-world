'use strict';
// Coordinates mark the contact line of each cushion in the 2:1 artwork.
const cushions={
 sofa:[[39,50,61],61],bench:[[14.7],61.5],deck:[[83.5,91.6],64.5],
 stool:[[65],60],flush:[[77],53],woven:[[38,50,62],78],rug:[[38,50,62],76]
};
const seating=['seat','couch','cot','mat','pillow'];
function seatPlaces(id,chair){
 if(!chair)return cushions[id];
 const {x,y,k}=chair;
 // SVG cushion centers, measured down from the top of the item viewBox.
 const [offsets,top]={
  couch:[[-5.6,5.6],.73],seat:[[0],.42],mat:[[-10,0,10],.73],pillow:[[0],.48]
 }[k];
 return [offsets.map(dx=>x+dx),y-2*shape(k)*(1-top)];
}
function positionOn(a,id,x,chair,chooseFree=false){
 const kind=chair?.k||id;
 a.chair=chair?.id??null;
 a.anchor=kind;
 a.pose='sit';
 if(kind==='bed'){a.x=23.6;a.y=72;a.pose='sleep';return}
 if(kind==='cot'){a.x=chair.x-3.6;a.y=chair.y-shape(kind)*.82+7;a.pose='sleep';return}
 if(kind==='bath'){a.x=48;a.y=59;a.pose='bath';return}
 const [places,surface]=seatPlaces(kind,chair);
 const nearest=[...places].sort((l,r)=>Math.abs(l-x)-Math.abs(r-x));
 const free=pos=>!state.actors.some(b=>b!==a&&b.room===a.room&&b.pose==='sit'&&b.anchor===kind&&b.chair===a.chair&&b.x===pos);
 a.x=(chooseFree&&nearest.find(free))||nearest[0];
 a.y=surface+5*actorScale(a);
}
function restoreSeats(){
 for(const a of state.actors){
  if(!['sleep','sit'].includes(a.pose))continue;
  const chair=a.chair?itemBy(a.chair):null;
  const id=a.anchor||(a.room===0?'sofa':a.room===2?'bed':a.x<50?'bench':'deck');
  if(a.chair&&(!chair||chair.room!==a.room||!seating.includes(chair.k))){
   Object.assign(a,{pose:'stand',chair:null,anchor:null,y:88});
  }else positionOn(a,id,a.x,chair);
 }
}
function seatAt(a,id,x,chair){
 a.room=state.room;positionOn(a,id,x,chair,true);
 if(id==='bath'){state.tub=true;bubble(48,46);say('Byur! Yuk, main busa!')}
 for(const b of state.actors.filter(here)){
  if(b!==a&&b.pose===a.pose&&b.anchor===a.anchor&&b.chair===a.chair&&b.x===a.x)stand(b,slot(true));
 }
 tone(a.pose==='sleep'?[523,440,392]:[440,659]);
}
function chairAt(x,y){
 return state.items.filter(o=>here(o)&&seating.includes(o.k)).sort((a,b)=>shape(a.k)-shape(b.k)).find(o=>{
  const w=shape(o.k),dy=(o.y-y)/w;
  return Math.abs(x-o.x)<w*.5&&dy>=0&&dy<=({cot:1.22,couch:1.22,mat:.94,pillow:1.65,seat:1.5}[o.k]);
 });
}
function leaveChair(item){
 for(const a of state.actors)if(a.chair===item.id){
  Object.assign(a,{chair:null,anchor:null,pose:'stand',y:88});
 }
}
function relocateChair(item,pos){
 for(const a of state.actors)if(a.chair===item.id){
  a.room=state.room;
  positionOn(a,item.k,a.x+pos.x-item.x,{...item,...pos});
 }
}
