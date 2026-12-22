'use strict';
// x is the left edge of the viewport in the focused room. It can be negative:
// a single screen may contain the end of one room and the start of the next.
const camera={
 zoom:1,x:0,y:0,width:0,height:0,nextRoom:-1,frame:0,
 // Keep at most the two adjacent backgrounds ready for the next swipe.
 nearby:new Map(),
 warm(){
  const urls=[-1,1].map(adjacent).filter(n=>n!==null).map(backdrop);
  for(const url of this.nearby.keys())if(!urls.includes(url))this.nearby.delete(url);
  for(const url of urls)if(!this.nearby.has(url)){
   const image=new Image();
   image.decoding='async';image.src=url;
   this.nearby.set(url,image);
   image.decode().catch(()=>this.nearby.delete(url));
  }
 },
 get limitX(){return this.width-this.viewport},
 get limitY(){return this.height-this.viewportHeight},
 resize(zoom=1){
  this.stop();
  const width=stage.clientWidth,height=stage.clientHeight;
  const focus=this.width?(this.x+(this.viewport||width)/2)/this.width:.5;
  this.viewport=width;this.viewportHeight=height;this.zoom=zoom;
  this.width=Math.max(width,2*height)*zoom;
  this.height=this.width/2;
  for(const layer of [world,el('neighbor')]){
   layer.style.width=this.width+'px';layer.style.height=this.height+'px';
  }
  this.x=clamp(focus,0,1)*this.width-width/2;
  this.y=this.limitY;
  this.paint();
 },
 // Stop at the outside walls even during a resize or a drag across the seam.
 bound(){
  if(this.x<0&&adjacent(-1)===null)this.x=0;
  if(this.x>this.limitX&&adjacent(1)===null)this.x=this.limitX;
 },
 paint(){
  this.bound();
  if(el('prev')){
   el('prev').disabled=this.x<=0&&adjacent(-1)===null;
   el('next').disabled=this.x>=this.limitX&&adjacent(1)===null;
  }
  const next=el('neighbor');
  const direction=this.x<0?-1:this.x>this.limitX?1:0;
  // Both layers must meet on a physical pixel, even with fractional zoom.
  const snap=x=>Math.round(x*devicePixelRatio)/devicePixelRatio;
  const translate=x=>'translate3d('+x+'px,'+(-this.y)+'px,0)';
  world.style.transform=translate(snap(-this.x));
  if(!direction){next.style.visibility='hidden';return}
  const n=adjacent(direction);
  if(n!==this.nextRoom){
   this.nextRoom=n;
   next.classList.toggle('shadow',n===7&&!!state.shadow);
   const content='<div class="previewScene" style="background-image:url('+backdrop(n)+')">'+sceneContent(n)+'</div>'+
    state.actors.filter(a=>a.room===n).map(character).join('')+
    state.items.filter(o=>o.room===n).map(loose).join('');
   next.innerHTML=content.replace(/ id="/g,' data-preview="').replace(/ data-pick="/g,' data-source="').replace(/ data-kind="/g,' data-object="');
   next.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
  }
  next.style.visibility='visible';
  next.style.transform=translate(direction*Math.floor(this.width*devicePixelRatio)/devicePixelRatio+snap(-this.x));
 },
 // Rebase the coordinates under a finger without moving either background.
 focus(sx){
  const local=this.x+sx;
  const dir=local<0?-1:local>=this.width?1:0;
  if(!dir||adjacent(dir)===null)return false;
  this.x-=dir*this.width;
  el('firefly')?.remove();
  state.room=adjacent(dir);
  const a=state.actors.find(here);if(a)state.active=a.id;
  clearUI();render();
  return true;
 },
 scroll(dx){
  this.x+=dx;this.bound();
  if(!this.focus(stage.clientWidth/2))this.paint();
 },
 pan(d,ev){
  this.scroll(d.lastX-ev.clientX);
  d.lastX=ev.clientX;
 },
 stop(){cancelAnimationFrame(this.frame);this.frame=0},
 step(dir){
  this.stop();
  const distance=dir*stage.clientWidth*.38;
  let start,previous=0;
  const tick=now=>{
   if(start===undefined)start=now;
   const t=Math.min(1,(now-start)/560);
   const fraction=t*t*(3-2*t);
   this.scroll(distance*(fraction-previous));previous=fraction;
   this.frame=t<1?requestAnimationFrame(tick):0;
  };
  this.frame=requestAnimationFrame(tick);
 },
 screen(x,y){return [x*this.width/100-this.x,y*this.height/100-this.y]},
 point(ev){return [(ev.clientX+this.x)*100/this.width,(ev.clientY+this.y)*100/this.height]},
 center(x){
  this.x=clamp(x*this.width/100-stage.clientWidth/2,0,this.limitX);

  this.paint();
 },
 enter(){
  this.stop();this.x=this.limitX/2;this.y=this.limitY;this.paint();
 }
};
