// No two neighbours are built alike: heights and builds in a stand and on the great stair, few at
// the ends of the scale, and the same person for the card far away and the figure close by.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {invite} from '../../web/people/crowd-parties'
import {seatedKit} from '../../web/people/crowd-wardrobe'
import {reservation} from '../../web/seating'
import {girth,girthGL,stature,trousers} from '../../web/people/crowd-bodies'
import type {Person} from '../../web/crowd'

const steps=Array.from({length:1001},(_,i)=>i/1000),tall=steps.map(r=>1.74*stature(r))
assert(tall.every((h,i)=>!i||h>tall[i-1]));assert(tall[0]>1.5&&tall[0]<1.62&&tall[1000]>1.85&&tall[1000]<1.95,`${tall[0]} to ${tall[1000]}`)
// As with real people most are near the middle: half of them within five centimetres of it.
const middle=tall.filter(h=>Math.abs(h-tall[500])<.055).length/tall.length;assert(middle>.45&&middle<.75,`${middle}`)

const people:Person[]=[]
for(let b=0;b<4;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-1.5)*10.5-4.6+col*.614,yaw:-Math.PI/2,size:1,phase:(row*7.13+col*3.71+b)%6.283,shade:1})
for(const site of [1,5]){
 const guests=invite(people,visit(coursesAt(site)[0],site,0,stops[site].sand)).filter(g=>g.sheet==='seated'),grown=guests.filter(g=>!seatedKit[g.who!].includes('K'))
 const sizes=grown.map(g=>g.size),wide=grown.map(g=>girth(g.phase)),mean=(l:number[])=>l.reduce((a,b)=>a+b)/l.length,spread=(l:number[])=>Math.sqrt(mean(l.map(v=>(v-mean(l))**2)))
 console.log(stops[site].name,grown.length,'grown-ups, height',mean(sizes).toFixed(3),'+-',spread(sizes).toFixed(3),'width',mean(wide).toFixed(3),'+-',spread(wide).toFixed(3))
 assert(Math.abs(mean(sizes)-1)<.02&&spread(sizes)>.03&&spread(sizes)<.07);assert(Math.abs(mean(wide)-1)<.03&&spread(wide)>.03&&Math.max(...wide)<1.12&&Math.min(...wide)>.93)
 // Side by side hardly anybody has the same height, the same build and the same trousers.
 let same=0,next=0;for(const g of grown)for(const o of grown)if(o!==g&&Math.abs(o.y-g.y)<.1&&Math.hypot(o.x-g.x,o.z-g.z)<.75){next++;if(Math.abs(o.size-g.size)<.006&&Math.abs(girth(o.phase)-girth(g.phase))<.012&&Math.abs(trousers(o.phase)-trousers(g.phase))<.15)same++}
 assert(next>300&&same<next*.01,`${same} of ${next} neighbours are built alike`)
}
// The graphics card is asked with the same numbers.
for(const phase of [.2,1.7,4.9])assert(Math.abs(Function('fract','pow','return '+girthGL(String(phase)))((x:number)=>x-Math.floor(x),Math.pow)-girth(phase))<1e-9)
