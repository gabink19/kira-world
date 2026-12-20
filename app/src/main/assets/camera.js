'use strict';
// All scene entities share a 2:1 coordinate system. HUD coordinates stay in screen space.
const camera={
 zoom:1, x:0, y:0, width:0, height:0, nextRoom:-1,
 get limitX(){return this.width-stage.clientWidth},
 get limitY(){return this.height-stage.clientHeight},
 resize(zoom=1,anchor=.5){
  const width=stage.clientWidth,height=stage.clientHeight;
  const focus=this.width?(this.x+width*anchor)/this.width:anchor;
  this.zoom=zoom;
  this.width=Math.max(width,2*height)*zoom;
  this.height=this.width/2;
  for(const layer of [world,el('neighbor')]){
   layer.style.width=this.width+'px';layer.style.height=this.height+'px';
  }
  this.x=zoom===1?this.limitX/2:clamp(focus*this.width-width*anchor,0,this.limitX);
  this.y=this.limitY;
  this.paint();
 },
 paint(extra=0){
  const next=el('neighbor');
  world.style.transform='translate3d('+(extra-this.x)+'px,'+(-this.y)+'px,0)';
  if(!extra){next.style.visibility='hidden';this.nextRoom=-1;return}
  const direction=extra<0?1:-1,n=circle(state.room+direction);
  if(n!==this.nextRoom){
   this.nextRoom=n;
   next.style.backgroundImage='url('+backdrop(n)+')';
   next.innerHTML=state.actors.filter(a=>a.room===n).map(character).join('')+
    state.items.filter(o=>o.room===n).map(loose).join('');
   for(const node of next.querySelectorAll('button,[data-pick]')){
    node.tabIndex=-1;node.removeAttribute('data-pick');node.removeAttribute('data-kind');
   }
  }
  next.style.visibility='visible';
  next.style.transform='translate3d('+(extra-this.x+direction*this.width)+'px,'+(-this.y)+'px,0)';
 },
 pan(d,ev){
  const dx=ev.clientX-d.clientX,dy=ev.clientY-d.clientY;
  const wanted=d.panX-dx;
  this.x=clamp(wanted,0,this.limitX);
  this.y=clamp(d.panY-dy,0,this.limitY);
  d.overshoot=this.x-wanted;
  this.paint(d.overshoot);
 },
 screen(x,y){return [x*this.width/100-this.x,y*this.height/100-this.y]},
 point(ev){return [(ev.clientX+this.x)*100/this.width,(ev.clientY+this.y)*100/this.height]},
 center(x,y){
  this.x=clamp(x*this.width/100-stage.clientWidth/2,0,this.limitX);
  this.y=clamp(y*this.height/100-stage.clientHeight/2,0,this.limitY);
  this.paint();
 },
 enter(dir){
  this.x=dir>0?0:dir<0?this.limitX:this.limitX/2;
  this.y=this.limitY;
  this.paint();
 }
};
