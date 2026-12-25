// The gallop across country, stride by stride: on the flat, uphill, downhill and in the last part of the way.
//   npx tsx tools/gait/gallop.ts '{"land":206}'      medians beside what was measured on real horses
// Centimetres and degrees that a thing goes to and fro in one stride; carries and face are how steep the neck stands and
// how far the nose is ahead of the plumb line, on the average of the stride. shuts is the most that a stifle turns in 1/60 s.
import {ridden} from '../shoot/scripted'
import {slope} from '../../web/horse/field-form'
import {seen,strides,travel,type Line} from './body'
import {St} from '../../content/ride-events'
export const real:Record<string,[number,number]>={poll:[17,28],nose:[26,42],carries:[18,26],face:[30,55],tips:[20,27],croup:[14,20],withers:[12,20],trunk:[8,14]}
export type Row={v:number,poll:number,nose:number,carries:number,face:number,tips:number,croup:number,withers:number,trunk:number,shuts:number}
export type Where='flat'|'uphill'|'downhill'|'tired'
const mean=(v:number[])=>v.reduce((x,y)=>x+y,0)/v.length,median=(v:number[])=>v.sort((x,y)=>x-y)[v.length>>1]
export async function gallop({land=206,seed=1,rider='good' as const,most=8}={}){
 const run=ridden({rider,seed,land,before:true,version:27}),s=run.s,look=await seen(run,{style:0}),rows={} as Record<Where,Row[]>
 const where=(t:number):Where|undefined=>{
  run.seek(t);const g=slope(run.course,s[1],s[2],s[3]);if(s[6]!==4||s[19]>=0||s[4]<9.5||s[St.Left]>=0&&s[St.Left]<3||Math.abs(s[32]*s[4]/9.81)>.25)return
  return s[St.Tank]<.50?g.up+g.down<.3?'tired':undefined:s[St.Tank]<.62?undefined:g.up>.5?'uphill':g.down>.5?'downhill':g.up+g.down<.1?'flat':undefined
 }
 for(let t=360;t<run.rec.ticks-90;){
  const kind=where(t);if(!kind||(rows[kind]?.length??0)>=most||[20,45,70,95].some(k=>where(t+k)!==kind)){t+=12;continue}
  const l:Line[]=[];for(let k=0;k<140;k+=2)l.push(look(t+k))
  const one=strides(l)[0];t+=140;if(!one)continue
  const on=(f:(q:Line)=>number)=>travel(one,f);let shuts=0;for(let i=1;i<one.length;i++)for(const k of [0,1])shuts=Math.max(shuts,Math.abs((one[i].stifles[k]-one[i-1].stifles[k]+540)%360-180))
  ;(rows[kind]??=[]).push({v:mean(one.map(q=>q.v)),poll:on(q=>q.poll),nose:on(q=>100*q.points.nose.y),carries:mean(one.map(q=>q.neck)),face:mean(one.map(q=>q.nose)),tips:on(q=>q.tips),croup:on(q=>q.croup),withers:on(q=>q.withers),trunk:on(q=>q.trunk),shuts})
 }
 return Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,{n:v.length,...Object.fromEntries(Object.keys(v[0]).map(f=>[f,median(v.map(r=>r[f as keyof Row]))]))}])) as Record<Where,Row&{n:number}>
}
if(process.argv[1]?.endsWith('gallop.ts')){
 const all=await gallop(JSON.parse(process.argv[2]??'{}'))
 for(const [k,r] of Object.entries(all))console.log(k.padEnd(9),Object.entries(r).map(([f,x])=>f+' '+x.toFixed(f==='n'?0:1)+(real[f]&&(x<real[f][0]||x>real[f][1])?'!':'')).join('  '))
 console.log('real     ',Object.entries(real).map(([f,[a,b]])=>f+' '+a+' to '+b).join('  '))
}
