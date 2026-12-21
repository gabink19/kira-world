'use strict';
// The original route keeps its six stops. Each new house has its own loop.
const routes=[[0,1,2,3,4,5],[6,7],[8,9]];
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[(route.indexOf(state.room)+dir+route.length)%route.length];
}
