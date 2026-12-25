// The gaits of the dressage horse, figure by figure, out of a whole test that is ridden with nothing but reins, legs and
// weight (tools/riding/dressage.ts). Beside what was measured on real horses: docs/gaits.md.
//   npx tsx tools/gait/court.ts '{"id":"special"}'
import {dressage} from '../../content/courses'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
import {newest} from '../../web/riding-core'
import {aids,module31} from '../riding/dressage'
import {seen,strides,travel,type Line} from './body'
export type Figure={name:string,kind:number,gait:number,from:number,to:number,ready:number} // ready: the last tick in another gait
export const kinds:Record<string,string>={'2/1':'piaffe','2/2':'passage','2/7':'collected trot','2/0':'working trot','2/6':'extended trot','3/7':'collected canter','3/0':'working canter','3/6':'extended canter','3/3':'pirouette','1/0':'medium walk','1/6':'extended walk'}
export function tested({id='special',horse=0,start=2,ride}:{id?:string,horse?:number,start?:number,ride?:object}={}){
 const wasm=module31(),c=dressage(id,id),make=(rec?:any)=>new Run(wasm,c,0,rec?.help??0,0,rec?.start??start,rec,{version:newest(1),mount:{...neutral,...traitsOf(horse)}})
 const r=make(),hand=aids(),figures:Figure[]=[];let from=0,at=0,ready=0
 while(!r.finished&&r.s[0]<120*700){
  const j=r.judge!,m=j.m;if(!m)break
  const x=empty();hand(r.s,j,m,x,undefined as never);r.step(x);if(j.index===at&&r.s[6]!==m.gait)ready=r.s[0]
  if(j.index>at){figures.push({name:m.name,kind:m.special,gait:m.gait,from,to:r.s[0],ready});from=ready=r.s[0];at=j.index}
 }
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c
 return {run:make(d),figures}
}
// For tools/shoot/clay.ts: '{"play":"/home/.../tools/gait/court.ts","at":16500}'
export const ridden=(o?:Parameters<typeof tested>[0])=>tested(o).run
// One figure, the middle one of its strides. Trunk is how far withers and croup go up and down on the average, uphill how
// much higher the withers stand than the croup, sits how far the croup is below that of a standing horse (162 cm), neck
// above level, nose ahead of the plumb line, fore and hind the highest that a toe comes. Centimetres and degrees.
export type Row={v:number,seconds:number,metres:number,trunk:number,withers:number,croup:number,poll:number,neck:number,nose:number,uphill:number,sits:number,rolls:number,fore:number,hind:number}
export const real:Record<string,Partial<Record<keyof Row,[number,number]>>>={
 piaffe:{trunk:[4.8,9]},passage:{trunk:[9.4,12.8],seconds:[1.0,1.15]},'collected trot':{trunk:[6.2,9.2],metres:[2.3,2.6]},'extended trot':{metres:[3.3,3.8]},'collected canter':{seconds:[.60,.66]},pirouette:{seconds:[.80,.96]},'extended walk':{metres:[1.8,2.1],seconds:[1.0,1.13]}
}
const mean=(v:number[])=>v.reduce((x,y)=>x+y,0)/v.length,median=(v:number[])=>v.sort((x,y)=>x-y)[v.length>>1]
export async function measured(o:Parameters<typeof tested>[0]&{most?:number}={}){
 const {run,figures}=tested(o),s=run.s,look=await seen(run,{style:0}),rows:Record<string,Row[]>={}
 for(const f of figures){
  const kind=kinds[f.gait+'/'+f.kind];if(!kind||(rows[kind]?.length??0)>=(o.most??8))continue
  // Not the steps in which he comes out of another gait: those are the transition.
  const from=Math.max(f.from+Math.round(Math.min(240,(f.to-f.from)*.35)),f.ready>f.from?f.ready+240:0),l:Line[]=[],at=new Map<number,number[]>()
  for(let t=from;t<Math.min(f.to-60,from+360);t+=2){l.push(look(t));at.set(t,[s[1],s[2]])}
  for(const c of strides(l)){
   const on=(g:(q:Line)=>number)=>travel(c,g),v=mean(c.map(q=>q.v)),seconds=c.length/60,a=at.get(c[0].tick)!,b=at.get(c.at(-1)!.tick)!
   // At the boards of the court the core holds him and lets him trot on, so his feet slide: no stride of a horse.
   if(c[0].gait!==f.gait||v>.8&&Math.hypot(b[0]-a[0],b[1]-a[1])<.8*v*seconds)continue
   const withers=on(q=>q.withers),croup=on(q=>q.croup),high=(ids:number[])=>mean(ids.map(i=>Math.max(...c.map(q=>q.toes[i]))))
   ;(rows[kind]??=[]).push({v,seconds,metres:v*seconds,trunk:(withers+croup)/2,withers,croup,poll:on(q=>q.poll),neck:mean(c.map(q=>q.neck)),nose:mean(c.map(q=>q.nose)),uphill:mean(c.map(q=>q.uphill)),sits:162-mean(c.map(q=>q.croup)),rolls:on(q=>q.hips),fore:high([1,3]),hind:high([0,2])})
  }
 }
 return Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,{n:v.length,...Object.fromEntries(Object.keys(v[0]).map(f=>[f,median(v.map(r=>r[f as keyof Row]))]))}])) as Record<string,Row&{n:number}>
}
if(process.argv[1]?.endsWith('gait/court.ts')){
 const all=await measured(JSON.parse(process.argv[2]??'{}')),keys=Object.keys(Object.values(all)[0])
 console.log('figure'.padEnd(17),keys.map(k=>k.padStart(8)).join(''))
 for(const [k,r] of Object.entries(all))console.log(k.padEnd(17),keys.map(f=>{const x=r[f as keyof Row],m=real[k]?.[f as keyof Row];return (x.toFixed(f==='n'?0:/v|sec|met/.test(f)?2:1)+(m&&(x<m[0]||x>m[1])?'!':' ')).padStart(8)}).join(''))
}
