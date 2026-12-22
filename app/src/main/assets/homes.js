'use strict';
// Map cards and horizontal navigation share one ordered list per location.
const landmarks=[
 ['Rumah Kira',17,43,[0,1,2,10]],['Pasar pagi',48,43,[11,3,12]],['Rumah Pohon',85,42,[8,9,13]],
 ['Rumah Joglo',17,82.5,[6,7,14]],['Studio Kira',47,82.5,[15,5,16]],['Pantai',79,82.5,[17,4,18]]
];
const routes=landmarks.map(place=>place[3]);
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[route.indexOf(state.room)+dir]??null;
}
