import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists,St} from '../content/ride-events'
import {Rider,skills} from './riding/players'
import {empty} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)))
// what is left of a signal between two frequencies, root mean square: a moving mean of .12 s less one of 1.6 s
const band=(x:number[],a=14,b=190)=>{const c=[0];for(const v of x)c.push(c.at(-1)!+v);const m=(i:number,w:number)=>{const l=Math.max(0,i-w>>0),h=Math.min(x.length,i+w+1);return (c[h]-c[l])/(h-l)};let s=0,most=0;for(let i=b;i<x.length-b;i++){const d=m(i,a>>1)-m(i,b>>1);s+=d*d;most=Math.max(most,Math.abs(d))}return [Math.sqrt(s/(x.length-2*b)),most]}
const which=process.argv[2]
for(const [name,c] of [['Paris',coursesAt(5)[0]],['autumn',trails.find(t=>t.land==='autumn')!],['shore',trails.find(t=>t.land==='shore')!]] as const)for(const how of ['line lent','line, own aids','keyboard still','keyboard taps']){
 const help=how==='line lent'?packAssists({eye:2,takeOff:true,balance:true,seat:true}):packAssists({eye:how.startsWith('line')?2:0,takeOff:false,balance:false,seat:false}),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=how.startsWith('line')
 const k_:Record<string,number[]>={yaw:[],turn:[],roll:[],lean:[],height:[],pitch:[],speed:[],ground:[],across:[]}
 while(s[0]<120*70&&!run.finished){const k=empty();k[6]=help;const goal=c.mode===2?4:3,t=s[0]/120
  if(s[5]<goal&&s[0]%60===0)k[5]|=1;if(!how.endsWith('lent')&&s[0]%84<24)k[8]=k[9]=.6
  if(how==='keyboard taps')k[0]=(Math.floor(t*1.25)%4===0)?1:Math.floor(t*1.25)%4===2?-1:0
  const x=s[1],v=s[2];run.step(k)
  if(t>8&&s[19]<0){const dx=s[1]-x,dv=s[2]-v;k_.yaw.push(s[3]*57.3);k_.turn.push(s[32]*57.3);k_.roll.push(s[34]*57.3);k_.lean.push(run.leanAt()*57.3);k_.height.push(s[16]*100);k_.pitch.push(s[18]*57.3);k_.speed.push(s[4]);k_.ground.push(s[33]*100);k_.across.push((dx*Math.cos(s[3])-dv*Math.sin(s[3]))*1200)}}
 console.log(name.padEnd(7),how.padEnd(15),'v',(k_.speed.reduce((a,b)=>a+b,0)/k_.speed.length).toFixed(1),Object.entries(k_).map(([n,x])=>`${n} ${band(x)[0].toFixed(2)}/${band(x)[1].toFixed(1)}`).join('  '))
}
