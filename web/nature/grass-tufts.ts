// Grass that stands. Every blade near the lens is a blade: it has a root, a
// height, a width, an age and a lean of its own, and it arches out of a tuft.
// Three rings of tufts, a ring of seed heads and a ring of leaves lying in the
// grass lie over each other. A ring never ends at a line: with every metre a
// few more tufts have sunk into the ground, and those that are left are wider.
// The pattern of roots is fixed and falls into cells. For each picture only the
// cells in view are listed, each no longer than its distance asks: a tenth of
// what a whole ring would draw. The colour is worked out with the same noise as
// the ground below, see wild-ground.ts, so that blades and ground agree.
import {firstRows} from '../view/first-rows'
import * as T from 'three'
import {rand} from '../mesh'
import {bendAt} from '../turf'
import {noiseShader} from '../wild-ground'
import {wake,wakeShader} from '../wake'
import {aprons} from './apron'
import {breath,windShader} from './wind'
import {churnShader,heldShader,keepsAt} from './track'
import {laidMap,laidShader} from './treads'
import {grazed} from './moor'
import {wildSheets} from '../flora'
import {riverOf} from '../../content/country'
import type {Impression} from '../footing'
import {step,type Relief} from '../wild-relief'
import {living,swardLight,tussockShader} from './tussock'
import {floorOf} from './trunks'
import {builtMaps} from './built-map'
import {finds,heap,thingPaint,thingVertex} from './small-things'
import type {Lawn} from '../lawn'
import {engine} from '../engine/engine'
import {grassRoots} from '../engine/stage'

