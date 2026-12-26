// Check the full level generator and completion rules without rendering 14,500 boards.
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const sandbox={icons:{},p:()=>'',dot:()=>'',smile:()=>'',gold:'',ink:'',state:{actors:Array(20).fill({}),coins:0,wins:{}},
 sound(){},tone(){},assert};
const asset=name=>readFileSync('app/src/main/assets/'+name+'.js','utf8');
vm.runInNewContext(['art','items','playground','models','realms','vehicles'].map(asset).join('\n')+`
const rooms=[],routes=[],backgrounds=[],spots=Array(19),outings=[],chatLines=[],lineIndex=[],cushions={};
installWorlds();installVehicles();assert.equal(themes.length,29);
drawRound=playNotes=()=>{};
won=q=>{gameRound=null};
for(let room=0;room<themes.length;room++){
 state.room=room;
 for(let mode=0;mode<5;mode++){
  const signatures=new Set();
  for(let level=0;level<100;level++){
   state.wins[room]=[];
   state.wins[room][mode]=level;
   startRound(mode);
   const q=gameRound;
   assert.equal(new Set(q.order).size,8);
   signatures.add(JSON.stringify(q.cards||q.notes||q.parts||q.order.slice(0,q.size)));
   for(let turn=0;gameRound&&turn<15;turn++){
    if(mode===0){
     const i=q.cards.findIndex((k,j)=>!q.matched.includes(j));
     const j=q.cards.indexOf(q.cards[i],i+1);
     assert(j>i);playAction('cell'+i);playAction('cell'+j);
    }else if(mode===3){
     const i=q.parts.findIndex((k,j)=>k!==j);
     assert(i>=0);playAction('cell'+i);playAction('cell'+q.parts.indexOf(i));
    }else{
     const i=mode===1?q.notes[q.progress]:q.choices.indexOf(q.order[q.progress]);
     assert(i>=0&&i<8);playAction('cell'+i);
    }
   }
   assert.equal(gameRound,null);
  }
  assert.equal(signatures.size,100,'room '+room+' mode '+mode);
 }
}
`,sandbox);
console.log('OK 14,500 solvable levels, 100 distinct layouts or sequences per mode and room');

vm.runInNewContext(['art','items','playground','playthings','models'].map(asset).join('\n')+`
const labels=new Set(),artwork=new Set();
for(let t=0;t<8;t++)for(let i=0;i<16;i++){
 artwork.add(modelArt(t,i));
 for(let m=0;m<8;m++)for(let f=0;f<7;f++){
  const key=kitKey(t,i,m,f);
  assert.equal(readKit(key).join(','),[t,i,m,f].join(','));
  const drawing=picture(key);
  assert(!/NaN|undefined/.test(drawing),key);
  labels.add(label(key));
 }
}
for(const key of Object.keys(toys)){
 assert(!isKit(key));assert.equal(label(key),toys[key][0]);assert.equal(picture(key),svg(toys[key][1]));
}
assert.equal(artwork.size,128);
assert.equal(labels.size,7168);
assert.equal(Object.keys(toys).length+clothes.length,66);
`,{assert});
console.log('OK 128 models and 7168 toy combinations');
