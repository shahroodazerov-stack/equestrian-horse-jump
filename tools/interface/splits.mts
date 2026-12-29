// Where the time of a round goes, and where the rails fall. Scripted riders of
// three kinds ride every course of the tour and every jump-off, and what they
// did is kept in content/splits.json: for each course at which part of the
// whole time a good rider leaves the ground at each fence, and how often each
// fence falls. The gap to the leader and the three fences at the gate read it.
//
//   npx tsx tools/interface/splits.mts            with the newest riding, about three minutes
//   npx tsx tools/interface/splits.mts 23         with public/ride23.wasm
//   npx tsx tools/interface/splits.mts 23 24      24 rounds of each kind on each course
//   npx tsx tools/interface/splits.mts 23 24 try  writes nothing, only measures
//   ONLY=105 npx tsx tools/interface/splits.mts  only courses with that in their name, the rest of the table stays
//
// It also measures itself against rounds that did not go into the table, and
// prints how far off the times are and how many of the fallen rails were named.
import {fork} from 'node:child_process'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {neutral} from '../../content/horse'
import {coursesAt,stops} from '../../content/circuit'
import {dash,nightAt} from '../../content/drawn'
import {cut,shortened} from '../../content/jumpoff'
import type {Course} from '../../content/courses'
import {newest} from '../../web/riding-core'
import {deciders} from '../../web/interface/gate'
import {gatesOf,modelled,points,sharesOf} from '../../web/interface/splits'
import {skills} from '../riding/players'
import {entitled,round} from '../riding/round'
const root=fileURLToPath(new URL('../../',import.meta.url)),self=fileURLToPath(import.meta.url)
const version=Number(process.argv[2]||newest(0)),n=Number(process.argv[3]||18),dry=process.argv[4]==='try'
process.env.RIDE22??=root+`public/ride${version}.wasm`
if(!existsSync(process.env.RIDE22))throw Error('There is no '+process.env.RIDE22)
export function courses(){
 const all=new Map<string,Course>()
 // A course knows its ring by its place: without it the rider would turn at the rail of an ordinary field.
 stops.forEach((stop,site)=>{for(const bare of [...coursesAt(site),...[dash(site),nightAt(site)].flatMap(c=>c??[])])if(bare.mode===0||bare.mode===3){const c:Course={...bare,circuit:bare.circuit??{site,mount:0,sand:stop.sand}};all.set(c.id,c);if(shortened(c)){const j=cut(c);all.set(j.id,j)}}})
 return [...all.values()].filter(c=>new RegExp(process.env.ONLY??'').test(c.id))
}
const kinds=['beginner','good','near'] as const
type Kind=typeof kinds[number]
// One round: the clock at the take-off of each post, the whole time, and what fell.
type Went={kind:Kind,at:number[],time:number,done:boolean,clear:boolean,fell:number[]}
function went(c:Course,kind:Kind,seed:number):Went{
 const posts=gatesOf(c),tall=Math.round(100*Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h))),up=new Map<number,number>();let air=false
 const r=round(c,skills[kind],{seed,traits:{...neutral,...entitled(tall)},fast:c.mode===3||c.id.startsWith('challenge')?.45:0,act(s){const f=s[19]>=0;if(f&&!air)up.set(s[20],s[26]);air=f}})
 return {kind,time:r.time,done:r.status===1&&!r.stops,clear:r.status===1&&!r.faults,fell:r.fences.filter(f=>f.rail||f.wet).map(f=>f.i),at:posts.map(p=>p.num===Infinity?r.time:up.get(p.gate)??NaN)}
}
if(process.env.SPLITS_PART)process.once('message',({part,of,from,to}:{part:number,of:number,from:number,to:number})=>{
 const out=courses().flatMap((c,i)=>i%of===part?[[c.id,kinds.flatMap(k=>Array.from({length:to-from},(_,s)=>went(c,k,from+s)))] as const]:[])
 process.send!(out,()=>process.exit())
})
else{
 const ride=async(from:number,to:number)=>{const of=Number(process.env.JOBS??3);return new Map((await Promise.all(Array.from({length:of},(_,part)=>new Promise<[string,Went[]][]>((ok,no)=>{
  const p=fork(self,process.argv.slice(2),{execArgv:process.execArgv.length?process.execArgv:['--import','tsx'],env:{...process.env,SPLITS_PART:'1'}})
  p.once('message',m=>ok(m as [string,Went[]][]));p.once('error',no);p.once('exit',k=>k&&no(Error('Ended with '+k)))
  p.send({part,of,from,to})
 })))).flat())}
 const begun=Date.now(),list=courses(),half=Math.max(4,Math.round(n/2)),all=await ride(1,1+n+half)
 const mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),two=(x:number)=>Math.max(0,Math.min(1295,Math.round(x*1296))).toString(36).padStart(2,'0')
 const table:Record<string,[string,string]>=process.env.ONLY?JSON.parse(readFileSync(root+'content/splits.json','utf8')).courses:{},test=new Map<string,Went[]>()
 let rounds=0
 for(const c of list){
  const w=all.get(c.id)!,seeds=n+half,use=w.filter((_,i)=>i%seeds<n);test.set(c.id,w.filter((_,i)=>i%seeds>=n));rounds+=w.length
  // A leader is clear: the good riders who came home without a fault, and any other clear round if there are too few.
  const whole=(q:Went)=>q.at.every(Number.isFinite),clear=use.filter(q=>q.clear&&q.kind!=='beginner'&&whole(q)),good=clear.length>=4?clear:use.filter(q=>q.done&&q.kind!=='beginner'&&whole(q))
  if(good.length<2){console.log(c.id+': too few rounds came home, the times are worked out as before');continue}
  const share=gatesOf(c).slice(0,-1).map((_,i)=>mean(good.map(q=>q.at[i]/q.time)))
  // Each kind of rider counts the same, however much it knocks down.
  const jumps=c.g.map((g,i)=>g.k&&!g.alt?i:-1).filter(i=>i>=0),fall=jumps.map(i=>mean(kinds.map(k=>{const q=use.filter(r=>r.kind===k),all=mean(q.map(r=>r.fell.length));return all?mean(q.map(r=>+r.fell.includes(i)))/all:0})))
  const most=Math.max(...fall,.001)
  table[c.id]=[share.map(two).join(''),fall.map(f=>Math.round(f/most*35).toString(36)).join('')]
 }
 const text='{"riding":'+(process.env.ONLY?JSON.parse(readFileSync(root+'content/splits.json','utf8')).riding:version)+',"courses":{\n'+Object.entries(table).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n'
 if(!dry)writeFileSync(root+'content/splits.json',text)
 // Against rounds that are not in it.
 const seconds={old:[] as number[],now:[] as number[]},named={before:0,now:0,best:0,chance:0,rails:0},level:Record<string,number[]>={}
 for(const c of list){
  const made=table[c.id],posts=gatesOf(c),p=points(c),shares=made&&sharesOf(made[0]),old=modelled(c),jumps=c.g.map((g,i)=>g.k&&!g.alt?i:-1).filter(i=>i>=0)
  for(const q of test.get(c.id)!){
   (level[q.kind]??=[]).push(q.fell.length)
   if(q.clear&&q.at.every(Number.isFinite))for(const g of p){const i=posts.findIndex(k=>k.gate===g);seconds.old.push(Math.abs(q.at[i]-old[i]*q.time));seconds.now.push(Math.abs(q.at[i]-(shares?shares[i]:old[i])*q.time))}
  }
  const same=(i:number)=>c.g.map((g,k)=>g.num===c.g[i].num&&g.k?k:-1),inside=(set:number[],i:number)=>set.some(d=>same(d).includes(i))
  const before=deciders(c,3.6,3,'').map(d=>d.index),now=deciders(c,3.6,3,made?.[1]).map(d=>d.index),fell=test.get(c.id)!.flatMap(q=>q.fell)
  const nums=[...new Set(jumps.map(i=>c.g[i].num))],count=nums.map(k=>fell.filter(i=>c.g[i].num===k).length).sort((a,b)=>b-a)
  named.rails+=fell.length;for(const i of fell){named.before+=+inside(before,i);named.now+=+inside(now,i)}
  named.best+=count.slice(0,3).reduce((a,b)=>a+b,0);named.chance+=fell.length*3/nums.length
 }
 const high=(a:number[])=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*.95)]??0,of=(x:number)=>(100*x/named.rails).toFixed(0)+' %'
 console.log(`Riding ${version}: ${list.length} courses, ${rounds} rounds in ${((Date.now()-begun)/1000).toFixed(0)} s, ${dry?'nothing written':(text.length/1000).toFixed(1)+' kB in content/splits.json'}`)
 console.log(`The leader at a fence: ${mean(seconds.old).toFixed(2)} s off by the course alone (95 of 100 within ${high(seconds.old).toFixed(2)}), ${mean(seconds.now).toFixed(2)} s with the table (within ${high(seconds.now).toFixed(2)}), ${seconds.now.length} times measured`)
 console.log(`Of ${named.rails} fallen rails the three at the gate name ${of(named.now)}. Without the table ${of(named.before)}, any three ${of(named.chance)}, the best three afterwards ${of(named.best)}`)
 console.log('Rails in a round: '+kinds.map(k=>k+' '+mean(level[k]??[]).toFixed(1)).join(', '))
}
