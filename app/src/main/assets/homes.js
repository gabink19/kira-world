'use strict';
// Map cards and horizontal navigation share one ordered list per location.
const landmarks=[
 ['Rumah Kira',16,44,[0,1,2,10]],['Pasar pagi',50,44,[11,3,12]],['Rumah Pohon',85,44,[8,9,13]],
 ['Rumah Joglo',15.5,82,[6,7,14]],['Studio Kira',49,82,[15,5,16]],['Pantai',83,82,[17,4,18]]
];
const routes=landmarks.map(place=>place[3]);
function adjacent(dir){
 const route=routes.find(list=>list.includes(state.room));
 return route[route.indexOf(state.room)+dir]??null;
}
