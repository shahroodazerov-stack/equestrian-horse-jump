// The longer way where it really goes round: a lane mown through the meadow,
// with a gate of striped poles where it leaves the line, a board with an arrow
// that a rider reads at a gallop, and stakes with a cord round both its bends.
// So he sees from far off that there is a way out, and how long it is.
import * as T from 'three'
import {suggested,type Course,type P as Flat} from '../../content/courses'
import {Kit,L,type C,type P} from '../wild-houses'
import type {Relief} from '../wild-relief'
import {crafted,H,solidOf,withSolid} from './crafted'
import {limb} from './place-kit'
import {board,round_} from './wings'
import {dry} from './ashore'

// One point a metre, its direction, and how far it lies from the straight way.
// `side` is 1 where it leaves to the right and -1 to the left. `box` is where it lies, with what is mown beside it.
export type Lane={p:Flat[],d:Flat[],off:number[],num:number,side:1|-1,box:[number,number,number,number]}
const known=new WeakMap<Course,Lane[]>()
export const half=3.3
export function lanes(c:Course):readonly Lane[]{
 let all=known.get(c);if(all)return all;known.set(c,all=[])
 if(!c.land||c.g.every(g=>!g.alt))return all
 const line=suggested(c),way=suggested(c,true);if(way.length!==line.length)return all
 for(let i=0;i<way.length;i++){
  if(way[i]===line[i])continue
  let k=i,most=0;while(k<way.length&&way[k]!==line[k]){most=Math.max(most,Math.hypot(way[k][0]-line[k][0],way[k][1]-line[k][1]));k++}
  // Nine metres to the side is no way round.
  if(most>12){
   const m=i+Math.floor((k-i)/3),[a,b,q]=[line[m-1],line[m],way[m]],lane:Lane={p:[],d:[],off:[],num:0,side:(q[0]-b[0])*(b[1]-a[1])-(q[1]-b[1])*(b[0]-a[0])<0?-1:1,box:[1e9,1e9,-1e9,-1e9]};let rest=0
   for(let j=i;j<k;j++){const a=way[j-1],b=way[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;for(let s=rest?1-rest:0;s<l;s+=1)lane.p.push([a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l]),lane.d.push([(b[0]-a[0])/l,(b[1]-a[1])/l]);rest=(rest+l)%1}
   for(const [x,v] of lane.p)lane.box=[Math.min(lane.box[0],x-half-2),Math.min(lane.box[1],v-half-2),Math.max(lane.box[2],x+half+2),Math.max(lane.box[3],v+half+2)]
   for(const p of lane.p){let d=1e9;for(let j=Math.max(0,i-90);j<Math.min(line.length,k+90);j++)d=Math.min(d,Math.hypot(line[j][0]-p[0],line[j][1]-p[1]));lane.off.push(d)}
   lane.num=c.g.filter(g=>g.alt).map(g=>[g.num,Math.min(...lane.p.map(p=>Math.hypot(p[0]-g.p[0],p[1]-g.p[1])))] as const).sort((a,b)=>a[1]-b[1])[0][0];all.push(lane)}
  i=k
 }
 return all
}
// How well the lane is mown at a point, as `kept` in apron.ts asks it.
export function laneAt(c:Course,x:number,v:number){let d=1e9;for(const l of lanes(c)){if(x<l.box[0]||v<l.box[1]||x>l.box[2]||v>l.box[3])continue;for(let i=0;i<l.p.length;i+=2)d=Math.min(d,(l.p[i][0]-x)**2+(l.p[i][1]-v)**2)}const t=Math.max(0,Math.min(1,(half+.2-Math.sqrt(d))/1.4));return t*t*(3-2*t)}

const chalk:C=[.78,.77,.73],ink:C=[.020,.020,.022],red:C=[.40,.022,.018]
export function markLanes(root:T.Object3D,r:Relief,low:boolean){
 const {c}=r;for(const l of lanes(c)){
  const k=new Kit(),n=l.p.length,at=(i:number,o:number):[number,number]=>[l.p[i][0]+o*l.d[i][1],l.p[i][1]-o*l.d[i][0]],y=(x:number,v:number)=>r.height(x,v)
  // Every stick knows how high above its own foot a point lies: only there is it wet and green.
  const solid=solidOf(k),foot=(x:number,h:number,v:number)=>{for(let i=solid.length;i<k.p.length;i+=3)solid.push(k.p[i]-x,k.p[i+1]-h,k.p[i+2]+v)}
  // Free of the straight way: nobody who jumps on may ride into a stake.
  const line=suggested(c),clear=(x:number,v:number,d:number)=>dry(r,x,v,.4)&&line.every(p=>Math.hypot(p[0]-x,p[1]-v)>d)&&c.g.every(g=>!g.k||Math.hypot(g.p[0]-x,g.p[1]-v)>g.w/2+1.4)&&l.p.every(p=>Math.hypot(p[0]-x,p[1]-v)>half-.4)
  // The gate: two poles in black and white, a white flag on the left and a red one on the right, both with a black band.
  let mouth=0;while(mouth<n-1&&l.off[mouth]<7.5)mouth++
  for(const s of [-1,1]){const [x,v]=at(mouth,s*(half+.35)),h=y(x,v),d=l.d[mouth],b=5.5;for(let i=0;i<9;i++)limb(k,[[x,h-.3+i*(b/9+.03),-v],[x,h-.3+(i+1)*(b/9+.03),-v]],.075,.075,low?6:12,i%2?ink:chalk,.0,H.paint);round_(k,x,h+b,-v,.085,.085,.085,L.plain,ink,8,6)
   const u:P=[d[1]*s,0,d[0]*s],f=(a:number,q:number):P=>[x+u[0]*a+.06*Math.sin(a*6)*d[0],h+b-.12-q-.10*a*a,-v+u[2]*a-.06*Math.sin(a*6)*d[1]],m=low?3:8;for(let i=0;i<m;i++)for(const [q0,q1,t] of [[0,.36,s>0?red:chalk],[.36,.60,ink],[.60,.96,s>0?red:chalk]] as const)k.face(f(i/m*1.45,q1),f((i+1)/m*1.45,q1),f((i+1)/m*1.45,q0),f(i/m*1.45,q0),H.cloth,t);foot(x,h,v)}
  // The board stands on the side of the bend, before it, and looks at whoever is coming.
  for(const back of [2,5,8,11,14]){const e=line.reduce((m,p,i)=>Math.hypot(p[0]-l.p[0][0],p[1]-l.p[0][1])<Math.hypot(line[m][0]-l.p[0][0],line[m][1]-l.p[0][1])?i:m,0),i=Math.max(1,e-back*2+8),a=line[i-1],b=line[i],w=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=[(b[0]-a[0])/w,(b[1]-a[1])/w],o=5.4*l.side,x=b[0]+o*d[1],v=b[1]-o*d[0]
   if(!dry(r,x,v,.5)||l.p.some(p=>Math.hypot(p[0]-x,p[1]-v)<half-.6)||c.g.some(g=>g.k&&Math.hypot(g.p[0]-x,g.p[1]-v)<2.2))continue
   const own=new Kit(),turn=Math.atan2(-d[0],d[1]),cs=Math.cos(turn),sn=Math.sin(turn),h=y(x,v);for(const s of [-1,1])limb(own,[[s*.62,-.4,0],[s*.62,1.95,0]],.050,.045,low?6:10,[.30,.21,.125],.06,H.wood);own.box(0,1.45,.045,1.62,.80,.05,H.cloth,chalk);own.box(0,1.45,.030,1.72,.90,.04,H.paint,ink)
   const arrow:[number,number][]=[[-.62,1.35],[.12,1.35],[.12,1.16],[.62,1.45],[.12,1.74],[.12,1.55],[-.62,1.55]]
   board(own,l.side>0?arrow:arrow.map(([a,b]):[number,number]=>[-a,b]).reverse(),.012,H.cloth,ink,.078)
   // Large enough to be read from sixty metres, and painted this week: worn paint broke the arrow in two.
   for(let i=0;i<own.p.length;i++)own.p[i]*=1.38
   for(let i=0;i<own.p.length;i+=3){k.p.push(x+own.p[i]*cs+own.p[i+2]*sn,h+own.p[i+1],-v-own.p[i]*sn+own.p[i+2]*cs);k.n.push(own.n[i]*cs+own.n[i+2]*sn,own.n[i+1],-own.n[i]*sn+own.n[i+2]*cs)}for(const q of own.m)k.m.push(q);for(const q of own.c)k.c.push(q);for(const q of own.p)solid.push(q);break}
  // Stakes on the outside of the way all round, on the inside only where it bends.
  for(const s of [-1,1]){let was:P|undefined;for(let i=4;i<n-4;i+=5){const bend=Math.abs(Math.atan2(l.d[Math.max(0,i-6)][0]*l.d[Math.min(n-1,i+6)][1]-l.d[Math.max(0,i-6)][1]*l.d[Math.min(n-1,i+6)][0],1))
    const [x,v]=at(i,s*(half+.75)),h=y(x,v);if(s===l.side&&bend<.25||!clear(x,v,6.8)){was=undefined;continue}
    const lean=.05*Math.sin(i*3.7),top:P=[x+lean,h+.98,-v+.04*Math.sin(i*5.1)];limb(k,[[x,h-.25,-v],top],.030,.026,low?4:7,chalk,.05,H.paint);if(was){const a=was,m=low?1:4,p=(u:number):P=>[a[0]+(top[0]-a[0])*u,a[1]+(top[1]-a[1])*u-.10-.13*Math.sin(u*Math.PI),a[2]+(top[2]-a[2])*u];for(let j=0;j<m;j++)k.beam(p(j/m),p((j+1)/m),.020,L.plain,chalk)}was=top;foot(x,h,v)}}
  const g=withSolid(k),o=new T.Mesh(g,crafted(.25));o.name='Longer way '+l.num;o.castShadow=o.receiveShadow=true;g.computeBoundingSphere();o.userData.far=low?180:320;root.add(o)
 }
}
