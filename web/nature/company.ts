// NO TEN SECONDS ALONE. What flies past the stirrup is what makes a gallop fast: bracken at his knee, a bough over his hat,
// barley that he parts. All of it is soft or hangs high, so it may come nearer than anything solid. It comes in gusts: a few
// stems, a thick place, and out again; then a gap with a view; then the next, of something else and on the other hand.
// `gusts` says what each land has, the ride decides where: never before a fence, never in water, never where he swings out.
// What is still empty after that for more than `most` metres gets a small group of its own, the longest stretch first.
// All of a land is one call to the card (batch.ts); it bends in the wind and away from him by the wake of his ride (wake.ts).
import * as T from 'three'
import {shadowOnly} from '../view/shadow-only'
import {picture} from '../view/textures'
import {due} from '../cells'
import {sheet as twigSheet} from '../near-trees'
import {herbSheets} from '../flora'
import {rand} from '../mesh'
import {noise,smooth,type Relief} from '../wild-relief'
import {wake,wakeShader} from '../wake'
import {Pieces,type Form} from './batch'
import {edges,crisp,dissolve} from './edges'
import {breath,windShader} from './wind'
import {above} from './ashore'
import {lanes} from './lanes'
import {wayOf} from './progress'
import {clearOf,grownOf,hides,riddenSpots,roomsOf,sightsOf} from './rooms'
import {views} from './close'
import {inStream} from './streams'
import {kinds,lands,shape} from './company-shapes'
import {shedding} from './company-air'
import {twigs} from './boughs'

// His side is .45 m beside the middle of the horse, and three metres from there is what he feels go by.
export const side=.45,arm=3+side,most=62
type Gust={name:string,
 // Where: in the sun, under trees, in a great view (then nothing is higher than his boot), or only where nothing else can stand.
 in:'open'|'wood'|'view'|'set'
 // Which plants, and how large a share. The first of them stand in front.
 of:readonly (readonly [kind:string,share:number])[]
 over?:readonly (readonly [kind:string,many:number])[]
 share?:number,long?:readonly [number,number],both?:number}
