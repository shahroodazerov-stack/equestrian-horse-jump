// THE EVENT ROUND THE START AND THE FIRST THREE FENCES. In the photographs of a great course there is never a lawn behind the
// public: there are tents with drawn-up peaks, trade stands, a screen, the tower of the commentator, cars in rows on the
// grass and the lorry of somebody who came last. Here every one of these looks for a place of its own: at least fourteen
// metres behind the rope, dry, level enough, off every way, clear of every sight of a fence and of whatever stands there
// already. Between them stay gaps, and straight ahead over the fence the land stays open. The shapes are in event-kit.ts.
import * as T from 'three'
import {rand} from '../mesh'
import {ropeOffset} from '../banks'
import type {Relief} from '../wild-relief'
import {above} from './ashore'
import {boxOf} from './box-place'
import {hides,inRoom,sightsOf} from './rooms'
import {inStream} from './streams'
import {footpaths} from './park'
import {bales,bins,bunting,car,eventSkin,Fair,featherOf,flagOf,foodVan,hoarding,lorry,loos,marquee,screen,sets,sponsor,standOf,table,tower,cells} from './event-kit'

const {sin,cos,PI,abs,hypot,max,min,floor}=Math
type What='stand'|'marquee'|'screen'|'tower'|'food'|'lorry'|'car'|'loos'|'flags'|'hoard'|'feather'|'bins'|'table'
// How much room one of them wants: metres round its middle, how steep it may stand there, and how tall it is.
const room:Record<What,readonly [r:number,fall:number,tall:number]>={stand:[3.1,1.0,4.4],marquee:[9,1.9,5],screen:[5,1.5,7],tower:[2.6,1.0,6.6],food:[5.6,1.3,4],lorry:[4.8,1.3,3.8],car:[2.4,1.0,1.8],loos:[2.9,.9,2.4],flags:[3.4,1.6,9],hoard:[3.4,.9,1],feather:[.7,.5,4.2],bins:[1.2,.6,1.2],table:[1.9,.7,2.6]}
// Half of the floor of a thing, in metres.
const decks:Partial<Record<What,readonly [number,number]>>={marquee:[8.2,3.9],stand:[2.3,2.0],screen:[3.6,1.3],food:[2.9,1.5],loos:[2.7,.8],tower:[1.7,1.5]}
export type Put={what:What,x:number,v:number,face:number,place:number,no:number}
// Rows behind the rope, from the public outwards: metres behind it, what stands there in which order, and how far apart.
type Row=readonly [deep:number,gap:number,of:readonly What[]]
const start:readonly Row[]=[[14.6,1.2,['feather','stand','stand','feather','tower','stand','feather','stand','stand']],[21.5,1.8,['food','table','stand','screen','stand','marquee','bins']],[33,2.2,['lorry','lorry','flags','marquee','loos','lorry']],[43,.45,['car','car','car','car','car','car','car','car','car','car','car','car']],[50.5,.45,['car','car','car','car','car','car','car','car','car','car']]],
 fence:readonly Row[]=[[14.6,1.3,['feather','stand','stand','feather','stand','bins','stand','feather']],[22,2.0,['screen','table','food','stand','marquee','stand']],[33,1.8,['flags','lorry','marquee','loos']],[42.5,.45,['car','car','car','car','car','car','car','car','car','car','car']],[50,.45,['car','car','car','car','car','car','car','car']]]
