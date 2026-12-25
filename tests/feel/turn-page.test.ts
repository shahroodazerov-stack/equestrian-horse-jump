// The keys that turn a page turn between pages, and never press what Enter or Escape stand for.
import assert from 'node:assert/strict'
const pressed:string[]=[]
const button=(name:string,page?:boolean)=>({name,classList:{contains:()=>false},hasAttribute:(a:string)=>a==='aria-pressed'&&page!==undefined,getAttribute:(a:string)=>a==='aria-pressed'&&page!==undefined?String(page):null,click:()=>pressed.push(name)})
let row:ReturnType<typeof button>[]=[]
const ui={addEventListener(){},classList:{add(){},remove(){},toggle(){}},querySelector:()=>({querySelectorAll:()=>row})}
Object.assign(globalThis,{document:{documentElement:{},getElementById:(id:string)=>id==='ui'?ui:null,createElement:()=>ui}})
const {tab}=await import('../../web/focus')
// The page before a ride: Enter rides, and stands in the same row as Less and More.
row=[button('enter'),button('less',true),button('more',false),button('back')]
tab(-1);tab(1)
assert.deepEqual(pressed,['more','more'],'A turn of the page rode off')
// A row that marks nothing is turned through as it stands.
pressed.length=0;row=[button('a'),button('b'),button('c')];tab(1)
assert.deepEqual(pressed,['a'])
console.log('A page turns to a page')
