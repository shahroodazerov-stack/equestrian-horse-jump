// What the rider chose before he mounted: the same aids with one thing changed, and what
// that gives and what it costs. Nobody corrects anything here, so the numbers are the tack's own.
// npx tsx tools/riding/tack.ts
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {coursesAt} from '../../content/circuit'
import {packAssists,presets,Happens,St} from '../../content/ride-events'
import {Core,plainTack,type Ground,type Tack} from '../../web/ride/core'
import {entitled,round,rounds,wasmPath} from './round'
import {skills} from './players'

export const choices:Record<string,Partial<Tack>>={
 plain:{},'bit mild':{bit:-1},'bit sharp':{bit:1},'leathers long':{leathers:-1},'leathers short':{leathers:1},
 'spurs small':{spurs:1},'spurs long':{spurs:2},'studs none':{studs:0},'studs long':{studs:2}
}
export const firm:Ground={grip:1,deep:0,wet:.02,passes:1},wet:Ground={grip:1,deep:0,wet:.8,passes:30}
export type Flat={pace:number,power:number,balance:number,hold:number,against:number,heat:number,tank:number,slips:number}
let wasm:WebAssembly.Module|undefined
const base=coursesAt(1)[0],place={...base,spawn:[-20,-30] as [number,number],yaw:0}
// A minute on a large circle. `ms` is how long both legs press in every stride, `hand` how much
// the reins take, and `held` keeps them closed instead of giving again. `own` rides
// the tightest turn without help: inner leg into the outer rein.
export function flat(tack:Partial<Tack>,o:{ground?:Ground,ms?:number,hand?:number,held?:boolean,turn?:number,own?:boolean,seconds?:number}={}):Flat{
 const {ground=firm,ms=85,hand=.3,held=false,turn=.5,own=false,seconds=60}=o
 const sim=new Core(wasm??=new WebAssembly.Module(readFileSync(wasmPath())),{...place,g:[place.g[0],place.g.at(-1)!]},{start:3,seed:3,ground,tack:{...plainTack,...tack}}),s=sim.state,help=packAssists({...presets.expert,turn:!own},26)
 const out:Flat={pace:0,power:0,balance:0,hold:0,against:0,heat:0,tank:1,slips:0};let n=0
 for(let t=0;t<seconds*120&&!s[29];t++){
  const press=(ms:number)=>{const x=((s[7]-.55+.5)%1+1)%1-.5,half=ms/2000*s[10];return ms&&Math.abs(x)<half?.35+.65*Math.min(1,(x+half)/s[10]/.15):0},right=s[8]>=0,leg=press(ms),inner=own?press(200):leg,outer=own?.45:0,take=held||s[7]>.02&&s[7]<.5?hand:.35*hand
  const out_=Math.max(take,outer);
  sim.step([turn*(right?1:-1),0,(right?-1:1)*(out_-take),(out_+take)/2,0,0,help,0,right?leg:inner,right?inner:leg],e=>{if(e.type===Happens.Slip)out.slips++})
  if(Math.abs(s[1])>30||Math.abs(s[2])>40){s[1]=-20;s[2]=-30}
  if(t>=600){n++;out.pace+=s[4];out.power+=s[St.Impulsion];out.balance+=s[11];out.hold+=(s[St.ReinL]+s[St.ReinR])/2;out.against+=s[St.Against]}
 }
 for(const k of ['pace','power','balance','hold','against'] as const)out[k]/=n
 out.heat=s[St.Heat];out.tank=s[St.Tank];return out
}
// How much of his seat the rider loses over the fences and on the flat, in a whole round.
export function seat(tack:Partial<Tack>,n=12){
 let over=0,between=0
 for(const [i,c] of rounds(120,n).entries()){let was=1,air=0
  round(c.course,skills.near,{seed:i+1,traits:entitled(120),tack:{...plainTack,...tack},act:s=>{air=s[19]>=0?.5:air-1/120;const d=Math.max(0,was-s[St.Seat]);if(air>0)over+=d;else between+=d;was=s[St.Seat]}})
 }
 return {over:over/n,between:between/n}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const show=(o:object)=>Object.entries(o).map(([k,v])=>k+' '+(v as number).toFixed(2)).join('  ')
 for(const [name,o] of Object.entries({'firm turf':{},'wet turf, tight':{ground:wet,turn:1,own:true},'a hand that never gives':{hand:.5,held:true}}))for(const [k,t] of Object.entries(choices))console.log(name.padEnd(24),k.padEnd(15),show(flat(t,o)))
 for(const k of ['plain','leathers long','leathers short'])console.log('seat lost in a round'.padEnd(24),k.padEnd(15),show(seat(choices[k])))
}