export const gusts:Record<string,readonly Gust[]>={
 alps:[
  {name:'Fireweed',in:'open',of:[['lupin',.5],['fireweed',1.4],['willow',.35]],share:1.2},
  {name:'Cow parsnip in the wet',in:'open',of:[['parsnip',1.1],['willow',.5],['lupin',.3]]},
  {name:'Beargrass',in:'open',of:[['beargrass',1.2],['lupin',.8]]},
  {name:'Young aspens',in:'open',of:[['fireweed',.7],['lady',.3],['aspen',.9]],share:1.1},
  {name:'Lupins under the mountain',in:'view',of:[['lupin',1.3],['lady',.2]]},
  {name:'Beargrass in the light of the wood',in:'wood',of:[['lady',1],['beargrass',.7],['willow',.4]]},
  {name:'Cow parsnip in the lane',in:'wood',of:[['lady',.9],['parsnip',.6],['aspen',.5]],long:[20,32]},
  {name:'One aspen',in:'set',of:[['lady',1]],over:[['aspenbow',1]]}],
 jungle:[
  {name:'Lobster claws',in:'open',of:[['heliconia',1.4],['window',.7]],share:1.2},
  {name:'Bananas over the ditch',in:'open',of:[['window',.6],['banana',1],['heliconia',.4]],share:1.2},
  {name:'Under the quaresmeira',in:'open',of:[['treefern',.7],['glory',.9],['heliconia',.5]],long:[18,30],share:1.1},
  {name:'Tree ferns',in:'open',of:[['treefern',1],['window',.8]],long:[18,32],share:1.2},
  {name:'Ferns of the ledge',in:'view',of:[['lady',1.2],['window',.4]]},
  {name:'Wet leaves',in:'wood',of:[['window',1],['treefern',.9],['heliconia',.4]]},
  {name:'Lianas in the hall',in:'wood',of:[['treefern',1],['lady',.8]],over:[['fig',1]],long:[20,30],share:.5},
  {name:'One quaresmeira',in:'set',of:[['lady',1]],over:[['glorybow',1]]}],
 shore:[
  {name:'Marram',in:'open',of:[['marram',1.4],['limonium',.5]],share:1.0},
  {name:'Sea lavender',in:'open',of:[['limonium',1.6],['marram',.5]],share:1.0},
  {name:'Sea buckthorn',in:'open',of:[['marram',.7],['buckthorn',1.1]],share:1.3},
  {name:'Reeds of the creek',in:'open',of:[['marram',1.1],['reeds',1.4]],share:.45},
  {name:'Bunting between masts',in:'open',of:[['marram',1.1],['buckthorn',.35]],over:[['bunting',3]],long:[24,34],share:.9},
  {name:'Nets hung up to dry',in:'open',of:[['marram',1.2],['limonium',.4]],over:[['floats',3]],long:[24,34],share:.9},
  {name:'One pine',in:'set',of:[['marram',1]],over:[['pinebow',1]]},
  {name:'Marram and sea lavender at the wash',in:'view',of:[['limonium',1],['marram',1]]},
  {name:'Under the pines',in:'wood',of:[['marram',1],['buckthorn',.5]]}],
 autumn:[
  {name:'Bracken gone to gold',in:'open',of:[['bracken',1.5],['nettle',.2]],share:1.2},
  {name:'Spindle and old man\u2019s beard',in:'open',of:[['bracken',.5],['spindle',.8],['clematis',.8]],share:1.2},
  {name:'Nettles, rushes, a few thistles',in:'open',of:[['rush',.8],['nettle',.8],['bracken',.6],['thistle',.28]],share:.8},
  {name:'Under the beeches',in:'open',of:[['bracken',.9],['beech',.7]],long:[20,34],share:1.3},
  {name:'Spindle beside the ride',in:'open',of:[['bracken',.9],['spindle',.4]],long:[26,36],share:.35},
  {name:'Low bracken before the house',in:'view',of:[['rush',.7],['nettle',.4]]},
  {name:'Bracken in the ride',in:'wood',of:[['bracken',1.4],['nettle',.2]]},
  {name:'Grey beards',in:'wood',of:[['bracken',1],['clematis',.5]],long:[22,32]},
  {name:'One beech',in:'set',of:[['bracken',1]],over:[['beechbow',1]]}],
 blossom:[
  {name:'Bamboo grass',in:'open',of:[['sasa',1.5],['azalea',.25]],share:1.2},
  {name:'Azaleas',in:'open',of:[['sasa',.6],['azalea',1.1]]},
  {name:'Cherry boughs',in:'open',of:[['sasa',.9],['lady',.5]],over:[['cherrybow',4]],long:[26,40],share:1.7},
  {name:'Lanterns on a line',in:'open',of:[['sasa',.7],['azalea',.7]],over:[['lanterns',4]],long:[24,34],share:.9},
  {name:'Wisteria over the way',in:'open',of:[['lady',.9],['azalea',.5]],over:[['wisteriabow',3]],long:[20,30],share:.8},
  {name:'Ferns under the petals',in:'view',of:[['sasa',.9],['lady',.8]]},
  {name:'Ferns in the grove',in:'wood',of:[['lady',1.2],['sasa',.8]]}],
 lavender:[
  {name:'Barley and poppies',in:'open',of:[['poppy',.7],['barley',1.8]],share:1.6},
  {name:'Poppies',in:'open',of:[['poppy',1.4],['barley',.5]],share:.7},
  {name:'Broom',in:'open',of:[['poppy',.35],['broom',1]],share:1.1},
  {name:'Olive boughs',in:'open',of:[['barley',.8],['oleaster',.8],['poppy',.5]],long:[18,32],share:1.1},
  {name:'The vine on its wire',in:'open',of:[['barley',.8],['broom',.4]],over:[['vine',4]],long:[20,30],share:1.0},
  {name:'Barley in the view',in:'view',of:[['barley',1.4],['poppy',.5]]},
  {name:'Broom under the pines',in:'wood',of:[['broom',.8],['poppy',.4],['oleaster',.5]]},
  {name:'One olive',in:'set',of:[['barley',1]],over:[['olivebow',1]]}],
 heather:[
  {name:'Bracken',in:'open',of:[['bracken',1.4],['heath',.5]],share:1.2},
  {name:'Heather bank',in:'open',of:[['heath',1.8],['rush',.25]],share:1.0},
  {name:'Rushes',in:'open',of:[['rush',1.3],['heath',.4]],share:.7},
  {name:'Rowans',in:'open',of:[['heath',.8],['bracken',.5],['rowanling',.8]],long:[18,30],share:1.1},
  {name:'Birches',in:'open',of:[['bracken',.9],['birchling',.7]],long:[18,30],share:1.0},
  {name:'Heather in the view',in:'view',of:[['heath',1.5]]},
  {name:'Bracken in the glen',in:'wood',of:[['bracken',1.4],['foxglove',.25]]},
  {name:'Rowan at the burn',in:'wood',of:[['bracken',1],['rush',.5],['rowanling',.3]]},
  {name:'One rowan',in:'set',of:[['heath',1]],over:[['rowanbow',1]]}],
 bluegrass:[
  {name:'Seed heads',in:'open',of:[['seedgrass',1.9]],share:1.1},
  {name:'Goldenrod and ironweed',in:'open',of:[['seedgrass',.6],['goldenrod',1],['ironweed',.7]],share:1.4},
  {name:'Wild roses of the fence row',in:'open',of:[['seedgrass',.7],['rose',.8],['goldenrod',.3]],share:.9},
  {name:'Ironweed at the boards',in:'open',of:[['seedgrass',1],['ironweed',.9]],share:1.1},
  {name:'Seed heads under the sky',in:'view',of:[['seedgrass',1.7],['goldenrod',.25]]},
  {name:'Under the creek wood',in:'wood',of:[['seedgrass',1],['ironweed',.4],['rose',.3]]},
  {name:'One sycamore',in:'set',of:[['seedgrass',1]],over:[['sycamorebow',1]]}]
}
export type Friend={kind:string,no:number,m:number,x:number,v:number,y:number,yaw:number,s:number,lean:number,tall:number,over:boolean,tone:number}
type Path={whole:number,from:number,to:number,point:(m:number,off:number,p:[number,number,number])=>void,main:boolean}
// Every way that a horse can take, each as metres: the straight one, and every longer one from where it leaves to where it is back.
export function pathsOf(r:Relief):Path[]{
 const way=wayOf(r),whole=way.metres[way.metres.length-1],out:Path[]=[{whole,from:16,to:whole-60,point:way.point,main:true}]
 for(const l of lanes(r.c)){const n=l.p.length;out.push({whole:n-1,from:0,to:n-1,main:false,point:(m,off,p)=>{const i=Math.max(0,Math.min(n-1,Math.round(m))),[x,v]=l.p[i],[a,b]=l.d[i];p[0]=x+off*b;p[1]=v-off*a;p[2]=Math.atan2(b,a)}})}
 return out
}
// Where a person who rides leaves the middle of the way by more than two metres: metres of the way and to the side of it, as the
// scripted rider of tests/nature/company-ridden.test.ts goes. Nothing stands on that line, or the lens would look through it.
const strays:Record<string,readonly (readonly [m:number,off:number])[]>={
 autumn:[[2742,-.4],[2746,-.8],[2749,-1.3],[2753,-2],[2758,-2.8],[2762,-3.4],[2766,-3.6],[2770,-3.2],[2774,-2.3],[2778,-1.4],[2782,-.6]],
 alps:[[1973,-1.3],[1977,-3],[1982,3.3],[1986,4.5],[1991,3.8],[1995,.9],[1996,-4.2],[1996,-8]],
 blossom:[[2399,.6],[2403,1.1],[2408,2.9],[2413,6.4],[2417,10.9],[2423,14.5],[2427,16.3],[2432,19],[2438,19.5],[2444,16.9],[2448,11.8],[2454,6],[2458,2.7],[2465,-.9],[2469,-2.2],[2474,-2.7],[2478,-2.3],[2482,-1.3],[2490,1.3],[2494,2.6],[2499,3.6],[2503,4.1],[2507,4.3],[2512,3.9],[2516,2.9],[2521,1.7],[2526,.8]],
 bluegrass:[[2445,-.9],[2450,-1],[2454,-2],[2459,-3.1],[2463,-2.3],[2469,1.4],[2475,5.9],[2479,7.5],[2485,7.6],[2490,6.3],[2494,4.2],[2499,2]]}