// What grows in a landscape, in metres. `line` is the bitten turf of the rides,
// `side` the grass beside them, `rough` the tussocks where nobody mows and
// `share` how much of the open ground they take. `stalks` with seed heads,
// `dead` blades, `herbs` low in the grass and `fall`, the leaves of the trees,
// run from 0 to 1. With `petals` the fall is blossom, a handful on each place instead of one leaf. `sparse` lets the two inner rings
// thin out that much earlier, for a page with a herd in it. `clump` is how far the tufts draw together, `wide` a blade.
type Growth={line:number,side:number,rough:number,share:number,clump:number,wide:number,stalks:number,dead:number,herbs:number,fall:number,straw:readonly[number,number,number],head:readonly[number,number,number],hue:readonly[number,number,number],own?:boolean,petals?:boolean,finds?:string,sparse?:number}
const autumn:Growth={line:.074,side:.155,rough:.34,share:.60,clump:.62,wide:.0062,stalks:.85,dead:.12,herbs:.55,fall:1,straw:[.40,.29,.135],head:[.36,.26,.14],hue:[1,1,1]}
export const growths:Record<string,Growth>={
 autumn,
 bluegrass:{...autumn,line:.080,side:.155,rough:.27,share:.42,clump:.40,dead:.015,stalks:.28,herbs:.9,fall:0,wide:.0066,straw:[.22,.27,.12],head:[.25,.25,.16],hue:[.95,1.02,.90]},
 lavender:{...autumn,line:.066,side:.18,rough:.42,share:.72,clump:.45,dead:.42,stalks:1,herbs:.3,fall:0,wide:.0050,straw:[.47,.385,.225],head:[.48,.39,.235]},
 heather:{...autumn,line:.066,side:.17,rough:.35,share:.70,clump:.72,dead:.26,stalks:.95,herbs:.2,fall:0,wide:.0054,straw:[.37,.27,.13],head:[.31,.20,.13]},
 alps:{...autumn,line:.078,side:.21,rough:.40,share:.62,clump:.35,dead:.07,stalks:.6,herbs:.8,fall:0,wide:.0062,straw:[.31,.27,.12],head:[.33,.28,.17]},
 blossom:{...autumn,line:.070,side:.14,rough:.26,share:.45,clump:.40,dead:.06,stalks:.45,herbs:.8,fall:1,petals:true,straw:[.27,.27,.11],head:[.29,.27,.14]},
 jungle:{...autumn,line:.070,side:.16,rough:.40,share:.42,clump:.62,dead:.07,stalks:.20,herbs:.8,fall:0,wide:.0072,straw:[.23,.25,.085],head:[.23,.22,.10]},
 // Marram: long rolled leaves in round clumps, last year's grey ones between them.
 shore:{...autumn,line:.0,side:.42,rough:.72,share:.85,clump:.92,dead:.34,stalks:.40,herbs:0,fall:0,wide:.0052,straw:[.42,.34,.20],head:[.42,.34,.20],own:true}
}
const prints=24
// Limits that hold everywhere, in metres. The shader below and tests/nature/grass.test.ts read the same numbers.
// A mown apron stays this short, blades end this far above the water, and no blade is longer than `long` of its tuft.
export const mown={low:.068,more:.024,bunch:[.62,1.18] as const,long:1.30},shoreline=.16
// Leaves lie where the crowns are thick, and where the wind has carried them: so far, and so much of them.
export const drifts=[[0,1],[7,.70],[15,.38]] as const,litter=[.06,.62] as const
// One ring. `reach` is where the last tuft has gone, `full` how far it is
// complete, `tufts` on a square metre, `rows` the cuts across each blade.
for(const land in growths)if(land in finds)growths[land]={...growths[land],finds:land}
export type Ring={name:string,kind:'blade'|'stalk'|'leaf'|'thing',reach:number,full:number,cell:number,tufts:number,blades:number,rows:readonly (readonly number[])[],least:number,wide:number}
export const rings=(low:boolean,g:Growth):Ring[]=>{
 const two=[0,.52,1],one=[0,1],l:Ring[]=low?[
  {name:'Standing blades',kind:'blade',reach:9,full:4.8,cell:1.5,tufts:48,blades:6,rows:[two,one,one,one,one,one],least:1.15,wide:2.15},
  {name:'Distant blades',kind:'blade',reach:32,full:9,cell:4,tufts:7.5,blades:4,rows:[one],least:1.28,wide:2.35},
  {name:'Far tufts',kind:'blade',reach:96,full:22,cell:16,tufts:.70,blades:3,rows:[one],least:1.45,wide:2.95}]:[
  {name:'Standing blades',kind:'blade',reach:14.5,full:6,cell:1.45,tufts:122,blades:12,rows:[two,one,one,one,one,one],least:.84,wide:1.76},
  {name:'Distant blades',kind:'blade',reach:36,full:12,cell:3.5,tufts:17,blades:7,rows:[one],least:1.0,wide:1.9},
  {name:'Far tufts',kind:'blade',reach:150,full:32,cell:12,tufts:.85,blades:5,rows:[one],least:1.1,wide:2.5}]
 if(g.sparse)for(const i of [0,1])l[i]={...l[i],full:l[i].full*g.sparse}
 // On the dunes the far tufts are all there is to see, and they stand on every crest.
 if(g.own)for(const [i,more,far] of [...low?[[0,1.0,1.08] as const]:[],[1,low?1.08:1.05,1.1],[2,1.45,1.25]] as const)l[i]={...l[i],tufts:l[i].tufts*more,full:l[i].full*far}
 if(g.stalks>.01)l.push({name:'Seed heads',kind:'stalk',reach:low?12:34,full:low?5:9.5,cell:4,tufts:low?1.2:2.0,blades:low?2:4,rows:[low?[0,.77,.89,1]:[0,.42,.77,.88,1]],least:low?.60:.55,wide:low?1.1:1})
 if(g.fall+g.herbs>.01)l.push({name:'Leaves in the grass',kind:'leaf',reach:g.petals?low?10:14:low?9:10.5,full:g.petals?low?3.4:4.9:low?3.4:4.8,cell:2,tufts:low?5:g.petals?20:11.5,blades:4,rows:[],least:0,wide:1})
 if(g.finds)l.push({name:'Small things',kind:'thing',reach:low?9:15,full:low?4:7,cell:2,tufts:low?1.5:2.3,blades:1,rows:[],least:0,wide:1})
 return l
}
// The roots of one ring: a pattern of eight by eight cells that repeats over the
// country. In each cell the roots stand in the order in which they appear.
const across=8,wide_=1024,mod=(n:number)=>(n%across+across)%across
const mix_=(i:number,j:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
export function pattern(ring:Ring,seed:number){
 const side=ring.cell*across,n=Math.round(side*side*ring.tufts),q=rand(seed),cells=Array.from({length:across*across},()=>[] as number[])
 // A low discrepancy sequence spaces the roots evenly, and so does every first part of it.
 // Left as it is, it is a lattice, and ten metres ahead the tufts stand in rows like a crop. So each root may stray most of the way to its neighbour.
 for(let i=0;i<n;i++){const stray=.85/Math.sqrt(Math.max(i,n*.2)),x=(i*.7548776662+q()*stray)%1*across,z=(i*.5698402910+q()*stray)%1*across,a=Math.floor(x),b=Math.floor(z);cells[b*across+a].push((x-a)*ring.cell,(z-b)*ring.cell,i/n,q())}
 return cells.map(c=>Float32Array.from(c))
}
// What never changes about one square of a ring: how high it lies, how far from the way, whether it is
// under water. It is asked once.
type Square={a:number,b:number,y:number,way:number,wet:boolean,own:number,d:number}
const squareAt=(r:Relief,size:number,a:number,b:number,out?:Square):Square=>{
 const X=(a+.5)*size,Z=(b+.5)*size,y=r.height(X,-Z)
 if(out){out.a=a;out.b=b;out.y=y;out.way=r.near(X,-Z);out.wet=sunk(r,X,Z,size,y);out.own=mix_(a,b);out.d=0;return out}
 return {a,b,y,way:r.near(X,-Z),wet:sunk(r,X,Z,size,y),own:mix_(a,b),d:0}
}
// A table of 64 by 64 that goes round and round over the country: no ring sees half as many at once.
const squares=new WeakMap<readonly Float32Array[],{r:Relief,at:(Square|undefined)[]}>(),turn_=63
function squaresOf(cells:readonly Float32Array[],r:Relief){
 let k=squares.get(cells);if(k?.r!==r)squares.set(cells,k={r,at:Array.from({length:(turn_+1)**2})});return k.at
}
// How far from the camera a root is there at all: the distance at which its turn is over, as the shader has it.
const ends_=new WeakMap<readonly Float32Array[],Float32Array[]>()
export function endsOf(ring:Ring,cells:readonly Float32Array[]){
 let l=ends_.get(cells);if(l)return l
 const stands=(turn:number,d:number)=>Math.min(1,Math.pow(ring.full/Math.max(d,.1),1.35))*(1-smooth(ring.reach*.70,ring.reach,d))*1.18>turn
 ends_.set(cells,l=cells.map(c=>Float32Array.from({length:c.length/4},(_,i)=>{let a=0,b=ring.reach;while(b-a>.002){const m=(a+b)/2;if(stands(c[4*i+2],m))a=m;else b=m}return b})));return l
}
// The ground of a square may rise or fall by half its width from corner to middle, and a tuft leans so far into the picture.
const beside_=(X:number,Y:number,Z:number,size:number)=>{for(let k=0;k<16;k+=4)if(side[k]*X+side[k+1]*Y+side[k+2]*Z+side[k+3]+Math.abs(side[k+1])*size*.5-size*.71+1.2<0)return true;return false}
// Lists the roots of one ring that this lens sees. Returns their number. The engine writes them down where there is one.
// `slack` is how many metres the camera may move before the list lacks a root. The shader lets grow only what stands near enough.
const list:Square[]=[],frustum=new T.Frustum(),side=new Float64Array(24),_sq:Square={a:0,b:0,y:0,way:0,wet:false,own:0,d:0};export const room=(ring:Ring)=>wide_*(ring.kind==='leaf'||ring.kind==='thing'?6:ring.full>20?40:ring.tufts>120?28:18)
export function inSight(ring:Ring,cells:readonly Float32Array[],r:Relief,lens:T.Matrix4,x:number,z:number,data:Float32Array,quick?:ReturnType<typeof grassRoots>,slack=0){
 const size=ring.cell,R=ring.reach+slack,most=data.length/4,far=ring.kind==='blade'&&ring.full>=7&&!!r.c.land&&growths[r.c.land]?.own!==true;frustum.setFromProjectionMatrix(lens);list.length=0
 for(let k=0;k<6;k++){const {normal:q,constant}=frustum.planes[k];side[4*k]=q.x;side[4*k+1]=q.y;side[4*k+2]=q.z;side[4*k+3]=constant+size*.71+.5+slack}
 if(slack)side[19]=1e9// The far plane is no end of a ring.
 if(quick){quick.find(side,x,z,ring,ring.kind==='stalk',far,slack,(a,b)=>squareAt(r,size,a,b,_sq));return quick.grow(data)}
 const ends=endsOf(ring,cells)
 const known=squaresOf(cells,r)
 for(let b=Math.floor((z-R)/size);b*size<z+R;b++)for(let a=Math.floor((x-R)/size);a*size<x+R;a++){
  const X=(a+.5)*size,Z=(b+.5)*size,u=Math.max(0,Math.abs(X-x)-size/2),v=Math.max(0,Math.abs(Z-z)-size/2);if(u*u+v*v>=R*R)continue
  const key=(b&turn_)*(turn_+1)+(a&turn_);let q=known[key]
  if(!q||q.a!==a||q.b!==b)known[key]=q=squareAt(r,size,a,b,q)
  if(q.wet||ring.kind==='stalk'&&q.way<4-size)continue
  const Y=q.y+.3;let seen=true;for(let k=0;k<24;k+=4)if(side[k]*X+side[k+1]*Y+side[k+2]*Z+side[k+3]<0){seen=false;break}
  if(!seen)continue
  q.d=Math.sqrt(u*u+v*v);list.push(q)
 }
 // From near to far, so that what stands in front hides what lies behind before it costs anything.
 list.sort((p,q)=>p.d-q.d);let n=0
 for(const q of list){
  const {a,b,own}=q,d=Math.max(0,q.d-slack),which=mod(b)*across+mod(a),cell=cells[which],end=ends[which],way=far&&q.d>21-size*1.5&&q.way<size*.75+3,keep=Math.min(1,Math.pow(ring.full/Math.max(d,.1),1.35))*(1-smooth(ring.reach*.70,ring.reach,d))*1.18
  for(let i=0;i<cell.length&&cell[i+2]<keep&&n<most;i+=4){const o=4*n,X=a*size+cell[i],Z=b*size+cell[i+1]
   // On the way itself the tufts have sunk into the ground by here (see `keep` in the shader). Root by root, or a square ends at a line.
   if(way&&(X-x)**2+(Z-z)**2>(22+slack)**2&&r.near(X,-Z)<3)continue
   // Too far away for its turn, or beside the picture: a square is as wide as a room, and each root costs the card some forty corners.
   if((X-x)**2+(Z-z)**2>(end[i/4]+slack)**2||beside_(X,q.y,Z,size))continue
   n++;data[o]=X;data[o+1]=Z;data[o+2]=cell[i+2];data[o+3]=(cell[i+3]+own)%1}
 }
 return n
}
// The list holds for a while: it is written for a lens that sees a little more, and written again when the camera has moved by
// the slack or looks past the edge. The slack grows with the ring, and a lens that takes turns with another one gets none.
const wider=new T.PerspectiveCamera(),planes=new T.Frustum(),looks_=.03
export const slackOf=(ring:Ring)=>Math.min(2,ring.full*.055)
export class Ahead{
 private from=new T.Vector3();private sides=new Float64Array(15);private lens?:T.Camera;private slack=-1
 constructor(readonly ring:Ring){}
 // Whether everything that this lens sees now lies within what was written.
 holds(c:T.PerspectiveCamera){
  const w=c.matrixWorld.elements,p=c.projectionMatrix.elements,s=this.sides
  if(this.slack<0||c!==this.lens||(w[12]-this.from.x)**2+(w[13]-this.from.y)**2+(w[14]-this.from.z)**2>this.slack**2)return false
  for(let i=0;i<4;i++){const u=((i&1?1:-1)+p[8])/p[0],v=((i&2?1:-1)+p[9])/p[5],x=w[0]*u+w[4]*v-w[8],y=w[1]*u+w[5]*v-w[9],z=w[2]*u+w[6]*v-w[10];for(let k=0;k<15;k+=3)if(s[k]*x+s[k+1]*y+s[k+2]*z<0)return false}
  return true
 }
 // Writes for this lens and returns the number of roots.
 write(c:T.PerspectiveCamera,cells:readonly Float32Array[],r:Relief,data:Float32Array,quick?:ReturnType<typeof grassRoots>){
  const w=c.matrixWorld.elements,full=data.length/4,alone=c===this.lens;this.lens=c;this.from.set(w[12],w[13],w[14]);this.slack=-1
  if(alone){
   const slack=slackOf(this.ring),p=wider.projectionMatrix.copy(c.projectionMatrix).elements
   for(const i of [0,5])p[i]=1/Math.tan(Math.min(1.5,Math.atan(1/p[i])+looks_))
   see.multiplyMatrices(wider.projectionMatrix,c.matrixWorldInverse);const n=inSight(this.ring,cells,r,see,w[12],w[14],data,quick,slack)
   if(n<full){planes.setFromProjectionMatrix(see);for(let k=0,q=0;k<6;k++)if(k!==4)planes.planes[k].normal.toArray(this.sides,3*q++);this.slack=slack;return n}
  }
  see.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);return inSight(this.ring,cells,r,see,w[12],w[14],data,quick)
 }
}
// A square that lies under water from corner to corner grows nothing.
const level=(r:Relief,x:number,z:number)=>r.level[Math.min(r.nz-1,Math.max(0,Math.round((z-r.z0)/step)))*r.nx+Math.min(r.nx-1,Math.max(0,Math.round((x-r.x0)/step)))]
export function sunk(r:Relief,X:number,Z:number,size:number,y=r.height(X,-Z)){
 if(y>level(r,X,Z)-.05)return false
 for(const i of [-.5,.5])for(const j of [-.5,.5]){const x=X+i*size,z=Z+j*size;if(r.height(x,-z)>level(r,x,z)-.02)return false}
 return true
}
const leaf_=(ring:Ring)=>ring.kind==='leaf',see=new T.Matrix4(),smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const v3=(v:readonly number[])=>`vec3(${v.map(n=>n.toFixed(4)).join(',')})`
export function shape(ring:Ring){
 if(ring.kind==='thing')return heap()
 const at:number[]=[],index:number[]=[]
 for(let b=0;b<ring.blades;b++){
  let n=at.length/3
  // Cross-folded 5-vertex 4-triangle leaf preserves concave 3D curl at half the triangles (4 vs 8).
  if(ring.kind==='leaf'){at.push(-1,-1,b,1,-1,b,0,0,b,-1,1,b,1,1,b);index.push(n,n+1,n+2,n+1,n+4,n+2,n+4,n+3,n+2,n+3,n,n+2);continue}
  const rows=ring.rows[b%ring.rows.length]
  rows.forEach((t,i)=>{const last=i===rows.length-1;if(last){at.push(0,t,b);index.push(n-2,n-1,n)}else{at.push(-1,t,b,1,t,b);if(i)index.push(n-2,n-1,n,n-1,n+1,n);n+=2}})
 }
 const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setIndex(index);return geo
}
// Where grass grows and how tall. Used once per vertex.
const place=(r:Relief,g:Growth,apron:string,tilled=false)=>{const {b}=r,above=b.blade.above;return `${apron}${floorOf(r).shader}
 vec4 four(vec2 p){return fract(sin(vec4(dot(p,vec2(12.9898,78.233)),dot(p,vec2(39.346,11.135)),dot(p,vec2(73.156,52.235)),dot(p,vec2(27.168,91.417))))*vec4(4375.85,2215.47,3571.13,5113.71));}
 // Banks and drops have a finer map of their own (built-map.ts). hand_ is 1 on it.
 float hand_=0.;vec2 land_(vec2 p){vec2 l=textureLod(relief_,((p-box_.xy)/box_.zw*(cells_-1.)+.5)/cells_,0.).rg,u=(p-builtBox.xy)*builtBox.zw;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){l.r=textureLod(built_,u,0.).r;hand_=1.;}return l;}
 float tall_,rough_,there_,worn_,ground_,mown_;float wilder_;vec4 bunch;vec2 slope_,nap_,warp_,line_;float share_,coarse_,trod_;vec3 tone_;vec4 chart4;
${tussockShader(r.c.land,'chart_','box_')}
 void grow(vec2 q){
  chart4=textureLod(chart_,(q-box_.xy)/box_.zw,0.);vec2 hl=land_(q);ground_=hl.r;float face_=0.,steep_=0.;
  if(hand_>.5){vec2 a=vec2(land_(q+vec2(.30,0.)).r,land_(q+vec2(0.,.30)).r),e=vec2(land_(q-vec2(.30,0.)).r,land_(q-vec2(0.,.30)).r);slope_=(a-e)/.60;face_=smoothstep(1.15,1.45,length(slope_));}
  else slope_=(vec2(land_(q+vec2(1.3,0.)).r,land_(q+vec2(0.,1.3)).r)-ground_)/1.3;
  float route=chart4.r*16.,wood=chart4.g,tilt=1.-inversesqrt(1.+dot(slope_,slope_));
  float n1=noise(q*.93)*.5+noise(q*3.1)*.3+noise(q*9.7)*.2,big=noise(q*.021+7.)*.5+noise(q*.083)*.3+noise(q*.31)*.2,mid=noise(q*.37+23.)*.55+noise(q*1.3+5.)*.45,slow=noise(q*.036+61.)*.6+noise(q*.13+17.)*.4;
  // Around a fence it is mown short, in lanes that lean to and fro.
  vec4 kept=apron(q,n1,mid);float mown=kept.x;wood*=1.-mown;vec4 laid_=laidAt(textureLod(laidMap,(q-box_.xy)/box_.zw,0.),q,route);laid_.x*=1.-.35*mown;float churn_=churnAt(q,laid_.y*(1.-mown),wood),off_way=${g.own?'route':'mix(route,abs(laneU_)*1.22,step(abs(laneU_),2.9)*step(route,5.))'};
  // No mower drives along the side of a bank: long grass hangs there, and none grows on a wall of logs.
  steep_=hand_*smoothstep(.06,.19,tilt+.13*(noise(q*.83+3.)-.5)+.07*(n1-.5));mown*=1.-steep_;kept.w*=1.-steep_;mown_=mown;nap_=vec2(0.);
  if(mown>.01){int k=int(texelFetch(apronMap,ivec2(floor((q-box_.xy)/4.)),0).r*255.+.5);nap_=texelFetch(apronList,ivec2(2*k,0),0).zw*kept.y*mown;}
  // Everywhere the plants draw together in small bunches. Each bunch has its own height and
  // its own right to stand: some hold out in the track, elsewhere the wear bites into the turf.
  warp_=bent(q);bunch=bunchIn(q/.29+warp_,0);share_=coarseShare(slow,mown)*smoothstep(2.6,6.,route+2.*(n1-.5));vec2 crown=crownAt(q,warp_,share_);coarse_=crown.y;
  float over=off_way-(1.35+.55*noise(q*.21)+.5*(n1-.5))-.08;over+=(bunch.z*bunch.z-.36)*1.9*smoothstep(1.9,.2,abs(over))*smoothstep(-1.15,-.45,over);over+=1.7*heldAt(q);
  // Nobody mows away from the rides. Under a crown the grass is thin and low.
  float under=smoothstep(.22,.70,wood);
  rough_=smoothstep(5.4,9.5,route+4.*(slow-.5)+1.4*(n1-.5))*smoothstep(${(.80-.62*g.share).toFixed(3)},${(.94-.62*g.share).toFixed(3)},slow+.22*(mid-.5))*(1.-.9*under);
  // At the edge of a wood nobody mows and nothing grazes: long grass runs out of it in tongues.
  rough_=max(rough_,steep_*smoothstep(.22,.66,noise(q*.71+37.)*.6+noise(q*2.3)*.4)*(.55+.55*mid));rough_=max(rough_,(1.-mown)*smoothstep(.05,.20,wood)*smoothstep(.74,.42,wood)*smoothstep(4.4,8.,route+3.*(mid-.5))*smoothstep(.40,.58,mid+.6*(slow-.5)));
  // The lane is mown, a wide machine to each side of the line. Only beyond it the grass grows as it likes.
  float torn_=tornAt(q,off_way,mid,1.,${keepsAt(b.bare,r.c.land)},churn_);wilder_=smoothstep(3.4,7.6,route+2.2*(mid-.5))*(1.-mown);tall_=mix(${g.line.toFixed(4)},${g.side.toFixed(4)},wilder_);tall_=mix(tall_,${g.rough.toFixed(4)},rough_)*(.84+.32*mid)*mix(1.,.62,under);
  // Sappy and long where the ground is damp.
  float bank_=ground_-hl.g;tall_*=1.+.8*smoothstep(1.5,.35,bank_);
  worn_=smoothstep(-.50,.20,torn_);there_=smoothstep(.52,-.34,torn_)*mix(1.,.34,under)*(wood>.03?(1.-.74*littered(q,wood,n1))*(1.-.95*smoothstep(.25,.8,rootAt(q).x)):1.)*smoothstep(.0,${shoreline},bank_)*mix(smoothstep(.34,.24,tilt),1.-face_,hand_);tall_*=mix(1.,.55,worn_);
  // Bunches of unequal height, and a few places where cattle, feet or drought have thinned them.
  float bare=smoothstep(.70,.84,noise(q*.47+81.)*.6+noise(q*1.9+3.)*.4)*(1.-rough_)*.40,tuft=mix(mix(.84,1.24,bunch.y),mix(.55,1.70,bunch.y*bunch.y)*(1.18-.55*smoothstep(.10,.62,bunch.w)),wilder_*.75);bare*=mix(.35,1.,wilder_);
  tall_*=mix(tuft,1.,rough_);
  tall_=mix(tall_,(${mown.low}+${mown.more}*mid)*clamp(tuft,${mown.bunch[0]},${mown.bunch[1]}),mown)*mix(1.,.55,bare);rough_*=1.-mown;worn_*=1.-mown;there_=mix(there_,(1.-smoothstep(.30,.85,abs(kept.z)))*(1.-.8*kept.w)${r.c.land==='jungle'?'*min(1.,there_*1.25)':''},mown)*(1.-.60*bare);worn_=max(worn_,.75*bare);
  // A tussock of coarse grass stands out of the rest, on the mown ground only just.
  float ribbon_=laid_.x;${g.own?'':`there_*=1.-.94*cutAt(q,min(1.,ribbon_*(${r.c.land==='jungle'?'.30':'.15'}+.40*churn_)*(.45+.75*smoothstep(.28,.66,noise(q*.43+61.)))),laid_.zw).x;`}
  coarse_*=(1.-rough_)*there_;tall_=mix(tall_,max(tall_*1.5,mix(.135,min(tall_*1.1,.10),mown)),coarse_);
  // Where forty horses went the grass lies flat, and the way they went (treads.ts).
  trod_=max(.92*laid_.x,.22*smoothstep(3.2,1.2,route+.9*(mid-.5))*(1.-.45*mown));tall_*=1.-.30*trod_;line_=laid_.zw;
  ${tilled?'// The hoe keeps a field of lavender clean.\n  there_*=1.-smoothstep(.40,.60,textureLod(tilled,(q-box_.xy)/box_.zw,0.).r);':''}
  ${above===undefined?'':`// Marram holds the crests and the lee of the dunes, from where the highest tide has never been. Bare sand lies between.
  float dry_=max(smoothstep(${above.toFixed(2)},${(above+1.4).toFixed(2)},ground_),smoothstep(15.,38.,${(riverOf(r.c)!.l.strand??1e4).toFixed(1)}+q.y+9.*(big-.5)));
  float crest_=ground_-.25*(land_(q+vec2(8.,0.)).r+land_(q-vec2(8.,0.)).r+land_(q+vec2(0.,8.)).r+land_(q-vec2(0.,8.)).r);
  there_*=dry_*marramAt(q,crest_,-dot(slope_,normalize(breath.xy))*inversesqrt(1.+dot(slope_,slope_)));rough_=max(rough_,.8);there_*=1.-mown;`}
  ${g.own?`tone_=mix(${v3(b.blade.base)}*vec3(1.72,1.76,2.15),${v3(b.blade.ripe)},smoothstep(.40,.75,mid)*.42);`:`
  // The same green as the ground below it (tussock.ts). A bunch is lighter or deeper than its neighbour and hardly of another hue.
  ${r.c.land==='lavender'?'dip_=clamp(-2.2*(ground_-.25*(land_(q+vec2(17.,0.)).r+land_(q-vec2(17.,0.)).r+land_(q+vec2(0.,17.)).r+land_(q-vec2(0.,17.)).r)),-1.,1.);':''}vec3 green_=meadowAt(q,rich_,pale_,tilt);tone_=bruised(green_,ribbon_)*(1.+ribbon_*.15*dot(normalize(q-cameraPosition.xz),laid_.zw))*(1.+bandAt(q,route,0.)*(1.-mown));
  vec3 cut=bruised(green_,.9*ribbon_)*vec3(1.61,1.67,1.62)*(1.+.115*kept.y);tone_=mix(tone_,mix(cut,tone_*1.35,.30),mown*.88);
  tone_*=mix(vec3(1.),mix(vec3(1.12,1.07,.98),mix(vec3(.82,.91,.85),vec3(.90,.97,.91),mown),smoothstep(.25,.95,bunch.y)),.70*(1.-rough_))*(1.+.22*mown)*mix(vec3(1.),vec3(1.12,1.07,.94),rough_);tone_=turfTone(q,tone_,coarse_)${r.c.land==='alps'?'*1.12':''};`}
 }`}
