import type {Conditions} from '../web/light/conditions'
import type {Mount} from './horse'
import type {Horse as Wear} from './wardrobe'
export type P=[number,number]
export type Gate={p:P,d:P,w:number,h:number,l:number,k:number,num:number,part:number,alt:number,style:number,
 // A corner, from version 24 of the riding on: 1 is a point on the left flag and the full
 // depth l on the right one, -1 the other way round. In between the point is blunter.
 corner?:number}
// Who rides, when that is not one of the three stock pairs: the look of the
// horse, the figure in the saddle, and the names on the start list.
export type Entry={mount:number,rider:number,name:string,team:string,horse:string}
// Somebody else's horse for one ride, outside the career: his name, how he goes and what he wears. In
// the saddle sits whoever rides the player's own horse, which is `from`.
export type Lent={horse:string,from:number,mount:Mount,wears?:Partial<Wear>}
// A step in the ground of the country, from version 25 of the riding on. `p` is the
// middle of its edge and `d` the way he comes. The ground behind the edge lies `h`
// metres higher, or lower where h is negative. `l` is the length of the face, `flat`
// how far the new ground goes on level and `back` how far it takes to come back to
// the old one. The sides fall off over one and a half times the height.
// A step that is jumped as it is has a gate of the kind 7 at the same place, with
// the height of the step up as its h, and 0 for a drop.
export type Step={p:P,d:P,w:number,h:number,l:number,flat:number,back:number}
// `home` marks a course that is drawn at the player's own yard, see content/home.ts.
export type Course={home?:true,steps?:Step[],conditions?:Conditions,land?:string,entry?:Entry,fords?:number[],lent?:Lent,circuit?:{site:number,mount:number,sand:boolean,floodlights?:true,hour?:'morning'|'day'|'evening'},id:string,name:string,mode:number,night:boolean,route:P[],g:Gate[],spawn:P,yaw:number,limit:number,len:number,question:string}
export const len=(a:P,b:P)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// From where the pair halts to the start line. The route begins at the line, and in a hall the pair halts well inside
// the ring: nobody and nothing may stand on those metres either.
export function wayIn(c:Pick<Course,'spawn'|'route'>):P[]{
 const [x,v]=c.spawn,to=c.route[0];if(!to||v<-50)return []
 const n=Math.ceil(len([x,v],to)/.6);return Array.from({length:n},(_,i):P=>[x+(to[0]-x)*i/n,v+(to[1]-v)*i/n])
}
export const terrain=(u:number,v:number)=>2.7*Math.sin(u*.016)*Math.cos(v*.011)+1.9*Math.sin(v*.022)+.43*Math.sin((u+v)*.045)
// How much the steps of a course add to that at one place. With `lead` the edge is
// drawn out by so many metres to both sides: that is how the body goes over it,
// which stands on legs before and behind the edge.
export function stepsAt(c:Course,u:number,v:number,lead=0){
 let sum=0
 for(const q of c.steps??[]){
  const x=u-q.p[0],y=v-q.p[1],a=x*q.d[0]+y*q.d[1],b=Math.abs(x*q.d[1]-y*q.d[0]),fall=1.5*Math.abs(q.h)+.3
  if(a<=-lead||a>=q.l+q.flat+q.back||b>=q.w/2+fall)continue
  const up=Math.min(1,(a+lead)/(q.l+2*lead)),down=Math.min(1,(q.l+q.flat+q.back-a)/q.back),side=Math.min(1,(q.w/2+fall-b)/fall)
  sum+=q.h*(lead?up*up*(3-2*up):up)*down*down*(3-2*down)*side*side*(3-2*side)
 }
 return sum
}
// The ground of a course in the country, with its steps.
export const groundAt=(c:Course,u:number,v:number)=>terrain(u,v)+(c.steps?stepsAt(c,u,v):0)
// Numbers of the jumps that lead into water on a cross-country track.
export const fordsOf=(c:Course)=>c.fords??[11,26]
export const label=(g:Gate)=>!g.k?g.num?'Finish':'Start':g.num+(['','A','B','C'][g.part]||'')+(g.alt?' • wide':'')
export function length(p:P[],hill=false){let d=0;for(let j=1;j<p.length;j++)d+=Math.hypot(len(p[j-1],p[j]),hill?terrain(...p[j])-terrain(...p[j-1]):0);return d}
export function line(p:P[],b:P){
 let a=p[p.length-1],n=Math.ceil(len(a,b)/.65)
 for(let i=1;i<=n;i++)p.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return p
}
export function arc(p:P[],x:number,y:number,r:number,a:number,b:number){
 let n=Math.ceil(Math.abs(b-a)*r/.45)
 for(let i=1;i<=n;i++){let t=a+(b-a)*i/n;p.push([x+r*Math.cos(t),y+r*Math.sin(t)])}return p
}
export const gate=(p:P,d:P,num=0,h=0,l=0,style=0,part=0,k=h?1:0,w=k?4:9,alt=0):Gate=>({p,d,num,h,l,style,part,k,w,alt})
const pi=Math.PI
function school(id:string,name:string):Course{
 let g:Gate[]=[gate([-30,-47],[0,1])],route:P[]=[[-30,-47]]
 const fence=(x:number,y:number,d:number,num:number,h:number,l=0,style=num,part=0)=>g.push(gate([x,y],[0,d],num,h,l,style,part))
 fence(-30,-25,1,1,.8,0,1)
 if(id==='intro'){
  line(route,[-30,-8]);g.push(gate([-30,-8],[0,1],2))
 }else{
  fence(-30,3,1,2,.9,.75,3);fence(-30,23,1,3,.95,0,2)
  fence(0,1,-1,4,.95,0,4);fence(0,-23,-1,5,1,.85,0)
  fence(30,-6,1,6,.85,0,5,1);fence(30,4.8,1,6,.9,0,5,2)
  fence(30,26,1,7,1,0,6);g.push(gate([30,43],[0,1],8))
  line(route,[-30,23]);arc(route,-15,23,15,pi,0);line(route,[0,-23]);arc(route,15,-23,15,pi,pi*2);line(route,[30,43])
 }
 return {id,name,mode:0,night:false,question:'',g,route,spawn:[-30,-54],yaw:0,len:length(route),limit:id==='intro'?20:55}
}
export const intro=school('intro','The first fence')
export const schooling=school('school','Schooling round')
// Each row starts a new track. A turn joins consecutive tracks at the specified station.
function arena(id:string,name:string,X:number[],V:number[],ys:number[][],seed:number,night=false,off=false):Course{
 let route:P[]=[[X[0],V[0]]],g=[gate(route[0],[0,1])],num=0
 X.forEach((x,i)=>{
  const sign=i%2?-1:1
  ys[i].forEach((y,j)=>{
   let part=j>0&&Math.abs(y-ys[i][j-1])<13?g[g.length-1].part+1:0
   if(!part){num++;if(Math.abs(y-ys[i][j+1])<13)part=1}
   let style=(num+seed)%7,water=!off&&num===5+seed%3&&!part
   g.push(gate([x,y],[0,sign],num,water?.12:1.02+seed*.045+(num%3)*.06,water?2.7:(style%3===1&&!part?1.04:0),style,part,water?2:1,water?4.8:4.3))
  })
  line(route,[x,V[i+1]])
  if(i<X.length-1){
   const b=X[i+1];let a=x<b?pi:0
   arc(route,(x+b)/2,V[i+1],Math.abs(x-b)/2,a,a+(x<b?-1:1)*sign*pi)
  }
 })
 g.push(gate(route.at(-1)!,[0,X.length%2?1:-1],num+1))
 // Vary the tracks by a smooth lateral offset. Both tangent and station follow the same change.
 const offset=(v:number)=>off?6.2*Math.sin((v+34)*.052):[0,0,4.7,-3.8,6.55,-5.68][seed]*Math.sin((v+seed*6)*(.038+.0025*seed))
 const turn=(v:number)=>Math.atan((offset(v+.01)-offset(v-.01))/.02)
 const shaped=route.map(([x,v])=>[x+offset(v),v] as P)
 for(let item of g){
  const [x,v]=item.p,t=turn(v),sgn=item.d[1];item.p=[x+offset(v),v];item.d=[sgn*Math.sin(t),sgn*Math.cos(t)]
 }
 const l=length(shaped)
 return {id,name,question:'',mode:off?3:0,night,route:shaped,g,spawn:[X[0]+offset(V[0]-6),V[0]-6],yaw:turn(V[0]),len:l,limit:Math.ceil(l/(off?6.2:5.5))}
}
// Memoized lazy array backed by a real Array target so indexing, iteration, Array.isArray,
// slice/map/find/some/filter, and element structuredClone behave identically while building each entry on first access.
export function lazyList<T>(count:number,make:(i:number)=>T):T[]{
 const items:(T|undefined)[]=new Array(count)
 const get=(i:number):T=>{let v=items[i];if(v===undefined)items[i]=v=make(i);return v}
 const idx=(p:string|symbol)=>{if(typeof p!=='string')return -1;const i=Number(p);return Number.isInteger(i)&&i>=0&&i<count&&String(i)===p?i:-1}
 return new Proxy(items as T[],{
  get(target,prop,receiver){
   if(prop==='length')return count
   if(prop===Symbol.iterator)return function*(){for(let i=0;i<count;i++)yield get(i)}
   const i=idx(prop);if(i>=0)return get(i)
   return Reflect.get(target,prop,receiver)
  },
  has(target,prop){return idx(prop)>=0||Reflect.has(target,prop)},
  ownKeys(){const keys=Array.from({length:count},(_,i)=>String(i));keys.push('length');return keys},
  getOwnPropertyDescriptor(target,prop){const i=idx(prop);if(i>=0)get(i);return Reflect.getOwnPropertyDescriptor(target,prop)}
 })
}
const ringMakers:(()=>Course)[]=[
 ()=>arena('a','First qualifier',[-33,-11,11,33],[-47,32,-31,32,-46],[[-31,-15,1,17],[17,-2,-13],[-16,4,21],[17,-3,-24]],1),
 ()=>arena('b','Second qualifier',[34,12,-12,-34],[-47,36,-35,31,-44],[[-31,-10,12,23],[21,0,-19],[-18,6,21],[15,-5,-25]],2),
 ()=>arena('c','Third qualifier',[-34,-10,13,34],[-47,30,-33,33,-45],[[-29,-8,13],[14,-3,-14,-25],[-18,-3,12,25],[16,-4,-24]],3,true),
 ()=>arena('d','Final A',[33,10,-11,-33],[-48,35,-32,36,-44],[[-32,-15,2,19],[21,1,-19],[-16,1,12,23],[20,-1,-22]],4,true),
 ()=>arena('e','Final B',[-32,-12,10,32],[-47,38,-33,32,-46],[[-30,-10,13,24],[9,-7,-22],[-17,2,19],[17,-1,-12,-29]],5,true),
 ()=>arena('off','Against the clock',[-28,0,28],[-43,21,-24,42],[[-24,1],[2,-13],[-6,18]],2,true,true)
]
export const ring:Course[]=lazyList(ringMakers.length,i=>ringMakers[i]())
export function dressage(id:string,name:string):Course{
 return {id,name,mode:1,night:false,question:'',g:[gate([0,0],[0,1],0,0,0,0,0,0,4),gate([0,30],[0,1],1)],spawn:[0,-5],yaw:0,route:[[0,0],[0,60]],len:0,limit:0}
}
// A closed, C1 Catmull–Rom field loop with a short gap for the finish. Rescale horizontal axes against 3D length.
function country(){
 const pts:P[]=[[0,0],[0,200],[150,380],[410,425],[555,640],[407,852],[176,750],[9,563],[-161,675],[-287,932],[-582,854],[-581,610],[-322,475],[-200,268],[-420,166],[-666,330],[-810,128],[-575,-84],[-276,-148],[-55,-115]]
 const n=pts.length,p:P[]=new Array(10000)
 for(let i=0;i<10000;i++){
  const v=i*.00198,l=Math.floor(v),t=v-l
  const A=pts[(l+n-1)%n],B=pts[(l+n)%n],C=pts[(l+n+1)%n],D=pts[(l+n+2)%n]
  p[i]=[B[0]+.5*t*(C[0]-A[0]+t*(2*A[0]-5*B[0]+4*C[0]-D[0]+t*(3*B[0]-A[0]-3*C[0]+D[0]))),B[1]+.5*t*(C[1]-A[1]+t*(2*A[1]-5*B[1]+4*C[1]-D[1]+t*(3*B[1]-A[1]-3*C[1]+D[1])))]
 }
 for(let j=0;j<5;j++){const r=5570/length(p,true);for(let i=0;i<10000;i++){p[i][0]*=r;p[i][1]*=r}}
 const long=new Float64Array(p.length-1);for(let i=0;i<long.length;i++)long[i]=len(p[i],p[i+1])
 function station(d:number){
  let i=0;while(i<p.length-2&&d>long[i])d-=long[i++]
  const a=p[i],b=p[i+1],l=len(a,b),f:P=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  return [[a[0]+d*f[0],a[1]+d*f[1]] as P,f] as const
 }
 const g=[gate(...station(0))]
 const dist=[102,294,470,599,630,852,1071,1210,1380,1520,1711,1770,1940,2081,2350,2495,2725,2890,3102,3225,3460,3692,3788,3990,4102,4284,4410,4560,4792,4930,5060,5190,5302,5390,5480]
 dist.forEach((d,i)=>{
  let [pos,f]=station(d),k=[5,9,20,30].includes(i)?4:[3,12,22].includes(i)?6:i%3===0?5:3
  let narrow=[4,23,32].includes(i)
  g.push(gate(pos,f,i+1,k===6?.25:.89+(i%4)*.065,k===6?1.6:.35,i%6,0,k,narrow?3.1:5))
  if(narrow)g.push(gate([pos[0]+8*f[1],pos[1]-8*f[0]],f,i+1,.8,.3,5,0,3,6,1))
 })
 g.push(gate(p.at(-1)!,g.at(-1)!.d,36))
 let [dx,dv]=g[0].d
 return {id:'xc',name:'Attica cross-country',mode:2,night:false,question:'',g,route:p,spawn:[-12*dx,-12*dv] as P,yaw:Math.atan2(dx,dv),len:length(p,true),limit:586}
}
// Build Attica cross-country lazily on first access to geometry, then replace getters with plain properties.
let xcBuilt:Course|undefined
function fillXc(){
 if(!xcBuilt){
  xcBuilt=country()
  Object.defineProperties(xc,{
   g:{value:xcBuilt.g,writable:true,enumerable:true,configurable:true},
   route:{value:xcBuilt.route,writable:true,enumerable:true,configurable:true},
   spawn:{value:xcBuilt.spawn,writable:true,enumerable:true,configurable:true},
   yaw:{value:xcBuilt.yaw,writable:true,enumerable:true,configurable:true},
   len:{value:xcBuilt.len,writable:true,enumerable:true,configurable:true}
  })
 }
 return xcBuilt
}
export const xc:Course={
 id:'xc',name:'Attica cross-country',mode:2,night:false,question:'',limit:586,
 get g(){return fillXc().g},
 get route(){return fillXc().route},
 get spawn(){return fillXc().spawn},
 get yaw(){return fillXc().yaw},
 get len(){return fillXc().len}
}
export function sector(a:number,b:number,name:string):Course{
 const fences=xc.g.filter(g=>g.k&&g.num>=a&&g.num<=b)
 const along=(g:Gate,l:number):P=>[g.p[0]+l*g.d[0],g.p[1]+l*g.d[1]]
 let f=fences[0],e=fences.filter(g=>!g.alt).at(-1)!,start=along(f,-34),finish=along(e,39)
 const near=(p:P)=>xc.route.reduce((best,v,j)=>len(p,v)<len(p,xc.route[best])?j:best,0)
 const route=xc.route.slice(near(start),near(finish)+1)
 return {...xc,id:'sector'+a,name,g:[gate(start,f.d),...fences,gate(finish,e.d,36)],route,spawn:along(f,-44),yaw:Math.atan2(...f.d),len:length(route,true),limit:Math.ceil(length(route,true)/8),question:''}
}