function strayed(r:Relief){const l=strays[r.c.land!]??[],way=wayOf(r),out:{x:number,v:number,r:number}[]=[],p:[number,number,number]=[0,0,0];for(let i=1;i<l.length;i++){const [a,x]=l[i-1],[b,y]=l[i],n=Math.ceil(Math.hypot(b-a,y-x)/1.2);for(let j=0;j<n;j++){way.point(a+(b-a)*j/n,x+(y-x)*j/n,p);out.push({x:p[0],v:p[1],r:.9})}}return out}
const made=new WeakMap<Relief,Friend[][]>()
export function companyOf(r:Relief,low:boolean):readonly Friend[]{
 const had=made.get(r)?.[+low];if(had)return had
 const {c}=r,id=c.land??'',list=gusts[id],out:Friend[]=[];if(!list)return out
 const clear=clearOf(r),sights=sightsOf(c),grown=grownOf(r),firm=(grown?.firm??[]).filter(k=>k.r<60),swung=[...riddenSpots(r),...strayed(r)],reach=grown?.reach??[],trees=[...grown?.plants??[],...reach].filter(p=>p.h>4),rooms=roomsOf(c),strand=c.land==='shore',p:[number,number,number]=[0,0,0],o1:[number,number,number]=[0,0,0]
 const cell=(x:number,v:number)=>Math.floor(x/12)*4096+Math.floor(v/12),near_=new Map<number,{x:number,v:number,r:number}[]>(),put=(x:number,v:number,R:number)=>{const n=Math.ceil((R+3)/12);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const k=cell(x+12*i,v+12*j);(near_.get(k)??near_.set(k,[]).get(k)!).push({x,v,r:R})}}
 for(const k of firm)put(k.x,k.v,k.r);for(const t of trees)put(t.x,-t.z,.35)
 // Where he rides nobody has built: what others have claimed there is a view or the stage of a moment, and grass may stand in it.
 const free=(x:number,v:number,w:number)=>(near_.get(cell(x,v))??[]).every(k=>Math.hypot(k.x-x,k.v-v)>k.r+w)
 // On the strand the last wave runs up as far as the hair of the marram; nothing with wood stands below the spring tide.
 const drowned=(x:number,v:number,dry_=.42)=>{const y=r.height(x,v),a=above(r,x,v);return a!==undefined&&a<(strand?dry_:.05)||r.level[Math.min(r.h.length-1,Math.max(0,Math.round((-v-r.z0)/2.5)*r.nx+Math.round((x-r.x0)/2.5)))]>y-.04||inStream(r,x,v,.25)}
 const seen=(x:number,v:number,w:number)=>sights.every(s=>Math.abs(s.gx-x)>62||Math.abs(s.gv-v)>62||!hides(s,x,v,w)),swings=(x:number,v:number,w:number)=>swung.some(o=>Math.abs(o.x-x)<4&&Math.hypot(o.x-x,o.v-v)<o.r+w)
 for(const [no,path] of pathsOf(r).entries()){
  const q=rand(20260+no*977+c.land!.length*131),jumps=path.main?c.g.filter(g=>g.k).map(g=>{let b=1e9,at=0;for(let m=0;m<path.whole;m+=2){path.point(m,0,p);const d=Math.hypot(p[0]-g.p[0],p[1]-g.p[1]);if(d<b){b=d;at=m}}return b<9?at:-99}).filter(m=>m>=0):[]
  const covered=new Uint8Array(Math.ceil(path.whole)+2),mark=(m:number,w:number)=>{for(let i=Math.max(0,Math.floor(m-w));i<=Math.min(covered.length-1,Math.ceil(m+w));i++)covered[i]=1}
  // Where an old tree already holds a limb over him (boughs.ts) he is not alone.
  {const at=Array.from({length:covered.length},(_,m)=>{path.point(m,0,p);return [p[0],p[1]] as const});for(const b of reach){const a=path.main?Math.max(0,Math.floor(b.m-16)):0,e=path.main?Math.min(at.length,Math.ceil(b.m+16)):at.length;if(!path.main&&clear(b.x,-b.z)>14)continue;twigs(r,b,(x,v,up)=>{if(up<2.5||up>6.5)return;for(let m=a;m<e;m++)if((at[m][0]-x)**2+(at[m][1]-v)**2<(arm-.2)**2)covered[m]=1})}}
  const wooded=(m:number)=>path.main&&rooms.some(o=>(o.kind==='wood'||o.kind==='hollow'&&o.bank)&&m>o.from+3&&m<o.to-3),grand=(m:number)=>path.main&&(views[id]??[]).some(([a,b])=>m>a-4&&m<b+4),fence=(m:number)=>jumps.reduce((b,j)=>Math.min(b,m<j?(j-m):(m-j)),999)
  // One soft thing. It leans a little towards the light over the way.
  const soft=(kind:string,m:number,hand:number,off:number,size:number)=>{
   const k=kinds[kind],least=Math.max(k.min,1.36+k.wide*size*1.5*Number(k.wide>.9));path.point(m,hand*off,p);const [x,v,t]=p,d=clear(x,v),tall=k.tall*size;if(d<least-.12||drowned(x,v,k.tall>1.2?1.1:.42)||swings(x,v,.95)||d>4.4&&!free(x,v,.35)||fence(m)<9||tall>.5&&!seen(x,v,.12))return false
   const lean=(.02+.13*q())*smooth(5.2,2.8,d)*Number(k.tall>.9),yaw=q()*6.283;out.push({kind,no:Math.floor(q()*3),m,x,v,y:r.height(x,v)-.03,yaw,s:size,lean:lean*hand,tall,over:false,tone:.86+.28*q()});void t;if(d<arm-.05&&tall>.52)mark(m,.6);return true}
  const over=(kind:string,m:number,hand:number)=>{const k=kinds[kind];if(fence(m)<17)return false
   path.point(m,0,p);const [cx,cv,t]=p,flat=r.height(cx,cv);let y=flat,off=0;for(const e of [-4.2,-3.4,-2.4,-1.2,1.2,2.4,3.4,4.2])for(const a of [-3,-2,-1,0,1,2,3]){path.point(m+a,e,p);y=Math.max(y,r.height(p[0],p[1]))}path.point(m,0,p)
   if(k.min){for(let e=k.min;e<k.min+1.2;e+=.2){path.point(m,hand*e,p);const h=r.height(p[0],p[1])-y;if(clear(p[0],p[1])>=k.min-.05&&free(p[0],p[1],.5)&&seen(p[0],p[1],.4)&&!drowned(p[0],p[1],1.1)&&h<1.5&&h>-1.05&&!swings(p[0],p[1],1.6)){const L=Math.hypot(cx-p[0],cv-p[1])||1,ix=(cx-p[0])/L,iv=(cv-p[1])/L,near=(a:number,b:number)=>clear(p[0]+ix*a-iv*b,p[1]+iv*a+ix*b);
     // Where two ways part it would hang into the other one.
     if(near(1,0)<3.68||[[-1.25,0],[-.6,1.2],[-.6,-1.2],[0,1.3],[0,-1.3]].some(([a,b])=>near(a,b)<4.55)||[[-2.1,0],[-1.4,1.7],[-1.4,-1.7],[-.3,2.2],[-.3,-2.2]].some(([a,b])=>near(a,b)<4.7))continue;off=e;break}}if(!off)return false;const [x,v]=p;out.push({kind,no:Math.floor(q()*2),m,x,v,y,yaw:Math.atan2(cv-v,cx-x),s:1,lean:0,tall:k.tall,over:true,tone:.92+.16*q()})}
   else{if([-6.6,6.6].some(e=>[-1.2,1.2].some(a=>{path.point(m+a,e,o1);return clear(o1[0],o1[1])<4.75})))return false
    for(const e of [-5.3,5.3]){path.point(m,e,p);const h=r.height(p[0],p[1])-y;if(clear(p[0],p[1])<4.7||!free(p[0],p[1],.3)||!seen(p[0],p[1],.2)||h>1.4||h<-1.25||swings(p[0],p[1],2)||!strand&&drowned(p[0],p[1]))return false}
    path.point(m,0,p);out.push({kind,no:Math.floor(q()*2),m,x:cx,v:cv,y,yaw:t+Math.PI/2,s:1,lean:0,tall:k.tall,over:true,tone:.94+.12*q()})}
   mark(m,k.min?2.2:.8);return true}
  const pick=(g:Gust,row:number,m:number)=>{// What is low stands in front, and one kind leads for a few metres before the next takes over.
   const w=g.of.map(([k,s],i)=>s*(.25+1.9*smooth(.38,.68,noise(m*.19+i*17.3+no*5,row*1.7+i*3)))*(kinds[k].tall>1.25?[.35,1,1.5][row]:[1.4,1,.65][row]));let u=q()*w.reduce((a,b)=>a+b,0);for(const [i,k] of g.of.entries())if((u-=w[i])<=0)return k[0];return g.of[0][0]}
  const gust=(g:Gust,a:number,b:number,hands:readonly number[],dense=!low)=>{
   let some=0;const step=dense?.50:.95
   for(const hand of hands){const own=q()*90,power=hands.length>1&&hand!==hands[0]?.72:1
    for(let m=a;m<b;m+=step*(.7+.6*q())){const u=(m-a)/(b-a),e=Math.sin(Math.PI*Math.min(1,Math.max(0,u*1.06-.03)))**.75*(.62+.62*noise(m*.13+own,hand*3+1))*power,edge=2.42+.85*noise(m*.085+own,9.1)+1.5*(1-e)**2
     for(let row=0;row<3;row++){if(q()>e*[.78,.95,.85][row]*(!dense&&row===2?.5:1))continue
      const kind=pick(g,row,m),k=kinds[kind],off=Math.max(k.min,edge+[0,.75,1.75][row]+[.55,1.0,1.5][row]*q()),size=(.72+.40*q())*(.74+.36*e)*(row===0&&!k.low?.88:1);if(row&&fence(m)<24&&off>4.3)continue;if(soft(kind,m+.3*(q()-.5),hand,off,size))some++}}}
   // The boughs of a gust come one after the other from both hands; what is hung on lines keeps an even beat.
   for(const [kind,many] of g.over??[]){const hung=!kinds[kind].min,n=low?Math.max(1,many-1):many,room=b-a;for(let i=0,h=hands[0];i<n;i++){const m=a+room*(.18+.64*(n>1?i/(n-1):.5));for(let j=0;j<8;j++)if(over(kind,m+(hung?1:1.6)*(j%2?1:-1)*Math.ceil(j/2),j<5?h:-h)){some++;break}h=-h}}
   return some}
  let last='',before='',hand=q()<.5?-1:1,m=path.from+4+6*q();const end=path.to
  while(m<end-6){
   // Behind a landing first a few strides of open ground.
   const f=jumps.find(j=>m>j-11&&m<j+11);if(f!==undefined){m=f+11+4*q();continue}
   const where=grand(m+8)?'view':wooded(m+8)?'wood':'open',may=list.filter(g=>g.in===where&&(where!=='open'||g.name!==last&&g.name!==before)),set=may.length?may:list.filter(g=>g.in===where);let u=q()*set.reduce((n,g)=>n+(g.share??1),0),g=set[0];for(const e of set)if((u-=e.share??1)<=0){g=e;break}
   const [l0,l1]=g.long??[13,36];let to=Math.min(end,m+l0+(l1-l0)*q());const next=jumps.find(j=>j>m);if(next!==undefined)to=Math.min(to,next-9.5)
   if(to-m>7){const both=q()<(g.both??(g.over?.7:where==='wood'?.6:.42));gust(g,m,to,both?[hand,-hand]:[hand]);before=last;last=g.name;if(q()<.68)hand=-hand}
   // Then the gap: most are short, one in five opens the land.
   // On short grass, without heath or fern on it, a long gap looks forgotten.
  m=Math.max(to,m+3)+(q()<.2?(id==='lavender'||id==='bluegrass'?16+9*q():28+16*q()):5+(id==='lavender'||id==='bluegrass'?8:13)*q())
  }
  // What is still empty, the longest first.
  const tried=new Set<string>();for(let n=0;n<60;n++){
   let a=0,best=0,at=0;for(let i=0;i<=covered.length;i++)if(i===covered.length||covered[i]){if(i-a>best&&!tried.has(`${a}-${i}`)){best=i-a;at=a}a=i+1}if(best<=most*(path.main?1:.8))break
   const lo=at,hi=at+best;let done=false;const count=()=>covered.slice(lo,hi).reduce((s,v)=>s+v,0)
   for(const [u,w] of [[.5,9],[.42,8],[.58,8],[.34,8],[.66,8],[.25,7],[.75,7],[.15,6],[.85,6],[.08,5],[.92,5]] as const){const mid=lo+best*u;if(mid<path.from-6||mid>path.to+30)continue;const where=grand(mid)?'view':wooded(mid)?'wood':'open',set=list.filter(g=>g.in===where&&!g.over),g=set[Math.floor(q()*set.length)]??list[0];gust(g,mid-w,mid+w,q()<.5?[1,-1]:[-1,1],true);if(count()>5){done=true;break}
    // In the wash and over bare rock nothing grows: there a line hangs over him, or a bough.
    const lines=list.filter(g=>g.over).flatMap(g=>g.over!.map(o=>o[0]));if(lines.some(k=>[0,3,-3].some(e=>over(k,mid+e,1)||over(k,mid+e,-1)))){done=true;break}}
   if(!done)tried.add(`${at}-${at+best}`)}
 }
 const both=made.get(r)??[];both[+low]=out;made.set(r,both);return out
}