const vertex=(ring:Ring,g:Growth)=>`
 vec4 root=texelFetch(roots,ivec2(gl_InstanceID%${wide_},gl_InstanceID/${wide_}),0);vec2 at=root.xy;float seed=root.w;
 float away=distance(cameraPosition.xz,at);
 // The fixed order of the tufts decides which one goes first. The rest stay evenly spread.
 float keep=min(1.,pow(uRing0.x/max(away,.1),1.35))*(1.-smoothstep(uRing0.y*.70,uRing0.y,away));
 if(uRing2.x>.5&&away>11.)keep*=1.-smoothstep(11.,22.,away)*smoothstep(4.8,3.,textureLod(chart_,(at-box_.xy)/box_.zw,0.).r*16.);
 float born=smoothstep(0.,.18,keep*1.18-root.z);
 vec3 objectNormal=vec3(0.,1.,0.),made=vec3(at.x,-90.,at.y);float lit_=1.;
 if(born>.02){
  vec4 a=four(vec2(seed*97.31,seed*41.77));grow(at);float g_=ground_;
  if(${ring.kind==='thing'?'true':'a.y<there_'}){
   // In the rough the tufts draw together into tussocks, with dark lanes between them.
   float tuss=0.;vec2 from=vec2(0.);
   // Every lane of tussocks is pushed along by a length of its own, every tussock stands anywhere in its cell, and they keep company.
   {vec2 z=at/.62;float lane_=windHash(ivec2(int(floor(z.y)),77));z.x+=lane_*7.;ivec2 c=ivec2(floor(z));vec4 h=vec4(windHash(c),windHash(c+ivec2(911,37)),windHash(c+ivec2(71,503)),windHash(c+ivec2(337,1201)));vec2 mid_=(vec2(c)+.5+vec2(.8,1.)*(h.xy-.5)-vec2(lane_*7.,0.))*.62;
    tuss=rough_*step(h.z,${g.clump.toFixed(2)}*(.35+1.3*smoothstep(.34,.66,noise(mid_*.37+13.))))*step(a.z,.84);from=at-mid_;float l=length(from);g_+=dot(slope_,(mid_-at)*.62*tuss);at=mix(at,mid_+from*.38,tuss);
        tall_*=mix(mix(1.,.58,rough_*${g.clump.toFixed(2)}),mix(.62,1.32,h.w)*(1.-.30*smoothstep(.08,.40,l)),tuss);from/=.34;}
   ${ring.kind==='thing'?thingVertex(g.finds!):`float b=position.z,t=position.y,side=position.x;vec4 h=four(vec2(b*3.171+seed*61.33,seed*23.91-b*1.37)),e=four(vec2(b*1.73-seed*17.9,seed*51.7+b*.71));
   float phi=2.399963*b+a.w*6.2832,ringed=sqrt((b+.5)/uRing0.z);vec2 o=vec2(cos(phi),sin(phi));
   ${ring.kind==='leaf'?`
   // A leaf lies where the blades have caught it, tilted and curled. Clover stands level below the tips.
   // The wind has carried the leaves out from under the crowns and swept them into banks across its way.
   // They stop in long grass, along the edge of the ride and in the lee of a bunch. The open ground is almost clean.
   float green=step(a.x,${(g.herbs/(g.herbs+g.fall*7+.001)).toFixed(3)}),drop;
   if(green>.5)drop=smoothstep(.50,.62,noise(at*.45+33.))*(1.-rough_)*(1.-worn_);else{
    float shed=0.;${drifts.map(([far,share])=>`shed=max(shed,${share.toFixed(2)}*textureLod(chart_,(at-breath.xy*${far.toFixed(1)}-box_.xy)/box_.zw,0.).g);`).join('')}float d_=dot(at,breath.xy),c_=dot(at,vec2(-breath.y,breath.x));
    float bank=noise(vec2(d_*.85+1.6*noise(at*.21),c_*.24))*.62+noise(at*1.9+7.)*.38;
    drop=smoothstep(${litter[0]},${litter[1]},shed)*mix(.10,1.,smoothstep(.40,.64,bank+.22*(shed-.5)))+${g.petals?'.030':'.052*smoothstep(.25,.75,noise(at*.11+51.))+.012'};drop*=mix(1.,.16,mown_)*mix(.55,1.,smoothstep(.0,.5,worn_*(1.-worn_)*4.+rough_));drop*=${g.fall.toFixed(2)};}
   vec2 off=o*ringed*mix(.24,.085,green);float size=mix(${g.petals?'mix(.040,.078,h.x)':'mix(.026,.047,h.x*h.x)'},mix(.012,.021,h.x),green)*born*step(h.w,drop*1.1);
   vec3 up_=normalize(vec3((h.yz-.5)*mix(2.3,.7,green),1.).xzy),x_=normalize(vec3(cos(h.w*40.),0.,sin(h.w*40.)));x_=normalize(x_-up_*dot(x_,up_));vec3 y_=cross(up_,x_);
   float lift=mix(min(tall_,.16)*(.10+.75*e.x*e.x),min(tall_*.95,.075)*(.6+.4*e.x),green),curl=mix(.35,1.15,e.y*e.y);
   made=vec3(at.x+off.x,g_+dot(slope_,off)+lift+.005,at.y+off.y)+x_*side*size*(1.-.22*curl*side*side)+y_*t*size*1.05+up_*size*mix(curl*(.55*side*side+.45*(e.z-.35)*t*t+.30*(e.x-.5)*side*t),.10*side*side,green);objectNormal=normalize(up_-x_*side*curl*mix(.85,.2,green)-y_*t*curl*.5*(e.z-.35));
   // Oak lies under oak, beech under beech, maple under maple, and always a few guests among them.
   float grove=noise(at*.045+90.)*.8+.2*noise(at*.6)+.34*(e.w-.5),leaf=grove<.44?floor(e.z*6.):grove<.60?6.+floor(e.z*4.):10.+floor(e.z*5.9);if(leaf>14.5)leaf=mix(leaf,11.,step(.35,h.y));
   page_=green>.5?vec2(.875,.875)+(vec2(side,-t)*.5+.5)*.125:vec2(.5)+(vec2(mod(leaf,4.),floor(leaf*.25))+(vec2(side*(h.y>.5?1.:-1.),-t)*.47+.5))*.125;
   leaf_=vec4(side,.75,green,mix(.45,1.,lift/max(tall_,.02)));tone=green>.5?mix(vec3(.92,.98,.52),tone_*vec3(5.5,5.,5.),.35)*(.70+.5*h.y):vec3(.92,.86,.78)*mix(.40,.86,fract(h.y*7.3));along=y_;${g.petals?`
   if(green<.5){page_=vec2(side,t);leaf_.y=h.y;tone=mix(vec3(.80,.60,.66),vec3(.90,.80,.82),fract(h.y*5.1))*(.82+.22*fract(h.y*17.7));}`:''}`:`
   vec2 from_=(at/.86+warp_*.5);from_=fract(from_)-.5;vec2 off=o*ringed*mix(uRing0.w,.05,tuss);${ring.kind==='stalk'?`born*=step(a.x,(rough_*1.15+.10*smoothstep(.09,.15,tall_))*${g.stalks.toFixed(2)})*step(h.w,.85);`:''}
   float dead=${ring.kind==='stalk'?'1.':`step(h.w,${g.dead.toFixed(3)}*(.55+.9*a.w)*(1.+.5*tuss)*mix(.45,1.,wilder_)+.12*worn_)`},rosette=${ring.kind==='stalk'?'0.':`(1.-rough_)*step(a.x,${(g.herbs*.085).toFixed(3)})`};
   float len=tall_*born*${ring.kind==='stalk'?'mix(1.35,2.05,h.x)':`mix(.50,${mown.long.toFixed(2)},h.x*h.x*.4+h.x*.6)*mix(1.,.86,dead)`};len=mix(len,mix(.05,.10,h.x)*born,rosette);
   if(uRing1.z>.5){
    // Without smoothed edges a blade of two or three pixels is only a speck. The painted turf does better there.
    len*=smoothstep(3.,8.,len/max(pix*away,1e-4));
   }
   // How far the blade leans, as an angle to each side.
   vec2 B=o*mix(.16,.22+.40*ringed,tuss)+from*tuss*${ring.kind==='stalk'?'.30':'.85'}+(h.yz-.5)*${ring.kind==='stalk'?'.34':'mix(1.05,.42,tuss)'};B*=(.72+1.2*min(len,.5))*(1.+.45*dead*${ring.kind==='stalk'?'0.':'1.'});B=mix(B+nap_*.36,o*1.12,rosette);${ring.kind==='stalk'?'':'B=mix(B,line_*(1.25+.5*(h.w-.5))+(h.yz-.5)*.7,.72*trod_*(1.-rosette))+normalize(from_+1e-4)*coarse_*.55;'}
   vec2 at_=at+off;float g2=gustAt(at_,clock),beat=clock*(2.5+1.9*h.x)+h.y*6.283-dot(at_,breath.xy)*1.25;
   B+=(breath.xy*g2*(1.+.34*sin(beat))+vec2(-breath.y,breath.x)*g2*.20*sin(beat*1.31+1.))*(.10+1.9*min(len,.55));
   // A gust shows its way over the land: bowed blades turn their bright side up.
   float gleam=mix(.90,1.20,smoothstep(.15,1.35,g2/max(breath.z,.05)))*(1.+.05*sin(beat));
   float press=0.;if(distance(at_,horse.xy)<8.){B+=bow(at_)*1.1*min(1.,len*4.5);
    if(uRing2.y>.5){for(int i=0;i<${prints};i++){vec4 s_=steps[i];if(s_.z<.02)continue;vec2 d=at_-s_.xy;float l=length(d),w=smoothstep(.07+.35*min(len,.4),.045,l)*s_.z;if(w>press){press=w;B=mix(B,d/max(l,.02)*.7+vec2(sin(s_.w),-cos(s_.w))*1.1,w);}}}}
   // An arc of a circle: steep at the root, hanging over at the tip.
   float A=min(length(B),1.5);vec2 dir=B/max(A,.001);dir=length(B)>.001?B/length(B):o;float a0=A*.42,a1=max(.03,A*1.12),an=a0+a1*t;
   vec3 stem=vec3(at_.x,g_+dot(slope_,off)-.006,at_.y)+vec3(dir.x*(cos(a0)-cos(an)),sin(an)-sin(a0),dir.y*(cos(a0)-cos(an)))*len/a1*(1.-.25*press),T_=vec3(dir.x*sin(an),cos(an),dir.y*sin(an));
   float twist=(e.x-.5)*1.7+(e.y-.5)*1.3*t;vec2 w2=vec2(-dir.y,dir.x)*cos(twist)+dir*sin(twist);vec3 W=normalize(vec3(w2.x,0.,w2.y)-T_*dot(vec3(w2.x,0.,w2.y),T_));
   vec3 eye=normalize(cameraPosition-stem),N_=normalize(cross(T_,W));
   // A blade seen on its edge would vanish. Turn it a little towards the lens.
   vec3 broad=normalize(cross(eye,T_)+1e-4);broad*=dot(broad,W)<0.?-1.:1.;W=normalize(mix(W,broad,.62*(1.-abs(dot(N_,eye)))));N_=normalize(cross(T_,W));
   float far_=distance(cameraPosition,stem),one=pix*far_;
   ${ring.kind==='stalk'?`float head=smoothstep(.76,.79,t),w=mix(.0013,mix(.0045,.0095,e.z)*(1.-.55*e.w),head*(1.-smoothstep(.93,1.,t)));w=max(w,.5*one*uRing1.y*mix(1.,1.5,head));`
   :`float w=uRing1.x*mix(.62,1.38,e.z)*mix(.72,1.25,smoothstep(.05,.30,tall_))*mix(1.,.72,dead)*mix(1.,1.55,smoothstep(.75,.15,keep))*(1.+.35*mown_);w=mix(w,.0105*(.7+.6*e.z),rosette);w=max(w,.5*one*uRing1.y)*mix(mix(.70,1.,smoothstep(0.,.36,t)),1.,step(.9,t));`}
   made=stem+W*side*w;objectNormal=normalize(N_*(dot(N_,eye)<0.?-1.:1.)+W*side*.62);along=T_;
   float up_=(made.y-g_)/max(tall_,.02);
   // Fresh blades differ in green. Old ones bleach from the tip down.
   vec3 leafy=tone_*${v3(g.hue)}*mix(vec3(.84,.95,.86),vec3(1.18,1.06,.95),e.y)*(.72+.58*e.w)*mix(vec3(1.),vec3(.66,.92,.80),rosette);float bleach=max(dead,smoothstep(.62,1.,t)*step(e.w,.14+.8*${g.dead.toFixed(2)}));
   tone=mix(leafy,${ring.kind==='stalk'?`mix(${v3(g.straw)},${v3(g.head)},head)`:v3(g.straw)}*(.62+.62*e.y),bleach*${ring.kind==='stalk'?'1.':'.82*(1.-.75*smoothstep(8.,28.,away))'})*mix(1.,gleam,smoothstep(.05,.20,tall_));
   leaf_=vec4(side,t,1.-.7*dead,mix(1.,clamp(up_,0.,1.),smoothstep(.02,.06,tall_)*.85+.15));
   if(uRing2.z>.5){
    // Its neighbours stand in its light.
    lit_=sunOn(at_,warp_,share_,max(0.,made.y-g_),vec2(tall_*.92+.012,tall_*1.25),toSun.xy,toSun.z);
   }else if(uRing2.w>.5){
    // What the neighbours take, as it is on the average: dark feet and tips in the sun. Without it every blade is a light speck.
    lit_=mix(.30,1.,smoothstep(.10,.95,t));
   }`}`}
   lean_=slope_;air_=vec3(mix(mix(.74,${g.own?'.52':'.24'},wilder_),1.,lit_)*mix(1.,.12+.88*chart4.b,smoothstep(uShade.x,uShade.y,distance(at,horse.xy))),mix(1.,.56,chart4.g),smoothstep(6.,24.,away));
  }
 }
`
const light=(sheen:number,glow:readonly number[]=[1.36,1.33,.66])=>`
 varying vec4 leaf_;varying vec3 tone,along,air_;varying vec2 lean_;varying vec2 page_;vec3 own_;
 void RE_Blade(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  vec3 L=directLight.direction,key=directLight.color*air_.x;vec3 ink=BRDF_Lambert(material.diffuseColor);
  // A low sun reaches the tips and leaves the feet in each other's shade.
  float reach=mix(smoothstep(-.05,.72,leaf_.w),1.,air_.z*.55),front=max(0.,dot(geometryNormal,L));
  reflectedLight.directDiffuse+=key*ink*front*mix(mix(.46,1.18,reach),${sheen.toFixed(3)},air_.z);
  // Seen against the sun a blade is a small green window, a dead one only a rim.
  float against=max(0.,-dot(geometryViewDir,L));
  reflectedLight.directDiffuse+=key*ink*${v3(glow)}*reach*leaf_.z*(.42*max(0.,-dot(own_,L))+1.25*pow(against,5.))*(1.-.55*air_.z);
  // The skin of a blade shines along its length.
  vec3 H=normalize(L+geometryViewDir);float th=dot(normalize(along),H),f=pow(1.-max(0.,dot(geometryViewDir,H)),5.);
  reflectedLight.directDiffuse+=key*pow(max(0.,1.-th*th),48.)*(.010+.16*f)*reach*(.4+.6*leaf_.z);
 }
 #undef RE_Direct
 #define RE_Direct RE_Blade
`
export function standing(sc:T.Object3D,r:Relief,records:Impression[],low:boolean,sun:T.Vector3,tilled?:T.Texture):Lawn|undefined{
 if(typeof document==='undefined')return
 const g=growths[r.c.land!]??autumn,{b}=r,steps=Array.from({length:prints},()=>new T.Vector4()),horse={value:new T.Vector4()},clock={value:0},meshes:T.Mesh[]=[]
 const flat=Math.max(.05,Math.hypot(sun.x,sun.z)),way=new T.Vector3(sun.x/flat,sun.z/flat,Math.max(.12,sun.y/flat))
 const far=low?46:92,uShade={value:new T.Vector2(far*.72,far)}
 const built=builtMaps(r,low),shared={chart_:{value:r.map!},relief_:{value:r.ground},box_:{value:r.box},cells_:{value:new T.Vector2(r.nx,r.nz)},laidMap:{value:laidMap(r)},rich_:{value:living(b.rich,r.c.land)},pale_:{value:living(b.pale,r.c.land)},toSun:{value:way},breath,wake,horse,clock,uShade,...built.uniforms,steps:{value:steps},...(tilled?{tilled:{value:tilled}}:{})}
 const sheets=wildSheets(),lawn=aprons(r.c,r.box),under=floorOf(r)
 rings(low,g).forEach((ring,k)=>{
  if(ring.kind==='leaf'&&!sheets)return
  const cells=pattern(ring,5101+k),most=room(ring),data=new Float32Array(4*most),roots=new T.DataTexture(data,wide_,most/wide_,T.RGBAFormat,T.FloatType)
  roots.minFilter=roots.magFilter=T.NearestFilter;roots.generateMipmaps=false;roots.needsUpdate=true
  const e=engine();let quick=e&&grassRoots(e,cells,endsOf(ring,cells),r,step,most)
  const geo=shape(ring);geo.instanceCount=0
  const pix={value:.001},leaf=leaf_(ring),mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  const first=k===0
  const uRing0={value:new T.Vector4(ring.full,ring.reach,ring.blades,.62/Math.sqrt(ring.tufts))}
  const uRing1={value:new T.Vector4(g.wide*.5*ring.wide,ring.least,low?1:0,first?1:0)}
  const uRing2={value:new T.Vector4(ring.kind==='blade'&&ring.full>=7&&!g.own?1:0,first||ring.kind==='stalk'?1:0,first&&!low?1:0,first&&ring.kind==='blade'?1:0)}
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,shared,lawn.uniforms,under.uniforms,{roots:{value:roots},pix,uRing0,uRing1,uRing2},leaf?{clover:{value:sheets![0]},fallen:{value:sheets![1]}}:{})
   s.vertexShader=`uniform sampler2D chart_,relief_;uniform highp sampler2D built_;uniform vec4 box_,horse,builtBox,uRing0,uRing1,uRing2;uniform vec2 cells_,uShade;uniform vec3 rich_,pale_;uniform vec3 toSun;uniform float pix,clock;${ring.kind==='thing'?'attribute float part;':''}uniform vec4 steps[${prints}];uniform highp sampler2D roots;
    varying vec4 leaf_;varying vec3 tone,along,air_;varying vec2 lean_;varying vec2 page_;
    ${noiseShader}${heldShader}uniform sampler2D laidMap;${laidShader}${churnShader(grazed[r.c.land!]?r.c.land:undefined)}${windShader}${wakeShader}${tilled?'uniform sampler2D tilled;':''}${place(r,g,lawn.shader,!!tilled)}
   `+s.vertexShader.replace('#include <beginnormal_vertex>',vertex(ring,g)).replace('#include <begin_vertex>','vec3 transformed=made;along=(viewMatrix*vec4(along,0.)).xyz;')
   s.fragmentShader=(leaf?'uniform sampler2D clover,fallen;\n':'')+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+light(swardLight(sun),r.c.land==='jungle'?[.80,.94,.40]:undefined))
    .replace('#include <map_fragment>',leaf&&g.petals?`
     if(leaf_.z>.5){vec4 c=texture2D(clover,page_);if(c.a<.45)discard;diffuseColor.rgb=c.rgb*tone;}else{
      // Five or six petals, each with its notch and a rosy foot.
      float hit=0.;for(int i=0;i<6;i++){vec4 r=fract(sin(vec4(1.,2.,3.,4.)*(leaf_.y*91.7+float(i)*7.31))*43758.5453);if(i>3&&r.w>.5)continue;vec2 d=page_-(r.xy*1.44-.72);float a=r.z*6.2832;d=vec2(d.x*cos(a)+d.y*sin(a),d.y*cos(a)-d.x*sin(a))/.25;
       float e=length(d*vec2(1.,1.35+.35*d.x))+.55*max(0.,d.x-.70)*(1.-smoothstep(.0,.22,abs(d.y)));if(e<1.){hit=1.;diffuseColor.rgb=tone*mix(vec3(1.02,.80,.86),vec3(1.),smoothstep(-.9,.1,d.x))*(.80+.28*r.w)*(1.-.18*smoothstep(.7,1.,e));}}
      if(hit<.5)discard;}`:leaf?`
     vec2 px_=dFdx(page_),py_=dFdy(page_);vec4 c=leaf_.z>.5?textureGrad(clover,page_,px_,py_):textureGrad(fallen,page_,px_,py_);if(c.a<.45)discard;if(leaf_.z>.5)c.rgb=mix(dot(c.rgb,vec3(.3,.6,.1))*vec3(.98,1.10,.46),c.rgb,.25);else c.rgb=max(vec3(.004),mix(vec3(dot(c.rgb,vec3(.3,.6,.1))),c.rgb,1.35));diffuseColor.rgb=c.rgb*tone;`:ring.kind==='thing'?thingPaint:ring.kind==='stalk'?`
     // Spikelets along the head: the outline is combed, never smooth.
     if(leaf_.y>.77){float k=fract(leaf_.y*46.+abs(leaf_.x)*.9);if(abs(leaf_.x)>.38+.62*k)discard;}
     diffuseColor.rgb=tone*(leaf_.y>.77?.72+.5*fract(leaf_.y*46.+abs(leaf_.x)*.9):1.);`:`
     diffuseColor.rgb=tone*mix(mix(.62,.94,air_.z),mix(1.30,1.06,air_.z),smoothstep(0.,.85,leaf_.y))*(1.-.20*smoothstep(.34,.0,abs(leaf_.x))*(1.-air_.z));`)
    .replace('#include <normal_fragment_begin>',`
     own_=normalize(vNormal);vec3 up_=normalize((viewMatrix*vec4(-lean_.x,1.,-lean_.y,0.)).xyz);
     // From afar the light falls on the field as a whole.
     vec3 normal=normalize(mix(own_,up_,mix(${leaf?'.25,.5':ring.kind==='thing'?'.06,.3':'.26,.80'},air_.z))),nonPerturbedNormal=normal;`)
    .replace('#include <aomap_fragment>',`// Under a roof of leaves the light of the sky has come through them: it is yellow-green there and no longer blue.
reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.42,1.,.46),clamp((1.-air_.y)/.44,0.,1.))*air_.y*${ring.kind==='thing'?'mix(.40,.95,leaf_.w)':'mix(mix(.62,1.46,leaf_.w),1.,air_.z)'};`)
  }
  // All 3 blade rings share one uber-program per landscape instead of compiling per-ring/per-tier variants.
  mat.customProgramCacheKey=()=>'standing-uber-'+r.c.land+'-'+ring.kind+(tilled?'-t':'')
  const m=new T.Mesh(geo,mat);m.name=ring.name;m.frustumCulled=false;m.renderOrder=-4+k;m.receiveShadow=true;m.castShadow=false;m.userData.noShadow=true
  const was=new T.Matrix4(),ahead=new Ahead(ring);let full=0
  m.onBeforeRender=(gl,_,lens)=>{
   const c=lens as T.PerspectiveCamera;if(!c.isPerspectiveCamera)return
   const target=gl.getRenderTarget(),tall=target?target.height:gl.domElement.height;pix.value=2/(c.projectionMatrix.elements[5]*Math.max(tall,1))
   if(full&&ahead.holds(c))return
   see.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);if(full&&was.equals(see))return
   was.copy(see);const n=ahead.write(c,cells,r,data,quick)
   geo.instanceCount=n;full=1;if(n)firstRows(gl,roots,Math.ceil(n/wide_),most/wide_)
  }
  mat.addEventListener('dispose',()=>{roots.dispose();quick?.free();quick=undefined})
  sc.add(m);meshes.push(m)
 })
 return {meshes,clear(){for(let i=0;i<prints;i++)steps[i].set(0,0,0,0)},update(s){
  built.at(s[1],-s[2]);horse.value.set(s[1],-s[2],s[33],s[3]);clock.value=s[0]/120
  let n=0
  for(let i=records.length-1;i>=0&&n<prints;i--){
   const m=records[i]
   if(m.tick>s[0]+1)continue
   if(Math.hypot(m.x-s[1],m.v-s[2])>11)break
   steps[n++].set(m.x,-m.v,Math.min(1,1.25*bendAt(m,s[0])),m.dir)
  }
  for(;n<prints;n++)steps[n].set(0,0,0,0)
 }}
}
