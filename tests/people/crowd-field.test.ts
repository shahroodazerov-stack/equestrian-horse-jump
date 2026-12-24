// The public on every cross-country course: somebody at each fence, a crowd at
// the famous ones, and nobody where a horse gallops, takes off or lands.
import assert from 'node:assert/strict'
import {trails,inWater} from '../../content/country'
import {xc} from '../../content/courses'
import {across,famous,fences,fieldPeople,onTheLine,track} from '../../web/people/crowd-field'
import {ropeOffset} from '../../web/banks'
import {heightOn} from '../../web/wild-relief'

for(const c of [xc,...trails]){
 const t0=performance.now(),field=fieldPeople(c),ms=performance.now()-t0,near=track(c),name=c.land??'attica'
 assert.deepEqual(fieldPeople(c),field,`${name}: a second visit found other people`)
 let closest=99
 for(const p of [...field.people,...field.things]){
  const v=-p.z,d=near(p.x,v);closest=Math.min(closest,d)
  assert(d>5.6,`${name}: somebody stands ${d.toFixed(1)} m from the track`)
  assert(!inWater(c,p.x,v),`${name}: somebody stands in the water`)
  // Nobody and nothing in front of a fence or behind it, between the ropes.
  for(const g of c.g){const [x,z]=across(g,p.x,v);assert(!(z<26&&z>-21&&Math.abs(x)<(g.k?ropeOffset(c,g):6)),`${name}: somebody stands in the way at fence ${g.num}: ${x.toFixed(1)}, ${z.toFixed(1)}`)}
 }
 for(const p of field.people)assert(p.y-heightOn(c,p.x,-p.z)>-.01&&p.y-heightOn(c,p.x,-p.z)<1.5,`${name}: feet off the ground`)
 // Shoulders are the only place where two may be in one.
 const cells=new Map<string,number[][]>();let tight=0
 for(const p of field.people){const k=Math.floor(p.x)+','+Math.floor(p.z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells.get((Math.floor(p.x)+a)+','+(Math.floor(p.z)+b))??[])if(Math.abs(q[1]-p.y)<.4&&Math.hypot(q[0]-p.x,q[2]-p.z)<.36)tight++;const l=cells.get(k);if(l)l.push([p.x,p.y,p.z]);else cells.set(k,[[p.x,p.y,p.z]])}
 assert(tight<field.people.length*.01,`${name}: ${tight} people stand in each other`)
 const counts=fences(c).map(g=>({g,n:field.people.filter(p=>{const [x,z]=across(g,p.x,-p.z);return Math.abs(x)<ropeOffset(c,g)+9&&z<30&&z>-26}).length}))
 for(const {g,n} of counts){assert(n>=12,`${name}: only ${n} at fence ${g.num}`)}
 const mean=(f:boolean)=>{const l=counts.filter(q=>famous(c,q.g)===f);return l.reduce((a,q)=>a+q.n,0)/l.length}
 assert(mean(true)>mean(false)*1.2,`${name}: no more at the water and the last fence than elsewhere`)
 const way=field.people.filter(p=>c.g.every(g=>Math.hypot(g.p[0]-p.x,g.p[1]+p.z)>26)).length
 assert(way>40,`${name}: nobody between the fences`)
 assert(!field.people.some(p=>onTheLine(c,p.x,-p.z)))
 const kinds=field.things.reduce((a,t)=>(a[t.kind]=(a[t.kind]??0)+1,a),{} as Record<string,number>)
 for(const k of ['dog','sits','terrier','chair','stick','rug','pram','bale'])assert(kinds[k]>0,`${name}: no ${k}`)
 console.log(name.padEnd(10),field.people.length,'people, a fence',mean(false).toFixed(0),'the famous',mean(true).toFixed(0),'fewest',Math.min(...counts.map(q=>q.n)),'on the way',way,'closest',closest.toFixed(1),'m',JSON.stringify(kinds),Math.round(ms)+' ms')
}