// THE SKIN. Sprays and fronds are cut from their sheets, stems have a colour in each corner.
const sheets=new Map<string,readonly (T.Texture|undefined)[]>()
export async function loadCompany(land:string){await Promise.all([land,land+'-feet'].map(fetched))}
async function fetched(id:string){
 const l=lands[id];if(!l||sheets.has(id))return
 sheets.set(id,await Promise.all(l.twigs.flatMap(t=>[twigSheet(t.sheet,true),twigSheet(t.sheet+'-n',false)])).catch(()=>[]));void picture
}
export function skin(r:Relief,clock:T.IUniform<number>,feet=false){
 const own=sheets.get(r.c.land!+(feet?'-feet':''))??[],flora=herbSheets()[lands[r.c.land!].herbs],none=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);none.needsUpdate=true
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Company'}),u={breath,wake,clock,crisp,twig0:{value:own[0]??none},relief0:{value:own[1]??none},twig1:{value:own[2]??none},relief1:{value:own[3]??none},herb:{value:flora??none}}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader=`attribute vec4 leaf;flat varying float skin_;varying float thin_,open_;varying vec2 cut_;varying vec3 along_,over_;uniform float clock;${windShader}${wakeShader}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   skin_=leaf.x;thin_=leaf.y;open_=leaf.w;cut_=uv;bool hung=leaf.w>1.5;if(hung)open_-=2.;
   // The boxes that throw its shadow (batch.ts) carry the same coat and are never drawn with it.
