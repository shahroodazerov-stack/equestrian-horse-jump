// By the hats one knows where one is. Every arena has its own, no hat is put on top of
// another, each is as large as the head below it, and in the hall in Paris nobody wears
// one at all. In Aachen, and only there, white handkerchiefs come out on the lap of honour.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schooling,type Course} from '../../content/courses'
import {floodlit,stops,visit} from '../../content/circuit'
import {hoist} from '../../web/hand-flags'
import {at,bare,hatsOf,line,size} from '../../web/people/crowd-hats'
import {linenOf} from '../../web/people/crowd-linen'
import {feel,inTheWave,olaPace,prizes,stakeOf,told} from '../../web/people/crowd-mood'
import {unpack,unit,type Shape} from '../../web/people/crowd-pack'
import {invite,pairFrom,type Guest} from '../../web/people/crowd-parties'
import {placeOf} from '../../web/people/crowd-wardrobe'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import type {Person} from '../../web/crowd'
import type {Bay} from '../../web/terrace'
import * as T from 'three'

const people:Person[]=[],r=rand(5)
for(let b=0;b<7;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-3)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
for(let z=-35;z<35;z+=.7+1.6*r()*r())people.push({x:46.9,y:0,z,yaw:-Math.PI/2,size:1,phase:r()*6.283,shade:1,stand:true})
const on=(site:number,night=false)=>visit(schooling,site,0,false,night),site=(city:string)=>stops.findIndex(s=>s.city===city),guests=(c:Course)=>invite(structuredClone(people),c,0)
{
 const table:string[]=[]
 for(let i=0;i<stops.length;i++){
  const c=on(i),list=guests(c),{kinds,worn}=hatsOf(list,c),share=worn.length/list.length;assert(kinds.length<=2)
  table.push(stops[i].city+' '+kinds.map((k,n)=>k+' '+(100*worn.filter(w=>w.kind===n).length/list.length).toFixed(0)+'%').join(', '))
  assert.equal(new Set(worn.map(w=>w.guest)).size,worn.length,'Two hats on one head in '+stops[i].city)
  for(const {guest:g} of worn)assert(bare[g.sheet].includes(g.who!)&&!g.gear&&!(g.sheet==='rail'&&g.who!>=pairFrom))
  // The card shows them too: no more than half of a stand wear a hat of this kind.
  assert(share<.5,stops[i].city+' '+share);assert.deepEqual(hatsOf(guests(c),c).worn.length,worn.length)
 }
 console.log(table.join(' | '))
 const share=(city:string,kind:string,night=false)=>{const c=on(site(city),night),l=guests(c),{kinds,worn}=hatsOf(l,c);return worn.filter(w=>kinds[w.kind]===kind).length/l.length}
 // One in thirteen on the bank in a photograph of the September show.
assert(share('Calgary','stetson')>.05,'Calgary without white felt');assert(share('New York','cap')>.16);assert(share('Tokyo','cap')<.08)
 assert.equal(hatsOf(guests(on(site('Paris'))),on(site('Paris'))).worn.length,0,'A hat in the Grand Palais')
 for(const [i,s] of stops.entries())if(floodlit(i))assert.equal(share(s.city,'visor',true),0,'Somebody shades their eyes from the floodlights in '+s.city)
}
{
 // A hat has no gap between crown and brim, and its brim stands out all round, or of a cap in front only.
 for(const kind of ['cap','visor','bucket','stetson','sombrero','boater','panama'] as const)for(let q=0;q<6.28;q+=.4){
  const a=at(kind,line-1e-6,q),b=at(kind,line+1e-6,q),rim=at(kind,1,q),out=Math.hypot(rim[0]-b[0],rim[2]-b[2]);assert(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.006,kind+' is torn at '+q)
  if(kind==='cap'||kind==='visor')assert(q<.3||q>6?out>.06:Math.cos(q)<.3?out<.01:true,kind+' '+q+' '+out);else assert(out>.03,kind+' '+q+' '+out)
 }
}
{
 // The size of each hat is that of the head: hardly any hair of these figures lies outside a cap.
 const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer),shapes=new Map([...pack.people.values()].map(p=>[p.key,p.shape as Shape]))
 for(const sheet of ['seated','standing','rail'] as const)for(const who of bare[sheet]){
  const s=shapes.get(sheet+who);if(!s)continue
  const k=size[sheet][who],J=s.joints;let all=0,out=0
  for(let i=0;i<s.n;i++){
   if(s.skin[i*8]!==5||s.skin[i*8+4]<128)continue
   const [x,y,z]=[0,1,2].map(e=>(s.position[i*4+e]/unit-J[15+e])/k),[mx,band]=at('cap',line,Math.PI/2);if(y<band+.012)continue;all++
   // Outwards along the same direction the cap must be further from the middle.
   const q=Math.atan2(z/.096,(x-mx)/.113);let r=0;for(let t=0;t<line;t+=.01){const p=at('cap',t,q);if(p[1]<y){r=Math.hypot(p[0]-mx,p[2]);break}}
   if(Math.hypot(x-mx,z)>r+.004)out++
  }
  assert(out/Math.max(1,all)<.10,sheet+who+': '+(100*out/all).toFixed(0)+' % of the hair comes through the cap')
 }
}
{
 // Handkerchiefs in Aachen and only there. Elsewhere scarves go up in some places and a telephone in all, each of
 // them with somebody who has a hand for it, and never so many that they are all one sees.
 for(let i=0;i<stops.length;i++){
  const c=on(i),all=guests(c),held=linenOf(all,c),n=(k:string)=>held.filter(o=>o.kind===k).length/people.length
  if(stops[i].city==='Aachen'){assert(n('linen')>.4&&!n('scarf'),'Few handkerchiefs: '+n('linen'));continue}
  assert.equal(n('linen'),0,stops[i].city);assert(n('scarf')<.14&&n('phone')>.01&&n('phone')<.08,stops[i].city+' '+n('scarf')+' '+n('phone'));assert(held.every(o=>o.guest.who!%2===(o.kind==='phone'?1:0)))
  if(stops[i].city==='Paris')assert(n('scarf')>.04)
 }
 assert.equal(linenOf(guests(on(site('Paris'))),{...on(site('Paris')),home:true} as never).length,0)
}
{
 // In Rio nearly all flags are those of Brazil, and in Tokyo nobody is as loud.
 const bays=():Bay[]=>[{x:0,z:0,people:Array.from({length:60},(_,i)=>({x:i,y:2,z:0,yaw:0,size:1,width:1,kind:0,shirt:0,phase:i*.7,lean:0,shade:1,row:0,team:[5,0,1,5,2][i%5],grip:new T.Vector3(i,3,0)}))}]
 const home=(city:string)=>{const b=bays();hoist(b,on(site(city)));return b[0].people.filter(p=>p.team===5).length/60}
 assert(home('Rio de Janeiro')>.85);assert(home('New York')>.7);assert(home('Paris')<.45)
 const warm=(city:string)=>placeOf(on(site(city))).heart??1;assert(warm('New York')>1&&warm('Tokyo')<.8);assert(stakeOf(on(site('Tokyo')))<stakeOf(on(site('New York'))))
}
{
 // The wave: it needs twelve seconds for one round, nobody is up for longer than two of them, and only where people do that.
 const crowd=Array.from({length:720},(_,i)=>({x:50*Math.cos(i/720*2*Math.PI),z:60*Math.sin(i/720*2*Math.PI),phase:i*1.7})),up=(o:number)=>crowd.map(g=>inTheWave(o,g))
 for(const o of [0,.3,2.71]){const n=up(o).filter(w=>w>.5).length/crowd.length;assert(n>.03&&n<.10,'Up at once: '+n);up(o).forEach((w,i)=>assert(Math.abs(w-inTheWave(o+1,crowd[i]))<1e-6))}
 for(const g of crowd.slice(0,40)){let n=0;for(let t=0;t<12;t+=.05)if(inTheWave(t*olaPace,g)>.05)n++;assert(n*.05>.6&&n*.05<2)}
 assert.equal(up(-1).some(w=>w>0),false)
 const mood=(city:string,age:number)=>{const c=on(site(city)),s=new Float32Array(160),was=told.scene;told.scene=()=>({what:'prizes',age});try{return feel(c).read(s)}finally{told.scene=was}}
 assert(mood('Mexico City',prizes.lap+6).ola>0);assert.equal(mood('Mexico City',prizes.lap-2).ola,-1);assert(mood('New York',prizes.lap+6).ola<0)
 // For the lap they sit down again, except in Aachen, where they say goodbye.
 for(const city of ['Mexico City','New York','Paris'])assert(mood(city,prizes.lap+6).sits>5&&mood(city,prizes.lap-2).sits<0,city);assert(mood('Aachen',prizes.lap+6).sits<0)
}
