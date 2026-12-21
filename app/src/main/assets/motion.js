'use strict';
const actorNode=a=>objects.querySelector('[data-pick="person:'+a.id+'"]');
const itemNode=o=>objects.querySelector('[data-pick="loose:'+o.id+'"]');
function walk(a,x,y){
 const from={x:a.x,y:a.y};
 const dest={x:clamp(x,9,91),y:clamp(y,70,96)};
 stand(a,dest);render();
 const node=actorNode(a);
 const duration=clamp(24*Math.hypot(dest.x-from.x,(dest.y-from.y)/2),240,1500);
 node.classList.add('walking');
 node.style.setProperty('--look',dest.x>from.x?'3px':'-3px');
 const steps=node.animate([{left:from.x+'%',top:from.y+'%'},{left:a.x+'%',top:a.y+'%'}],{duration,easing:'ease-in-out'});
 steps.onfinish=()=>{node.classList.remove('walking');node.style.removeProperty('--look')};
}
function closestFriend(a,accept=()=>true){
 return state.actors.filter(b=>b!==a&&here(b)&&accept(b))
  .sort((l,r)=>Math.abs(a.x-l.x)-Math.abs(a.x-r.x))[0];
}
function meet(a,b){
 const dir=a.x<=b.x?1:-1;
 const mid=clamp(b.x-dir*7.75,19,81);
 const y=clamp(b.y,75,93);
 const before=[a.x,b.x];
 stand(a,{x:mid-dir*7.75,y});stand(b,{x:mid+dir*7.75,y:y+1});
 state.active=a.id;tray='';a.mood=b.mood=1;
 camera.center(mid,y-24);render();
 [a,b].forEach((friend,i)=>{
  const node=actorNode(friend);
  node.classList.add('greet');
  node.animate([{left:before[i]+'%'},{left:friend.x+'%'}],{duration:380,easing:'ease-out'});
  setTimeout(()=>node.classList.remove('greet'),1550);
 });
 chatPair(a,b);burst(mid,y-40);tone([440,554,659]);
}
function passBall(src){
 const a=atActor(src.ref);
 const b=closestFriend(a,f=>f.pose!=='sleep'&&(!f.left||!f.right));
 if(!b)return false;
 const side=b.left?'right':b.right?'left':a.x<b.x?'left':'right';
 const start=a.x+(src.side==='left'?-3.6:3.6),end=b.x+(side==='left'?-3.6:3.6);
 take(src);b[side]='ball';state.active=b.id;
 render();
 const target=actorNode(b).querySelector('.gear.'+side);
 target.style.visibility='hidden';
 const ball=document.createElement('div');ball.className='toss';ball.innerHTML=picture('ball');world.append(ball);
 const frames=manyFrames(start,a.y-8,end,b.y-8,33);
 const motion=ball.animate(frames,{duration:560,easing:'linear'});
 motion.onfinish=()=>{ball.remove();target.style.visibility='';target.classList.add('land');tone([588])};
 return true;
}
function manyFrames(x1,y1,x2,y2,h){
 return Array.from({length:19},(_,i)=>{
  const t=i/18;
  return {left:(x1+(x2-x1)*t)+'%',top:(y1+(y2-y1)*t-4*h*t*(1-t))+'%',rotate:(360*t)+'deg'};
 });
}
// Shelf heights use the same room coordinates as the tap regions.
const surfaces=[
 [[2,29,55],[32,67,64],[76,99,32],[76,99,55],[76,99,71]],
 [[16,99,52]],[[1,11,54],[12,37,65],[55,75,50]],[[3,98,59]],[[6,22,63],[80,97,66]],[]
];
function restAt(k,x,y){
 const size=shape(k);
 const pos={x:clamp(x,size/2+1,99-size/2),y:clamp(y+size,75,96)};
 if(k==='view'){pos.y=clamp(y+size,43,69);return pos}
 if(furnitureWidth[k]){pos.y=clamp(y+size*.52,72,98);return pos}
 if(!furnishings.includes(k)&&k!=='cat'){
  const surface=(surfaces[state.room]||[]).find(([left,right,base])=>x>=left&&x<=right&&y+size<=base+6);
  if(surface)pos.y=surface[2];
 }
 if(pos.y>78)pos.x=clamp(pos.x,18,82);
 return pos;
}
function land(o,y){
 if(!o||!here(o)||furnitureWidth[o.k])return;
 const node=itemNode(o);if(!node)return;
 const distance=o.y-y-shape(o.k);
 if(distance<4){node.classList.add('land');return}
 const bounce=o.k==='ball'?.48:.12;
 const frames=[{top:(o.y-distance)+'%',offset:0,easing:'ease-in'},{top:o.y+'%',offset:.48,easing:'ease-out'},
  {top:(o.y-bounce*distance)+'%',offset:.72,easing:'ease-in'},{top:o.y+'%',offset:.9},{top:(o.y-bounce*distance*.17)+'%',offset:.95},{top:o.y+'%',offset:1}];
 node.animate(frames,{duration:Math.sqrt(distance)*90});
}