#ifdef USE_BATCHING
   {mat3 B=mat3(batchingMatrix);vec2 at=batchingMatrix[3].xz;vec3 P=(batchingMatrix*vec4(position,1.)).xyz;float size=length(B[1]),own=fract(at.x*.37+at.y*.71)*6.28,gust=gustAt(P.xz,clock),f=leaf.z*size;
    vec2 push=breath.xy*gust*(.10+.07*sin(clock*2.1+own+position.x*3.))+vec2(sin(clock*3.3+own*1.7+position.z*5.),cos(clock*2.7+own+position.x*4.))*.022*(.3+gust);
    // He comes by: it gives way to him, is dragged along a little by the air behind him, and swings back.
    vec2 b=bow(P.xz)*(hung?.60:1.80),go=wake[0].xy-wake[1].xy;float l=length(go),near_=smoothstep(4.4,1.2,distance(P.xz,wake[0].xy-go*.4))*wake[0].z;if(l>.01&&l<6.)b+=go/l*near_*(hung?.46:.62)*(.8+.2*sin(clock*19.+own+position.x*7.));b*=min(1.,.62/max(.62,length(b)));
    push=(push+b)*f;vec3 w=vec3(push.x,-dot(push,push)*.42/max(.4,leaf.z),push.y);transformed+=(transpose(B)*w)/(size*size);
    // Far off it sinks into the grass it stands in.
    if(!hung)transformed.y*=1.-smoothstep(92.,112.,distance(at,cameraPosition.xz));}
