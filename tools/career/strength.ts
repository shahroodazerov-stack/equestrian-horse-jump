// Whole fields at every strength: clear first rounds at each height beside
// those of real sport, and how fast the winners are.
//
//   npx tsx tools/career/strength.ts            the fields at 0, 20, 50, 80, 100 and 110
//   npx tsx tools/career/strength.ts even       where the same three rounds end up at every strength
//   npx tsx tools/career/strength.ts old        which numbers feel like Forgiving, True to life and Hard
//
// The old settings are kept here as they were measured with 0.12.0 on
// 23 December 2026: share of clear first rounds and metres a second of the
// winner, over the same 1,686 classes of three worlds.
import {pathToFileURL} from 'node:url'
import {calendar,places} from '../../content/season-plan'
import {field,real,sport,strongest} from '../../content/strength'
import {classes,courseOf,sheets,standings} from '../../web/contest'
import {lineups,people,ranking,stamp} from '../../web/rivals'

export type Seen={classes:number,starters:number,clear:number,out:number,speed:number,off:number,twice:number}
// By height and by kind of class. Finals, team classes and the consolation class are left out, their
// fields are chosen in another way.
export function measure(level:number,seeds:readonly number[]=[3,11,29]):Map<string,Seen>{
 const out=new Map<string,Seen>(),add=(key:string,f:(q:Seen)=>void)=>{let q=out.get(key);if(!q)out.set(key,q={classes:0,starters:0,clear:0,out:0,speed:0,off:0,twice:0});f(q)}
 for(const seed of seeds){
  const w=people(seed)
  for(const s of calendar(1)){
   if(places[s.place].land)continue
   const line=lineups(w,seed,1,s.week,ranking(w,stamp(1,s.week)))[s.id]
   for(const [i,k] of classes(s).entries()){
    if(k.final||k.back||['championship','bars','nations','derby'].includes(k.kind))continue
    const {rows}=sheets(w,s,1,k,i,line,seed,0,level),first=standings(k,rows)[0].row.r,stage=first.length-1,off=rows.filter(r=>r.r[1])
    for(const key of ['all',String(k.tall),k.kind+' '+k.tall])add(key,q=>{
     q.classes++;q.starters+=rows.length;q.clear+=rows.filter(r=>!r.r[0][0]&&!r.r[0][2]).length;q.out+=rows.filter(r=>r.r[0][2]).length
     q.speed+=courseOf(s,1,k,stage).len/first[stage][1];q.off+=off.length;q.twice+=off.filter(r=>!r.r[1][0]&&!r.r[1][2]).length})
   }
  }
 }
 return out
}
export const share=(q:Seen)=>q.clear/q.starters,speed=(q:Seen)=>q.speed/q.classes
// Measured with the rules of 0.12.0, all classes together: clear rounds and
// metres a second of the winner.
export const old=[{name:'Forgiving',clear:.3433,speed:6.2329},{name:'True to life',clear:.4134,speed:6.3619},{name:'Hard',clear:.5130,speed:6.5107}] as const
// The place of the same rounds in the same classes with a jump-off, at every
// strength: clear twice at the pace of an average jump-off at 100, clear and then a
// rail, and four faults. The step from one number to the next should be the same
// everywhere.
export const same=[{name:'clear twice',off:[0,6.3]},{name:'clear, then a rail',off:[4,6.3]},{name:'four faults'}] as const
export function placesAt(level:number,seeds:readonly number[]=[3,11,29]):{place:number,won:number}[]{
 const out=same.map(()=>[] as number[])
 for(const seed of seeds){
  const w=people(seed)
  for(const s of calendar(1)){
   if(places[s.place].land)continue
   const line=lineups(w,seed,1,s.week,ranking(w,stamp(1,s.week)))[s.id]
   for(const [i,k] of classes(s).entries()){
    if(k.kind!=='grandprix'&&k.kind!=='jumpoff')continue
    const {rows}=sheets(w,s,1,k,i,line,seed,0,level),t=courseOf(s,1,k,0).len/5.85,off=courseOf(s,1,k,1).len
    for(const [q,o] of same.entries())out[q].push(standings(k,[...rows,{id:0,h:'',r:'off' in o?[[0,t,0],[o.off[0],Math.round(off/o.off[1]*100)/100,0]]:[[4,t,0]]}]).find(b=>!b.row.id)!.place)
   }
  }
 }
 return out.map(a=>({place:a.reduce((x,y)=>x+y,0)/a.length,won:a.filter(n=>n===1).length/a.length}))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv[2]==='old'){
  // Both measures in their own spread, so that neither speaks louder.
  const all=Array.from({length:31},(_,i)=>{const n=strongest-i*1.5,q=measure(n,[3]).get('all')!;return {n,clear:share(q),speed:speed(q)}})
  for(const o of old){
   const by=(k:'clear'|'speed')=>[...all].sort((a,b)=>Math.abs(a[k]-o[k])-Math.abs(b[k]-o[k]))[0].n,both=[...all].sort((a,b)=>Math.hypot((a.clear-o.clear)/.1,(a.speed-o.speed)/.14)-Math.hypot((b.clear-o.clear)/.1,(b.speed-o.speed)/.14))[0].n
   console.log(o.name.padEnd(14),'clear like',by('clear'),' speed like',by('speed'),' both',both)
  }
 }else if(process.argv[2]==='even'){
  console.log('Mean place, and how often it wins\n'+''.padEnd(18)+same.map(q=>q.name.padStart(22)).join(''))
  for(let n=0;n<=strongest;n+=10){const f=field(n);console.log(String(n).padStart(4)+(f.rails.toFixed(2)+' '+f.pace.toFixed(3)).padStart(14)+placesAt(n,[3,11]).map(q=>(q.place.toFixed(1)+(Math.round(100*q.won)+'%').padStart(6)).padStart(22)).join(''))}
 }else{
  const levels=[0,20,50,80,100,110],all=levels.map(n=>measure(n,[3,11]))
  console.log(''.padEnd(15)+'real'.padStart(6)+levels.map(n=>String(n).padStart(15)).join('')+'\nrails, pace'.padEnd(22)+levels.map(n=>{const f=field(n);return (f.rails.toFixed(2)+' '+f.pace.toFixed(3)).padStart(15)}).join(''))
  for(const key of [...all[0].keys()].sort((a,b)=>Number(/\d+$/.exec(a)??0)-Number(/\d+$/.exec(b)??0)||a.length-b.length))console.log(key.padEnd(15)+(sport[+key]?Math.round(100*sport[+key])+'%':'').padStart(6)+all.map(m=>{const q=m.get(key)!;return `${(100*share(q)).toFixed(0)}% ${speed(q).toFixed(2)} ${q.off?(q.off/q.classes).toFixed(1):''}`.padStart(15)}).join(''))
  console.log(`At ${real}: clear first rounds, metres a second of the winner, starters in the jump-off.`)
 }
}
