// The woods: Burghley has its share of each tree, and hardly a view without
// four different ones and a few dark evergreens. No trunk stands within twelve
// metres of the line over the last sixty metres before a fence.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {woods} from '../../web/wild'
import {clearings} from '../../web/nature/park'
import {biomes} from '../../web/wild-lands'
import {borrowed,palette} from '../../web/forest'
import {stops} from '../../content/circuit'

const read=(f:string)=>JSON.parse(readFileSync('public/trees/'+f,'utf8')) as Record<string,{art?:string}>,book={...read('trees.json'),...read('wild.json')},near=JSON.parse(readFileSync('public/trees/near/near.json','utf8')) as Record<string,{file?:string,sheet?:string}>
// What a rider tells apart: the kind of tree and its colour.
const look=(n:string)=>n.startsWith('pine')?'pine':n.startsWith('birch')?'birch':n.startsWith('beech')?'beech':n.endsWith('!')?'red maple':n.endsWith('+')?'green oak':n==='oak3'?'half-bare oak':n.startsWith('oak')?'oak':n.startsWith('maple')?'maple':n
let close=0
for(const c of trails)for(const low of [false,true]){
 const r=relief(c)!,plan=woods(r,clearings(r),[],low),tall=plan.filter(p=>p.kind!=='scrub');assert.ok(tall.length>(c.strand?20:60),c.land+' has woods: '+tall.length)
 // The run-up. Only the way that leads to the fence counts, not the one that comes back past it.
 for(const g of c.g.filter(g=>g.k>0)){
  let k=0,best=1e9;c.route.forEach((p,i)=>{const e=Math.hypot(p[0]-g.p[0],p[1]-g.p[1]);if(e<best){best=e;k=i}})
  let run=0;for(let i=k;i>0&&run<60;i--){const [x,v]=c.route[i];run+=Math.hypot(x-c.route[i-1][0],v-c.route[i-1][1]);for(const t of tall){const d=Math.hypot(t.x-x,-t.z-v);if(d<12){close++;assert.fail(`${c.land} fence ${g.num}: ${t.name??t.kind} ${d.toFixed(1)} m from the line`)}}}
 }
 // Every tree that is asked for has its picture, its built form and its place on the list of its landscape.
 const listed=new Set(Object.values(biomes[c.land!].woods).flat())
 for(const n of new Set(tall.map(t=>t.name).filter(n=>n) as string[])){
  const plain=n.replace(/!$/,'');assert.ok(book[plain],n+' has a picture');if(!n.startsWith('bamboo'))assert.ok(near[plain],n+' has a built form');assert.ok(listed.has(plain)||listed.has(n),`${n} is loaded with ${c.land}`)
 }
 // Cherry valley: white crowns with room between them, dark ones behind, a bough over the ride and a tree alone on a rise.
 if(c.land==='blossom'){
  const cherry=tall.filter(t=>t.name?.startsWith('cherry')),dark=tall.filter(t=>/^(spruce|pine)/.test(t.name??'')),share=cherry.length/tall.length;assert.ok(tall.every(t=>t.name),'every tree of the cherry valley has a name')
  assert.ok(share>.3&&share<.7,'cherries '+share);assert.ok(dark.length/tall.length>.25,'dark trees '+dark.length/tall.length)
  // The lead of a wood is what stands within sixty metres of the ride. There the cherries are the most.
  const front=tall.filter(t=>r.near(t.x,-t.z)<40),white=front.filter(t=>t.name!.startsWith('cherry')).length/front.length;assert.ok(white>.5,'cherries beside the ride '+white)
  // Bamboo keeps its picture and so it stays away from the lens.
  assert.ok(tall.every(t=>t.name!=='bamboo0'||r.near(t.x,-t.z)>40),'bamboo stands back')
  const tight=cherry.filter(a=>cherry.some(o=>o!==a&&Math.hypot(o.x-a.x,o.z-a.z)<4.4)).length/cherry.length;assert.ok(tight<.03,'crowns that grow into each other '+tight)
  const boughs=cherry.filter(t=>t.h>=12&&r.near(t.x,-t.z)<9.4),alone=cherry.filter(t=>t.h===11.4&&!tall.some(o=>o!==t&&Math.hypot(o.x-t.x,o.z-t.z)<12));assert.ok(boughs.length>=3,'boughs over the ride '+boughs.length);assert.ok(alone.length>=3,'trees alone on a rise '+alone.length)
  if(!low)console.log(`Cherry valley: ${tall.length} trees, cherries ${Math.round(100*share)} and dark ones ${Math.round(100*dark.length/tall.length)} of 100, beside the ride ${Math.round(100*white)}; ${boughs.length} boughs over the ride, ${alone.length} trees alone`)
 }
 if(c.land==='alps'){const spruce=tall.filter(t=>t.name?.startsWith('spruce')).length/tall.length;assert.ok(spruce>.6,'spruce in the alps '+spruce)}
 if(c.land!=='autumn'||low)continue
 const count=new Map<string,number>();for(const t of tall)count.set(look(t.name??'none'),(count.get(look(t.name??'none'))??0)+1)
 const share=(n:string)=>(count.get(n)??0)/tall.length;assert.ok(!count.has('none'),'every tree at Burghley has a name')
 const bounds:Record<string,readonly [number,number]>={pine:[.12,.34],birch:[.10,.30],beech:[.12,.38],oak:[.12,.40],'green oak':[.05,.20],'half-bare oak':[.03,.15],'red maple':[.02,.09],maple:[.03,.18]}
 for(const [n,[a,b]] of Object.entries(bounds))assert.ok(share(n)>=a&&share(n)<=b,`${n}: ${(100*share(n)).toFixed(1)} of 100`)
 let views=0,rich=0,dark=0;const seen:number[]=[]
 for(let i=0;i<c.route.length-20;i+=25){
  const [x,v]=c.route[i],[u,w]=c.route[i+12],l=Math.hypot(u-x,w-v)||1,dx=(u-x)/l,dv=(w-v)/l,kinds=new Map<string,number>()
  for(const t of tall){const ex=t.x-x,ev=-t.z-v,d=Math.hypot(ex,ev);if(d<6||d>260||(ex*dx+ev*dv)/d<.72)continue;kinds.set(look(t.name!),(kinds.get(look(t.name!))??0)+1)}
  views++;seen.push(kinds.size);if(kinds.size>=4)rich++;if((kinds.get('pine')??0)>=2)dark++
 }
 assert.ok(rich/views>.9,`four kinds of trees in ${rich} of ${views} views`);assert.ok(dark/views>.7,`evergreens in ${dark} of ${views} views`)
 // Beech keeps company, an oak in the open does not need it.
 const beech=tall.filter(t=>t.name!.startsWith('beech')),company=beech.filter(b=>beech.some(o=>o!==b&&Math.hypot(o.x-b.x,o.z-b.z)<16)).length/beech.length;assert.ok(company>.6,'beeches stand together '+company)
 const pine=tall.filter(t=>t.name!.startsWith('pine')),group=pine.filter(b=>pine.some(o=>o!==b&&Math.hypot(o.x-b.x,o.z-b.z)<16)).length/pine.length;assert.ok(group>.7,'pines stand in groups '+group)
 console.log('Burghley: '+[...count].sort((a,b)=>b[1]-a[1]).map(([n,k])=>`${n} ${Math.round(100*k/tall.length)}`).join(', ')+` of ${tall.length}; four kinds in ${Math.round(100*rich/views)} and evergreens in ${Math.round(100*dark/views)} of 100 views`)
}
// A tree is no heavier than the oaks and maples of the first round.
const size=(f:string)=>existsSync(f)?statSync(f).size:0,root='public/trees/',weigh=(n:string)=>size(`${root}${book[n].art??n}.webp`)+size(`${root}${book[n].art??n}-light.webp`)+size(`${root}near/${near[n].file??n}.bin`)
const most=Math.max(...['oak0','oak1','oak2','maple0','maple1','maple2'].map(weigh));for(const n of ['beech0','beech1','birch1','birch2','pine1','pine2','oak3','cherry0','cherry1','cherry2','spruce0','spruce1'])assert.ok(weigh(n)<=most*1.12,`${n}: ${weigh(n)>>10} KB, oaks and maples up to ${most>>10}`)
// Calgary and St. Gallen lie among spruces, whether a tree is planted by the town or by the park around the ring.
for(const [i,s] of stops.entries())if(s.city==='Calgary'||s.city==='St. Gallen')for(const site of [i,s.region==='alps'?'alps':'foothills'] as const){
 const set=palette(site,false),all=[...set.olive,...set.pine,...set.cypress];assert.ok(all.filter(n=>n.startsWith('spruce')).length>=5&&!all.some(n=>/^(fir|pine0)/.test(n)),s.city+' '+site+': '+all.join(' '));assert.ok(borrowed(s.region==='alps'?'alps':'foothills').includes('spruce1'),s.city+' loads its spruces')
}
assert.equal(close,0)