#endif`)
  s.fragmentShader=`flat varying float skin_;varying float thin_,open_;varying vec2 cut_;uniform sampler2D twig0,relief0,twig1,relief1,herb;float deep_=1.;vec3 bump_=vec3(0.,0.,1.);${edges}\n`+s.fragmentShader.replace('#include <map_fragment>',`
    if(skin_>.5){vec4 s_;vec2 wide_=vec2(textureSize(herb,0));
     if(skin_>2.5)s_=texture2D(herb,cut_,-1.1);
     else if(skin_>1.5){s_=texture2D(twig1,cut_,-1.);bump_=texture2D(relief1,cut_,-1.).xyz;wide_=vec2(textureSize(twig1,0));}
     else{s_=texture2D(twig0,cut_,-1.);bump_=texture2D(relief0,cut_,-1.).xyz;wide_=vec2(textureSize(twig0,0));}
     vec2 span=fwidth(cut_)*wide_;float level=max(0.,log2(max(span.x,span.y))-1.);diffuseColor.a=rim(s_.a*(1.+.12*level),.42,rimOwn(cut_*wide_,level));if(diffuseColor.a<.03)discard;
     diffuseColor.rgb=s_.rgb;if(skin_<2.5){deep_=smoothstep(.16,.86,bump_.z);bump_=vec3(bump_.xy*2.-1.,0.);bump_.z=sqrt(max(.05,1.-dot(bump_.xy,bump_.xy)));}}`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    // A leaf seen from behind has the light on its other side all the same: its way up stays up.
    if(thin_>.5){vec3 up_=viewMatrix[1].xyz;normal-=2.*min(0.,dot(normal,up_))*up_;}
    if(skin_>.5&&skin_<2.5){vec3 a_=dFdx(-vViewPosition),b_=dFdy(-vViewPosition);vec2 g_=dFdx(cut_),h_=dFdy(cut_);vec3 X_=normalize(a_*h_.y-b_*g_.y),Y_=normalize(b_*g_.x-a_*h_.x);float k_=sign(g_.x*h_.y-g_.y*h_.x);normal=normalize(normal*(.55+bump_.z*.5)+(X_*bump_.x+Y_*bump_.y)*k_*.75);}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    reflectedLight.directDiffuse+=thin_*pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(.88))*vec3(1.06,1.10,.72)*directionalLights[0].color*RECIPROCAL_PI*.40*max(0.,-dot(normal,directionalLights[0].direction));
    #endif
    if(skin_<.5&&thin_<.05)reflectedLight.indirectDiffuse*=vec3(1.45,1.26,1.02);else reflectedLight.indirectDiffuse*=vec3(1.14,1.03,.90);
    {float o_=clamp(open_,.25,1.1);reflectedLight.indirectDiffuse*=o_*mix(.50,1.,deep_);reflectedLight.directDiffuse*=mix(.35,1.,smoothstep(.30,.85,o_))*mix(.42,1.05,deep_);}`)}
 m.customProgramCacheKey=()=>'company';return m
}
// Whatever casts it: a few blades in the shape of a tuft, or of a bough with holes in it.
function cast(root:T.Object3D,list:readonly Friend[],low:boolean,over:boolean){
 if(!list.length)return
 const q=rand(over?71:72),pos:number[]=[];if(over)for(let i=0;i<64;i++){const u=.40+.60*q(),x=6.4*(.055*u+.945*(Math.max(0,u-.12)/.88)**2.15),y=5*(1-(1-Math.min(1,u/.78))**1.9)-Math.max(0,(u-.66)/.34)**2,z=(q()-.5)*2.4*Math.min(1,u*1.4),a=q()*6.283,l=.22+.26*q();pos.push(x-l*Math.cos(a)*.5,y+.2*(q()-.5),z-l*Math.sin(a)*.5,x+l*Math.cos(a)*.5,y,z+l*Math.sin(a)*.5,x-l*.45*Math.sin(a),y+.25*(q()-.3),z+l*.45*Math.cos(a))}
 else for(let i=0;i<13;i++){const a=i*2.4,d=.16*q(),b=.18+.42*q(),h=.62+.42*q(),w=.030+.035*q(),x=d*Math.cos(a),z=d*Math.sin(a);pos.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+b*Math.cos(a),h,z+b*Math.sin(a),x+b*.45*Math.cos(a)-w*2.4*Math.sin(a),h*.62,z+b*.45*Math.sin(a)+w*2.4*Math.cos(a),x+b*.45*Math.cos(a)+w*2.4*Math.sin(a),h*.55,z+b*.45*Math.sin(a)-w*2.4*Math.cos(a),x+b*1.15*Math.cos(a),h*.92,z+b*1.15*Math.sin(a))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 const all=list.map(f=>matrixOf(f,over?undefined:[Math.max(.7,kinds[f.kind].wide*1.5)*f.s,f.tall])),o=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,name:'Company · shade'}),Math.min(all.length,over?40:low?90:320)),reach=over?(low?34:62):(low?12:24),last=new T.Vector3(1e9,0,0),most_=o.instanceMatrix.count;let n=0,close=0
 o.name='Company · shade'+(over?' of boughs':'');o.castShadow=true;o.frustumCulled=false;o.userData.castFar=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0
 // Tufts only in the map that lies close round him; boughs in the wide one as well.
 o.onBeforeRender=()=>{o.count=0};shadowOnly(o);o.onBeforeShadow=(_r,_o,_e,map)=>{const b=map as T.OrthographicCamera;o.count=b.right-b.left<40?close:over?n:0}
 o.userData.select=(eye:T.Vector3,busy=false)=>{if(!due(last,eye,1.5,busy))return false;last.copy(eye);n=0;for(const inner of [true,false]){for(let i=0;i<all.length&&n<most_;i++){const e=all[i].elements,d=Math.sqrt((e[12]-eye.x)**2+(e[14]-eye.z)**2);if(d>reach||d<24!==inner)continue;o.setMatrixAt(n++,all[i])}if(inner)close=n}o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*n);o.instanceMatrix.needsUpdate=true;return true}
 root.add(o)
}
// What an old tree lets fall. Needles are too fine to be seen.
const leafOf=(name:string):readonly [number,number,number]|undefined=>/^(birch|maple|oak|beech)\d$/.test(name)||name.endsWith('!')&&name.startsWith('maple')?[.50,.27,.05]:/^(birch|maple|oak)/.test(name)?[.30,.36,.08]:name==='giant7'?[.66,.46,.05]:name.startsWith('giant')?[.24,.30,.08]:name.startsWith('olive')?[.30,.34,.22]:undefined
const up=new T.Vector3(0,1,0),turn=new T.Quaternion(),tip=new T.Quaternion(),axis=new T.Vector3()
// The lean goes towards the way: `lean` holds the hand, and the ground beside it knows where the way lies.
function matrixOf(f:Friend,size?:readonly [number,number]){turn.setFromAxisAngle(up,f.yaw);return new T.Matrix4().compose(new T.Vector3(f.x,f.y,-f.v),turn,size?new T.Vector3(size[0],size[1],size[0]):new T.Vector3(f.s,f.s*(f.over?1:.94+.12*((f.x*7.3+f.v*3.1)%1+1)%1),f.s))}
export function raiseCompany(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const list=companyOf(r,low);if(!list.length)return
 const mat=skin(r,clock),pieces=new Pieces('Company',mat),ids=new Map<string,number>(),way=wayOf(r),p:[number,number,number]=[0,0,0],c=new T.Color()
 const form=(f:Friend,fine:0|1|2,to:number):Form=>{const g=shape(f.kind,r.c.land!,fine,f.no);if(f.over){const a=g.getAttribute('leaf');for(let i=0;i<a.count;i++)a.setW(i,a.getW(i)+2)}return {g,to}}
 for(const f of list){
  const key=f.kind+f.no;let id=ids.get(key);if(id===undefined)ids.set(key,id=pieces.shape(low?f.over?[form(f,1,15),form(f,0,130)]:[form(f,1,8),form(f,0,68)]:f.over?[form(f,2,22),form(f,1,64),form(f,0,230)]:[form(f,2,11.5),form(f,1,32),form(f,0,112)]))
  const m=matrixOf(f);if(f.lean){way.point(way.nearest(f.x,f.v),0,p);axis.set(p[1]-f.v===0?.001:-(p[1]-f.v),0,-(p[0]-f.x)).normalize();tip.setFromAxisAngle(axis,Math.abs(f.lean));const e=new T.Matrix4().makeRotationFromQuaternion(tip);m.setPosition(0,0,0).premultiply(e).setPosition(f.x,f.y,-f.v)}
  pieces.put(id,m,c.clone().setRGB(f.tone*1.0,f.tone,f.tone*.98))}
 const o=pieces.raise(root,low);if(o)dissolve(o,mat)
 // Out of the old trees over the way a few leaves come down behind him.
 const shaken=(grownOf(r)?.reach??[]).flatMap(b=>{const ink=leafOf(b.name!),out:{x:number,y:number,z:number,tall:number,over:boolean,ink:readonly [number,number,number]}[]=[];let n=0;if(ink)twigs(r,b,(x,v,up)=>{if(up>3&&up<7&&n<4&&way.point(way.nearest(x,v),0,p)===undefined&&Math.hypot(p[0]-x,p[1]-v)<2.6){n++;out.push({x,y:r.height(x,v),z:-v,tall:up/.84,over:true,ink})}});return out})
 shedding(root,[...shaken,...list.flatMap(f=>{const ink=kinds[f.kind].sheds;if(!ink)return [];const k=f.over&&kinds[f.kind].min?3.4:0;return [{x:f.x+k*Math.cos(f.yaw),y:f.y,z:-f.v-k*Math.sin(f.yaw),tall:f.over?4.6:f.tall,over:f.over,ink}]})],clock,low)
 cast(root,list.filter(f=>!f.over),low,false);cast(root,list.filter(f=>f.over&&kinds[f.kind].min>0),low,true)
}