const plans=new WeakMap<Relief,Put[]>()
// Where on the four places everything stands. `keep` is what others have claimed before; what is found here is claimed too.
export function eventOf(r:Relief,keep?:{x:number,v:number,r:number}[]):readonly Put[]{
 const had=plans.get(r);if(had||!keep)return had??[]
 const {c}=r,out:Put[]=[],id=c.land??'';plans.set(r,out);if(!sets[id])return out
 const box=boxOf(r),jumps=c.g.filter(g=>g.k&&!g.alt&&!(g.part>1)).slice(0,3),sights=sightsOf(c),taken:{x:number,v:number,r:number}[]=[],
  spots=[{x:box.x,v:box.v,d:[box.fx,box.fv] as const,rope:6.4,from:-6,to:52},...jumps.map(g=>({x:g.p[0],v:g.p[1],d:g.d,rope:ropeOffset(c,g),from:-16,to:44}))]
 const free=(x:number,v:number,R:number,fall:number,tall:number)=>{
  if(r.near(x,v)<max(9.5,R+7.5)||keep.some(k=>hypot(k.x-x,k.v-v)<min(k.r,16)*.92+R*.8)||taken.some(k=>hypot(k.x-x,k.v-v)<k.r+R)||inRoom(r,x,v)>.12)return false
  let lo=1e9,hi=-1e9;for(let i=0;i<9;i++){const e=i?R*.95:0,X=x+e*cos(i*PI/4),V=v+e*sin(i*PI/4),h=r.height(X,V),a=above(r,X,V);if(a!==undefined&&a<.45||inStream(r,X,V,1))return false;lo=min(lo,h);hi=max(hi,h)}
  if(c.land==='shore'&&lo<1.1)return false
  return hi-lo<=min(fall*(1+.12*R),c.land==='shore'?1.7:9)&&!(tall>1.4&&sights.some(s=>hides(s,x,v,R*.7)))}
 for(const [place,o] of spots.entries()){
  const q=rand(7100+place*331+id.charCodeAt(0)*97+id.charCodeAt(1)*1013),rows=place?fence:start
  // No two places alike: one side is the full one, with the cars behind it, on the other the land shows through between a few
  // stands, and the order of things is drawn anew each time.
  const full=(place+id.charCodeAt(1))%2?1:-1
  for(const side of [-1,1])for(const [deep,gap,of] of rows){
   const rich=side===full,cars=deep>40;if(!rich&&deep>30)continue
   const order=cars?of:[...of].map(w=>[w,q()] as const).sort((a,b)=>a[1]-b[1]).map(w=>w[0]),most=cars?6+floor(6*q()):rich?order.length:Math.ceil(order.length*.5);let many=0
   let a=o.from+(rich?4:9)*q()+(cars?14*q():0),n=0,tries=0
   while(a<o.to+(cars?6:0)&&tries++<90&&many<most){
    const what=order[n%order.length],[R,fall,tall]=room[what],w=what==='car'?1.35:R
    // One screen and one tower to a place, one place to eat, and no more than two houses on wheels on one side.
    if(['screen','tower','food','loos'].includes(what)&&out.some(p=>p.place===place&&p.what===what)){n++;continue}
    const b=side*(o.rope+deep+(what==='marquee'?2.5:0)+1.1*(q()-.5)),x=o.x+o.d[0]*(a+w)+o.d[1]*b,v=o.v+o.d[1]*(a+w)-o.d[0]*b
    if(free(x,v,what==='car'?1.25:R,fall,tall)){
     // Everything looks at the way, a little ahead of the abreast, so that he sees faces and not backs. Cars stand in a row, never quite straight.
     const back=a+w>8?7:0,dx=-o.d[0]*back*.9-side*o.d[1]*9,dv=-o.d[1]*back*.9+side*o.d[0]*9,face=Math.atan2(dx,-dv)+(what==='car'?(q()<.25?PI:0)+.10*(q()-.5):.14*(q()-.5))
     out.push({what,x,v,face,place,no:floor(q()*1e6)});taken.push({x,v,r:what==='car'?1.3:R*.92});a+=2*w+gap*(.7+.7*q())+(what==='car'&&q()<.13?2.9:0);n++;tries=0;many++;if(!cars&&q()<(rich?.10:.35))a+=7+5*q()}
    // Where nothing fits it goes on a little, and after a while tries the next thing.
    else{a+=1.4;if(tries%5===4)n++}
   }}
 }
 for(const p of out)keep.push({x:p.x,v:p.v,r:room[p.what][0]+(p.what==='car'?.6:.4)})
 // Wheels and feet have been here: from the cars to the stands, and along the stands.
 const lines=footpaths.get(r)??[];for(const place of [0,1,2,3])for(const near of [true,false]){const row=out.filter(p=>p.place===place&&(near?p.what==='stand':p.what==='car'));if(row.length<3)continue
  const o=spots[place],s=(p:Put)=>((p.x-o.x)*o.d[1]-(p.v-o.v)*o.d[0]),t=(p:Put)=>(p.x-o.x)*o.d[0]+(p.v-o.v)*o.d[1];for(const side of [-1,1]){const l=row.filter(p=>Math.sign(s(p))===side).sort((a,b)=>t(a)-t(b));if(l.length<2)continue;const off=near?-4.2:4.4;lines.push(l.map(p=>({x:p.x+o.d[1]*side*off,v:p.v-o.d[0]*side*off})).filter(p=>r.near(p.x,p.v)>8))}}
 footpaths.set(r,lines.filter(l=>l.length>1));return out
}
export function raiseEvent(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){
 const list=eventOf(r),id=r.c.land??'';if(!list.length)return
 const skin=eventSkin(id,r.c.name,clock),set=sets[id]
 const draw=(k:Fair,p:Put,y0:number)=>{
  const q=rand(p.no),y=r.height(p.x,p.v)-y0,e=1.6,fx=cos(p.face),fv=sin(p.face),pitch=(r.height(p.x+fx*e,p.v+fv*e)-r.height(p.x-fx*e,p.v-fv*e))/(2*e);k.stand(p.x,y,-p.v,p.face)
  // What has a floor stands level. On a slope it gets a deck of boards that reaches down to the ground on the low side.
  const deck=decks[p.what];if(deck){const [a,b]=deck,at=(u:number,w:number)=>r.height(p.x+fx*u+fv*w,p.v+fv*u-fx*w)-y0;let lo=1e9,hi=-1e9;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const h=at(i*a/2,j*b);lo=min(lo,h);hi=max(hi,h)}
   if(hi-lo>.22){k.stand(p.x,hi+.03,-p.v,p.face);k.box(0,(lo-hi-.35)/2,0,2*a+.5,hi-lo+.35,2*b+.5,[.23,.18,.125],{rough:.9});if(!k.low)for(let i=0,n=Math.round(a/.9);i<=n;i++)for(const f of [-1,1])k.box(-a+2*a*i/n,(lo-hi-.35)/2-.04,f*(b+.27),.09,hi-lo+.30,.05,[.30,.24,.165],{rough:.9})}}
  switch(p.what){
   case 'stand':standOf(k,set,q);if(q()<.35)bunting(k,[-2.6,2.7,2.1],[2.6,2.7,2.1],.25,set.trim);break
   case 'marquee':marquee(k,set,q,4,6.6+1.4*q());hoarding(k,-8,-1.6,6.4,floor(q()*8));break
   case 'screen':screen(k);break
   case 'tower':tower(k,set);bales(k,2.6,1.6,q);break
   case 'food':foodVan(k,set,q);break
   case 'lorry':lorry(k,q()<.6?set.lorry:[set.cars[floor(q()*set.cars.length)],[.62,.61,.57]],q);break
   case 'car':{k.stand(p.x,y,-p.v,p.face+PI/2,(r.height(p.x-fv*e,p.v+fx*e)-r.height(p.x+fv*e,p.v-fx*e))/(2*e)*-1);car(k,set.kinds[floor(q()*set.kinds.length)],set.cars[floor(q()*set.cars.length)]);break}
   case 'loos':loos(k,q);break
   case 'flags':for(let i=0;i<4;i++)flagOf(k,-3+2*i,-.4,0,8.2+.3*(i%2),1.9,1.15,i%2?set.trim[i>>1]:i?sponsor(floor(q()*8)):cells.event2,.045);break
   case 'hoard':hoarding(k,-3.1,3.1,0,floor(q()*8));break
   case 'feather':featherOf(k,0,0,floor(q()*6),3.7+.7*q());break
   case 'bins':bins(k,-.3,0,2,q);break
   case 'table':table(k,0,0,set,q);break
  }void pitch}
 // One mesh to a side of a place, with a plainer form for whoever is far off.
 for(const place of [0,1,2,3]){
  const own=list.filter(p=>p.place===place);if(!own.length)continue
  const o=place?r.c.g.filter(g=>g.k&&!g.alt&&!(g.part>1))[place-1]:undefined,b=boxOf(r),x0=o?o.p[0]:b.x,v0=o?o.p[1]:b.v,d=o?o.d:[b.fx,b.fv] as const
  for(const side of [-1,1])for(const half of [0,1]){
   const part=own.filter(p=>Math.sign((p.x-x0)*d[1]-(p.v-v0)*d[0])===side&&Number((p.x-x0)*d[0]+(p.v-v0)*d[1]>18)===half);if(!part.length)continue
   const cx=part.reduce((m,p)=>m+p.x,0)/part.length,cv=part.reduce((m,p)=>m+p.v,0)/part.length,y0=r.height(cx,cv)
   const made=(low:boolean)=>{const k=new Fair(low);for(const p of part)draw(k,p,y0);const g=k.geometry(),m=new T.Mesh(g,skin);m.position.y=y0;g.computeBoundingSphere();m.name='Park · Event '+place+(side<0?' left':' right')+half;m.castShadow=m.receiveShadow=true;m.userData.far=620;root.add(m);return m}
   const fine=made(low);if(low){fine.userData.far=380;continue}
   const far=made(true);far.name+=' · afar';far.castShadow=false;far.userData.instead=fine;fine.userData.far=78
  }}
}
void abs