// Move the suggested line to the wider flags. Preserve station indices so a player
// can take over the reins mid-sector without a discontinuity in course progress.
const branches=new WeakMap<Course,P[]>()
// A course whose designer has drawn the longer way himself keeps it here, by id.
export const ways=new Map<string,P[]>()
// Lays out what is only made when somebody asks for it.
export const late:{way?:(id:string)=>void}={}
export function suggested(c:Course,wide=false):P[]{
 if(!wide||c.mode!==2)return c.route
 if(!ways.has(c.id))late.way?.(c.id)
 const drawn=ways.get(c.id),cached=drawn?.length===c.route.length?drawn:branches.get(c)
 if(cached)return cached
 const path=c.route.slice()
 for(let i=1;i<c.g.length;i++){
  const gate=c.g[i]
  if(!gate.alt)continue
  const direct=c.g[i-1],du=gate.p[0]-direct.p[0],dv=gate.p[1]-direct.p[1]
  const approach=Math.min(57,len(c.g[i-2].p,direct.p)-4)
  const depart=Math.min(58,len(c.g[i+1].p,direct.p)-4)
  for(let k=0;k<path.length;k++){
    const p=path[k],x=p[0]-direct.p[0],y=p[1]-direct.p[1]
    if(x*x+y*y>65*65)continue
    const d=x*gate.d[0]+y*gate.d[1],extent=d<0?approach:depart
    const t=Math.max(0,Math.min(1,(extent-Math.abs(d))/(extent-7)))
    if(t>0){let f=t*t*(3-2*t);path[k]=[p[0]+du*f,p[1]+dv*f]}
  }
 }
 branches.set(c,path)
 return path
}
const stations=new WeakMap<Course,Float64Array>()
export function progressAt(c:Course,j:number){
 let a=stations.get(c)
 if(!a){
  a=new Float64Array(c.route.length)
  for(let k=1;k<a.length;k++){
   const p=c.route[k-1],q=c.route[k]
   a[k]=a[k-1]+Math.hypot(len(p,q),terrain(...q)-terrain(...p))
  }
  stations.set(c,a)
 }
 return a[j]/a[a.length-1]
}
