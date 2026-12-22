'use strict';
// Keep the existing save IDs. The bathroom follows the bedroom.
const routes=[[0,1,2,10,11,3,4,5],[6,7],[8,9]];
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[(route.indexOf(state.room)+dir+route.length)%route.length];
}
