// The same turn, asked for in different ways: how far round he comes in three seconds, how
// tight the circle is, and what it costs him in pace, balance and push.
// npx tsx tools/riding/turns.ts
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {coursesAt} from '../../content/circuit'
import {packAssists,presets,St} from '../../content/ride-events'
import {Core} from '../../web/ride/core'
import {wasmPath} from './round'

const base=coursesAt(1)[0],ground={...base,g:[base.g[0],base.g.at(-1)!],spawn:[-20,-30] as [number,number],yaw:0}
// To the side of his lead: the look, inner and outer rein, and how many milliseconds each leg stays on.
export type Way={look?:number,inner?:number,outer?:number,innerLeg?:number,outerLeg?:number,help?:boolean,wrong?:boolean}
export const ways:Record<string,Way>={
 'nothing':{},
 'looking alone':{look:1},
 'inner rein alone':{inner:.6},
 'both, no outer rein':{look:1,inner:.5},
 'outer rein and weight':{look:1,outer:.45},
 'inner leg into the outer rein':{look:1,outer:.45,innerLeg:200},
 'inner leg, both reins':{look:1,inner:.25,outer:.45,innerLeg:200},
 'pulled round':{look:1,inner:1},
 'the best way, on the wrong lead':{look:1,outer:.45,innerLeg:200,wrong:true},
 'the help for turns':{look:1,help:true}
}
// Both legs in every stride, and a hand that takes and gives: this keeps six metres a second.
const even=75,hand=.3
export type Turned={degrees:number,radius:number,drift:number,lost:number,balance:number,power:number,swing:number}
let wasm:WebAssembly.Module|undefined
export function turn(w:Way,seconds=6):Turned{
 const sim=new Core(wasm??=new WebAssembly.Module(readFileSync(wasmPath())),ground as never,{start:3,seed:3}),s=sim.state,help=w.help?packAssists({...presets.expert,turn:true},26):packAssists(presets.expert,26)
 const press=(ms:number)=>{const x=((s[7]-.55+.5)%1+1)%1-.5,half=ms/2000*s[10];return ms&&Math.abs(x)<half?.35+.65*Math.min(1,(x+half)/s[10]/.15):0}
 const take=()=>s[7]>.02&&s[7]<.5?hand:.35*hand
 const back=()=>{if(Math.abs(s[1])>30||Math.abs(s[2])>40){s[1]=-20;s[2]=-30}}
 // Eight strides straight on, so that every way starts from the same canter.
 for(let t=0;t<600;t++){sim.step([0,0,0,take(),0,0,help,0,press(even),press(even)],()=>{});back()}
 const side=(s[8]<0?-1:1)*(w.wrong?-1:1),from=s[3],pace=s[4],out:Turned={degrees:0,radius:0,drift:0,lost:0,balance:0,power:0,swing:0};let n=0,at=from,was=from;const rates:number[]=[]
 for(let t=0;t<seconds*120;t++){
  const o=Math.max(take(),w.outer??0),i=Math.max(take(),w.inner??0),out_=press(Math.max(even,w.outerLeg??0)),in_=press(Math.max(even,w.innerLeg??0));sim.step([side*(w.look??0),0,side*(i-o),(o+i)/2,0,0,help,0,side>0?out_:in_,side>0?in_:out_],()=>{});back()
  if(t===359)out.degrees=side*(s[3]-from)*180/Math.PI
  if(t===359)at=s[3]
  rates.push(side*(s[3]-was)*120);was=s[3]
  if(t>=360){n++;out.drift+=side*s[39];out.balance+=s[11];out.power+=s[St.Impulsion];out.lost+=pace-s[4];out.radius+=s[4]}
 }
 // How much the turn goes up and down inside one stride, as a share of its mean.
 const late=rates.slice(360),long=Math.round(120/Math.max(1,s[10])),mean=late.reduce((a,b)=>a+b,0)/late.length
 let up=0,k=0;for(let i=0;i+long<=late.length;i+=long){const q=late.slice(i,i+long);up+=(Math.max(...q)-Math.min(...q))/2;k++}
 const way=out.radius/120,round=Math.abs(s[3]-at)
 return {degrees:out.degrees,radius:round>.05?way/round:Infinity,drift:out.drift/n,lost:out.lost/n,balance:out.balance/n,power:out.power/n,swing:up/k/Math.max(.05,Math.abs(mean))}
}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const [name,w] of Object.entries(ways)){const t=turn(w);console.log(name.padEnd(32),`${t.degrees.toFixed(0).padStart(4)}° in 3 s  radius ${t.radius.toFixed(1).padStart(5)} m  drift ${t.drift.toFixed(2)}  lost ${t.lost.toFixed(2)} m/s  balance ${t.balance.toFixed(2)}  power ${t.power.toFixed(2)}  swing ${t.swing.toFixed(2)}`)}
