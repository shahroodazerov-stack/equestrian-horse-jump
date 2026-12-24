// How hard a foot starts and stops: the change of its speed over the ground from
// tick to tick, in metres a second, at take-off, in the air and on the way.
// npx tsx tools/riding/physics/kick.ts [-v]
import {coursesAt} from '../../../content/circuit'
import {Core,module,ride,rider,row,head,neutral} from './lib'
const wasm=await module(),say=process.argv.includes('-v'),worst:Record<string,number[]>={}
for(let seed=1;seed<=3;seed++){
 const c=coursesAt(0)[0],core=new Core(wasm,c,{traits:{...neutral,power:80,scope:80},seed}),s=core.state,old:number[][][]=[[],[],[],[]]
 const place=(i:number)=>{const x=Math.sin(s[3]),z=Math.cos(s[3]),l=48+4*i;return [s[1]+x*s[l]+z*s[l+2],s[33]+s[l+1],s[2]+z*s[l]-x*s[l+2]]}
 let air=-1,off=0
 ride(core,rider(c,{fill:true,mend:true}),()=>{
  if(s[19]>=0&&air<0)off=s[0];air=s[19]
  for(let i=0;i<4;i++){
   const p=place(i),h=old[i];h.push(p);if(h.length>3)h.shift();if(h.length<3)continue
   const [a,b,d]=h,v0=b.map((x,k)=>(x-a[k])*120),v1=d.map((x,k)=>(x-b[k])*120),jump=Math.hypot(...v1.map((x,k)=>x-v0[k]))
   const when=s[19]>=0?(s[0]-off<40?'take-off':'air'):'ground',key=(i%2?'fore ':'hind ')+when
   ;(worst[key]??=[]).push(jump)
   if(say&&jump>4&&seed===1&&s[0]>200)console.log(s[0],key,'foot',i,'t',s[0]-off,'jump',jump.toFixed(1),'speed',Math.hypot(...v0).toFixed(1),'to',Math.hypot(...v1).toFixed(1),'x',s[48+4*i].toFixed(2),'y',s[49+4*i].toFixed(2),'mask',s[15])
  }
 },()=>{})
}
console.log(head('foot','99.9 %','most, m/s a tick'))
for(const [k,v] of Object.entries(worst).sort()){v.sort((a,b)=>a-b);console.log(row(k,v[Math.floor(v.length*.999)].toFixed(2),v.at(-1)!.toFixed(2)))}
