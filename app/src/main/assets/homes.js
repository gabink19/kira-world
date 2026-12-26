'use strict';
// Map cards and horizontal navigation share one ordered list per location.
const landmarks=[
 ['Rumah Kira',20,27,[0,1,2,10]],['Pasar pagi',52,27,[11,3,12]],['Rumah Pohon',84,26,[8,9,13]],
 ['Rumah Joglo',17,70,[6,7,14]],['Studio Kira',46,69,[15,5,16]],['Pantai',83,75,[17,4,18]]
];
const routes=landmarks.map(place=>place[3]);
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[route.indexOf(state.room)+dir]??null;
}
