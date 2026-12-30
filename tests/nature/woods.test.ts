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
import {borrowed,built,palette} from '../../web/forest'
import {rowAt,widened,type Spot} from '../../web/lavender'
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
  const boughs=cherry.filter(t=>t.h>=12&&r.near(t.x,-t.z)<9.4),alone=cherry.filter(t=>Math.abs(t.h-11.4)<1e-5&&!tall.some(o=>o!==t&&Math.hypot(o.x-t.x,o.z-t.z)<12));assert.ok(boughs.length>=3,'boughs over the ride '+boughs.length);assert.ok(alone.length>=3,'trees alone on a rise '+alone.length)
  if(!low)console.log(`Cherry valley: ${tall.length} trees, cherries ${Math.round(100*share)} and dark ones ${Math.round(100*dark.length/tall.length)} of 100, beside the ride ${Math.round(100*white)}; ${boughs.length} boughs over the ride, ${alone.length} trees alone`)
 }
 // The Alban hills: olives, cypresses and umbrella pines and nothing from further north beside the ride, an old
 // olive over it several times, avenues that lead up, and no lavender on the way itself.
 if(c.land==='lavender'){
  const front=tall.filter(t=>r.near(t.x,-t.z)<60),of=(k:string)=>front.filter(t=>t.name?.startsWith(k)).length/front.length;assert.ok(tall.every(t=>t.name),'every tree of the Alban hills has a name')
  assert.ok(of('olive')>.25,'olives '+of('olive'));assert.ok(of('cypress')>.15,'cypresses '+of('cypress'));assert.ok(of('stone')>.10,'umbrella pines '+of('stone'));assert.ok(of('leaf')<.05,'trees of the north beside the ride '+of('leaf'))
  const over=tall.filter(t=>t.name==='olive2'&&Math.abs(t.h-8.4)<1e-5&&r.near(t.x,-t.z)<7.4).length,alone=tall.filter(t=>t.name==='stone2'&&t.h===16.5).length;assert.ok(over>=5,'old olives over the ride '+over);assert.ok(alone>=4,'umbrella pines alone on a rise '+alone)
  // One field, laid beside a straight piece of the ride.
  const i=Math.round(c.route.length*.3),[x0,v0]=c.route[i],[x1,v1]=c.route[i+8],n=Math.hypot(x1-x0,v1-v0),cs=(x1-x0)/n,sn=(v1-v0)/n,f={x:x0-sn*30,v:v0+cs*30,c:cs,s:sn,w:17,l:30},keep=[{x:f.x,v:f.v,r:f.w+2}] as Spot[],[g]=widened(r,[f],keep)
  assert.ok(Math.abs(g.w-19.2)<.01&&Math.hypot(g.x-x0,g.v-v0)<Math.hypot(f.x-x0,f.v-v0),'the field comes nearer to the ride');assert.ok(keep.every(k=>k.field),'an avenue may cross a field')
  let plants=0,gaps=0;for(let a=-g.l+.5;a<g.l;a+=.4){const at=rowAt([g],g.x+a*g.c,g.v+a*g.s);assert.ok(at,'a row in the middle of the field');at[2]?plants++:gaps++}
  assert.ok(gaps/(plants+gaps)<.16,'gaps in a row '+gaps/(plants+gaps));assert.equal(rowAt([g],g.x+1e3,g.v),undefined)
  if(!low)console.log(`Alban hills: ${tall.length} trees; beside the ride olives ${Math.round(100*of('olive'))}, cypresses ${Math.round(100*of('cypress'))}, umbrella pines ${Math.round(100*of('stone'))} of 100; ${over} olives over the ride`)
 }
 // The Atlantic forest: storeys. Giants stand out above a roof of lesser trees, palms push through, and nothing from the old scans is left.
 if(c.land==='jungle'){
  const deep=tall.filter(t=>r.near(t.x,-t.z)<120),of=(k:RegExp)=>deep.filter(t=>k.test(t.name??'')).length/deep.length,giants=of(/^giant[23]/),shade=of(/^giant4/),palms=of(/^palm3/)
  assert.ok(giants>.15&&giants<.45,'giants '+giants);assert.ok(shade>.30,'trees of the shade '+shade);assert.ok(palms>.08&&palms<.35,'palms '+palms);assert.ok(!tall.some(t=>/^(giant[01]|thicket|palm[012])/.test(t.name??'')),'no tree from the first bake')
  const lone=tall.filter(t=>t.name==='giant2'&&t.h===37).length;assert.ok(lone>=4,'giants one can ride up to '+lone)
  if(!low)console.log(`Atlantic forest: ${tall.length} trees, giants ${Math.round(100*giants)}, shade ${Math.round(100*shade)}, palms ${Math.round(100*palms)} of 100; ${lone} giants beside the ride`)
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
const most=Math.max(...['oak0','oak1','oak2','maple0','maple1','maple2'].map(weigh));for(const n of ['beech0','beech1','birch1','birch2','pine1','pine2','oak3','cherry0','cherry1','cherry2','spruce0','spruce1','olive2','olive3','cypress2','cypress3','stone2','stone3','giant2','giant3','giant4','palm3'])assert.ok(weigh(n)<=most*1.12,`${n}: ${weigh(n)>>10} KB, oaks and maples up to ${most>>10}`)
// Every tree that was grown twig by twig is also shown so from close by. The cypresses of Athens had been left out: a picture, even from six metres.
// The young limes of Versailles stay a picture on purpose: nobody comes nearer than twenty metres, and from there their built form is the coarser one.
for(const n of Object.keys(near))if(!n.startsWith('lime'))assert.ok(built.test(n),n+' has a built form that nobody would see')
// Calgary and St. Gallen lie among spruces, whether a tree is planted by the town or by the park around the ring.
for(const [i,s] of stops.entries())if(s.city==='Calgary'||s.city==='St. Gallen')for(const site of [i,s.region==='alps'?'alps':'foothills'] as const){
 const set=palette(site,false),all=[...set.olive,...set.pine,...set.cypress];assert.ok(all.filter(n=>n.startsWith('spruce')).length>=5&&!all.some(n=>/^(fir|pine0)/.test(n)),s.city+' '+site+': '+all.join(' '));assert.ok(borrowed(s.region==='alps'?'alps':'foothills').includes('spruce1'),s.city+' loads its spruces')
}
assert.equal(close,0)
