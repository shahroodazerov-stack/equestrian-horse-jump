// The stand in the rain. Dry days stay as they are. In steady rain about a third
// sits under umbrellas, others in capes and hoods, a few have left. Under a roof
// nobody opens anything. If it begins during the ride they open one after the
// other, and the same second always finds the same stand.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {visit} from '../../content/circuit'
import {Gear,opening,rainOn,showerOf} from '../../web/people/crowd-rain'
import {crush,invite,type Guest} from '../../web/people/crowd-parties'
import {pale,warmth} from '../../web/people/crowd-wardrobe'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import type {Person} from '../../web/crowd'
import type {Course} from '../../content/courses'
import type {Conditions} from '../../web/light/conditions'

const people:Person[]=[],r=rand(9)
for(let b=0;b<7;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-3)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
for(let z=-35;z<35;z+=.7+1.6*r()*r())people.push({x:46.9,y:0,z,yaw:-Math.PI/2,size:1,phase:r()*6.283,shade:1,stand:true})
const on=(rain:number,wet:number,change?:Conditions['change'])=>{const c=visit(schooling,1,0,false);(c as Course&{conditions?:Conditions}).conditions={seed:7,hour:14,wet,rain,cloud:1,mist:.1,wind:[5,.6],...(change?{change}:{})};return c}
const stand=(c:Course,over:(p:Guest)=>boolean=()=>false)=>{const w=showerOf(c),l=invite(structuredClone(people),c,w?w.during?.45:.95:0);crush(l);return {w,list:w?rainOn(l,w,over):l}}
{
 // Dry: no shower, no gear, and nothing in a guest that rain would have put there.
 const c=on(0,0),{w,list}=stand(c);assert.equal(w,undefined);for(const g of list)assert(g.gear===undefined&&g.under===undefined&&g.wait===undefined)
 assert.deepEqual(stand(visit(schooling,1,0,false)).list,list,'A dry day changes who comes')
}
const cover=(l:Guest[])=>{const n=l.length,of=(...k:number[])=>l.filter(g=>g.gear!==undefined&&k.includes(g.gear)).length/n;return {n,under:of(Gear.umbrella)+l.filter(g=>g.under).length/n,cape:of(Gear.clear,Gear.cape),hood:of(Gear.hood),paper:of(Gear.paper)}}
{
 const drizzle=cover(stand(on(.18,.4)).list),steady=cover(stand(on(.5,.8)).list),burst=cover(stand(on(.95,1)).list),dry=stand(on(0,0)).list.length
 console.log({drizzle,steady,burst,dry})
 assert(drizzle.hood>.25&&drizzle.under<.15);assert(steady.under>.26&&steady.under<.50,'Under umbrellas: '+steady.under);assert(steady.cape>.05&&steady.paper>0);assert(burst.under>steady.under);assert(burst.n<steady.n&&steady.n<dry*1.02)
 const roof=stand(on(.95,1),()=>true).list;assert(roof.every(g=>!g.gear),'Somebody opens an umbrella under the roof')
 const same=stand(on(.5,.8)).list;assert.deepEqual(same,stand(on(.5,.8)).list,'The same rain finds another stand')
 // A row behind still sees something: never three umbrellas side by side.
 const up=same.filter(g=>g.gear===Gear.umbrella&&g.sheet==='seated');for(const g of up)assert(up.filter(q=>q!==g&&Math.abs(q.y-g.y)<.2&&Math.hypot(q.x-g.x,q.z-g.z)<1).length<=2,'A wall of umbrellas')
 const wool=same.filter(g=>warmth[g.sheet].includes(g.who!)&&pale(g.cloth)).length/same.length;assert(wool<.05,'Too many white jackets: '+wool)
}
{
 // Rain that begins during the ride.
 const {w,list}=stand(on(0,0,{from:60,to:72,rain:.6,cloud:1}));assert(w?.during);const own=list.filter(g=>g.gear===Gear.umbrella),open=(t:number)=>own.filter(g=>opening(w,g.wait!,t)>.5).length/own.length
 assert(own.length>10);assert.equal(open(w.from),0);assert(open(w.from+5)>.2&&open(w.from+5)<.8,'All at once: '+open(w.from+5));assert(open(w.from+11)>.98);assert.equal(open(w.from+5),open(w.from+5))
 // And stops again: down slowly.
 const dry=stand(on(.6,.7,{from:60,to:72,rain:0,cloud:.5})),his=dry.list.filter(g=>g.gear===Gear.umbrella),still=(t:number)=>his.filter(g=>opening(dry.w!,g.wait!,t)>.5).length/his.length
 assert(still(0)===1&&still(dry.w!.to+9)>.2&&still(dry.w!.to+9)<.9&&still(dry.w!.to+24)===0,'They stay open')
}
// On a wet day the shaders of the public are the dry ones with the lines of the umbrellas in front. A name that both use
// for something else makes no picture at all, and then the stand is empty in the rain and nowhere else.
{
 const [{rainGL},{readFileSync}]=await Promise.all([import('../../web/people/crowd-rain'),import('node:fs')])
 const made=[...rainGL.matchAll(/\b(?:float|vec[234]|void|mat[34])\s+(\w+)\s*\(/g)].map(m=>m[1]);assert(made.length>2,'Where are the lines of the rain?')
 for(const file of ['web/crowd.ts','web/people/crowd-figures.ts']){
  const names=[...readFileSync(file,'utf8').matchAll(/\b(?:uniform|varying|attribute)\s+(?:(?:high|medium|low)p\s+)?\w+\s+([\w\s,[\]]+);/g)].flatMap(m=>m[1].split(',').map(v=>v.trim().replace(/\[.*/,'')))
  assert(names.length>12,file+' has no uniforms');const twice=names.filter(n=>made.includes(n));assert.deepEqual(twice,[],file+' and the rain both use '+twice)
 }
}
