// How the gap over the rail follows from one thing at a time. Every line must
// be a smooth curve with a comfortable middle. Gaps in centimetres, fore/hind.
import {single,module,row,head,happened,type Try} from './lib'
const wasm=await module()
// Give the name of a horse as the second argument: plain, good or top.
const horses={plain:{power:50,scope:50,care:50},good:{power:70,scope:60,care:55},top:{power:88,scope:80,care:75}}
const horse={...horses[(process.argv[3]??'good') as keyof typeof horses],courage:85,temper:50,stamina:50,stride:50,trust:80}
const base:Omit<Try,'h'|'off'>={imp:.85,traits:horse,speed:6}
const fences:[number,number][]=[[1.1,0],[1.4,0],[1.6,0],[1.1,1.1],[1.4,1.4],[1.6,1.6]]
const table=(name:string,values:number[],make:(x:number)=>Partial<Try>)=>{
 console.log('\n'+head(name,...fences.map(([h,l])=>h.toFixed(2)+(l?' × '+l:''))))
 for(const x of values)console.log(row(x,...fences.map(([h,l])=>{
  const r=single(wasm,{...base,off:0,h,l,...make(x)}),j=r.jump
  return j?`${(j.fore*100).toFixed(0)}/${(j.hind*100).toFixed(0)} ${happened(r)}`:'stop'
 })))
}
const range=(a:number,b:number,d:number)=>Array.from({length:Math.round((b-a)/d)+1},(_,i)=>a+i*d)
const want=process.argv[2]==='all'?'':process.argv[2]
if(!want||want==='off')table('spot',range(-1,1.2,.2),off=>({off}))
if(!want||want==='imp')table('impulsion',range(0,1,.2),imp=>({imp}))
if(!want||want==='speed')table('speed',range(4.8,7.6,.4),speed=>({speed}))
if(!want||want==='aid')table('aid early s',[.6,.5,.4,.3,.25,.2,.15,.1,.05,0,-.1,-.2,-.3],aid=>({aid}))
if(!want||want==='line')table('angle',range(0,40,8),a=>({align:Math.cos(a*Math.PI/180)}))
