// What the public wears close up: half of a stand has a pattern, hardly anybody the same as
// the one beside them, the card far away has the mean colour of the figure close by, and
// whoever is in uniform stays in it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {reservation} from '../../web/seating'
import {invite} from '../../web/people/crowd-parties'
import {Weave,meanCloth,weave} from '../../web/people/crowd-cloth'
import {dressOf,indoors,seatedKit} from '../../web/people/crowd-wardrobe'
import type {Person} from '../../web/crowd'

const people:Person[]=[]
for(let b=0;b<4;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-1.5)*10.5-4.6+col*.614,yaw:-Math.PI/2,size:1,phase:(row*7.13+col*3.71+b)%6.283,shade:1})
const tone=new T.Color(),rgb=(c:number)=>[c>>16,c>>8&255,c&255],light=(c:number)=>{const [r,g,b]=tone.setHex(c).toArray();return .2126*r+.7152*g+.0722*b}
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site)[0],site,0,stops[site].sand),guests=invite(people,c),plain=structuredClone(guests),name=stops[site].name;weave(guests,dressOf(c))
 const worn=guests.filter(g=>g.weave),share=worn.length/guests.length;assert(share>.25&&share<.62,`${name}: ${(100*share).toFixed(0)}% wear a pattern`)
 const kinds=new Set(worn.map(g=>g.weave));assert(kinds.size>=7,`${name}: ${kinds.size} patterns`)
 for(const g of worn){
  const both=rgb(meanCloth(g)),a=rgb(g.cloth),b=rgb(g.alt!);both.forEach((v,i)=>assert(v>=Math.min(a[i],b[i])-1&&v<=Math.max(a[i],b[i])+1,name+': a mean outside of its two colours'))
  assert(g.cloth!==g.alt,name+': a pattern in one colour')
 }
 // The stand becomes no brighter by it, for it is the background. Where all wear black, a little.
 const mean=(list:typeof guests)=>list.reduce((n,g)=>n+light(meanCloth(g)),0)/list.length;assert(mean(guests)<Math.max(mean(plain)*1.1,.17),`${name}: ${mean(guests).toFixed(3)} after ${mean(plain).toFixed(3)}`)
 // The same again, and once dressed they are not dressed a second time.
 const twice=structuredClone(plain);weave(twice,dressOf(c));assert.deepEqual(twice,guests);weave(guests,dressOf(c));assert.deepEqual(twice,guests)
 // Side by side two people seldom wear the same.
 let same=0,next=0;for(const g of worn)for(const o of worn)if(o!==g&&Math.abs(o.y-g.y)<.1&&Math.hypot(o.x-g.x,o.z-g.z)<.7){next++;if(o.weave===g.weave&&o.cloth===g.cloth&&o.alt===g.alt)same++}
 // One pair more or less is chance where only a few dozen sit that near.
    assert(same<=1+next*.04,`${name}: ${same} of ${next} neighbours wear the same`)
 // Nobody has a straw hat under a roof.
 if(indoors(c))for(const g of guests)if(g.sheet==='seated')assert(!seatedKit[g.who!].includes('h')&&g.who!==2&&g.who!==34,`${name}: a hat for the sun, ${seatedKit[g.who!]}`)
 console.log(name.padEnd(14),`${(100*share).toFixed(0)}% in patterns`,Object.entries(Weave).map(([k,v])=>k+' '+worn.filter(g=>g.weave===v).length).slice(1).join(', '))
}
// Uniforms stay as they are.
const crew=[{...invite(people,visit(coursesAt(5)[0],5,0,true))[0],job:'hand' as const,cloth:0xd2c7ab}],was=structuredClone(crew);weave(crew,dressOf(visit(coursesAt(5)[0],5,0,true)));assert.deepEqual(crew,was)
