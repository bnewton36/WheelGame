// The list of selectable background environments and the saved choice. Black (the original stage) is the default.
export const SCENES=[
 {id:'black',name:'Black'},
 {id:'city',name:'Neon city',kind:'photo'},
 {id:'blackhole',name:'Event horizon',kind:'photo'},
 {id:'lava',name:'Lava fields',kind:'photo'},
 {id:'vault',name:'Dragon’s vault',kind:'rendered'},
 {id:'solar',name:'Solar system',kind:'rendered'},
 {id:'shrine',name:'Sakura shrine',kind:'rendered'},
 {id:'storm',name:'Thunder peaks',kind:'rendered'},
 {id:'embers',name:'Ember wastes',kind:'rendered'}
];
const KEY='fatebound.scene.v1';
export const sceneId=id=>SCENES.some(s=>s.id===id)?id:'black';
export function readScene(storage=globalThis.localStorage){try{return sceneId(storage?.getItem(KEY));}catch{return 'black';}}
export function saveScene(id,storage=globalThis.localStorage){try{storage?.setItem(KEY,sceneId(id));}catch{}}
