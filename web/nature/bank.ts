// The side of a sunken way. Rain, hooves and frost have cut it: beds of soil that stand out and beds that have crumbled
// away under them, gullies that the water has washed, a hollow under the turf where the roots hang free, stones that are
// about to fall and those that have, and over the edge, never in one line, the grass and the ferns that no longer have any
// ground. It is drawn in lengths of eight metres, each in three forms (batch.ts), all of a land in one call.
import * as T from 'three'
import {shadowOnly} from '../view/shadow-only'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {noise,relief,smooth,type Relief} from '../wild-relief'
import type {Course} from '../../content/courses'
import {noiseShader,wildSheets} from '../wild-ground'
import {layer} from '../wild-lands'
import {rand} from '../mesh'
import {limb,mix3} from './place-kit'
import {wayOf} from './progress'
import {Pieces} from './batch'
import {yardOf} from './masonry'
import {growStems,type Spot} from './stems'
import {clearOf,roomsOf,sidesOf,type Room} from './rooms'
import {shadeFirst} from '../cells'
import {plainShape,shapeFrom,type Shape} from '../engine/kept'
import {joinCorners} from '../view/corners'
import {bankOf} from './drafts'

const {abs,sin,cos,min,max,hypot,floor,exp,round}=Math
// Per land: the soil of a bank, what lies on top of it, in linear light. `skin` and `stony` are the scans of its clean beds
// and of those full of gravel. `shed` is what lies at its foot: a layer of the ground and its colour. `moss` how much of it
// stays green, `run` how deep the rain has cut, `beds` how far one bed stands out over the next, `stones` how many of a
// metre stick out of it. `grass` dyes the tufts at its edge, `fern` how many ferns lean out on ten metres and their dye.
type Soil={earth:C,deep:C,turf:C,layer:number,stony:number,grit:C,over:number,shed?:readonly [number,number,number,number],moss:number,run:number,beds:number,stones:number,dye:C,grass:C,fern?:readonly [many:number,dye:C],wet:number}
const soils:Record<string,Soil>={
 shore:{earth:[.50,.405,.265],deep:[.40,.32,.205],turf:[.36,.31,.19],layer:layer.sand,stony:layer.sand,grit:[.42,.34,.23],over:layer.sand,shed:[layer.sand,2.55,2.50,2.45],moss:0,run:.3,beds:.02,stones:0,dye:[1,1,1],grass:[2.0,1.75,2.2],wet:.1},
 lavender:{earth:[.44,.325,.185],deep:[.29,.200,.110],turf:[.165,.138,.070],layer:layer.cliff,stony:layer.gravel,grit:[.36,.28,.17],over:layer.dry,shed:[layer.trail,1.35,1.20,1.05],moss:.06,run:.5,beds:.16,stones:.5,dye:[1,1,1],grass:[2.7,1.75,1.7],wet:0},
 alps:{earth:[.115,.086,.060],deep:[.045,.035,.026],turf:[.060,.075,.028],layer:layer.trail,stony:layer.pebbles,grit:[.145,.130,.110],over:layer.moss,moss:.75,run:.8,beds:.12,stones:1.6,dye:[1,1,1],grass:[1.15,1.25,1.0],fern:[7,[1,1,1]],wet:.35},
 blossom:{earth:[.150,.105,.066],deep:[.060,.045,.030],turf:[.075,.085,.032],layer:layer.trail,stony:layer.gravel,grit:[.14,.12,.10],over:layer.moss,moss:.75,run:.8,beds:.12,stones:1,dye:[1,1,1],grass:[1.2,1.35,1.0],fern:[7,[1,1.1,1]],wet:.3},
 jungle:{earth:[.215,.064,.024],deep:[.085,.027,.013],turf:[.070,.058,.022],layer:layer.trail,stony:layer.gravel,grit:[.25,.105,.048],over:layer.litter,moss:.80,run:1.1,beds:.15,stones:.35,dye:[1.35,.85,.62],grass:[.95,1.35,.9],fern:[15,[.85,1.15,.7]],wet:.65},
 heather:{earth:[.082,.058,.039],deep:[.032,.024,.017],turf:[.070,.074,.028],layer:layer.trail,stony:layer.gravel,grit:[.098,.084,.066],over:layer.moss,moss:.75,run:.8,beds:.14,stones:1.8,dye:[.95,.95,.95],grass:[1.7,1.35,1.0],fern:[4,[1.5,1.05,.6]],wet:.5},
 bluegrass:{earth:[.135,.082,.044],deep:[.055,.035,.021],turf:[.050,.075,.022],layer:layer.trail,stony:layer.gravel,grit:[.175,.145,.105],over:layer.meadow,moss:.60,run:.8,beds:.15,stones:1.5,dye:[.95,.92,.85],grass:[.95,1.45,.9],fern:[9,[1,1.15,.9]],wet:.3},
 autumn:{earth:[.180,.124,.074],deep:[.070,.047,.028],turf:[.130,.085,.034],layer:layer.trail,stony:layer.gravel,grit:[.235,.190,.125],over:layer.leaves,moss:.70,run:.8,beds:.14,stones:1.0,dye:[1,.95,.85],grass:[1.35,1.25,.9],fern:[8,[2.6,1.05,.6]],wet:.35}
}
type Row=readonly (readonly [off:number,up:number,turf:number])[]
const cut:Row=[[4.72,-.10,0],[4.98,.05,0],[5.28,.15,0],[5.50,.32,0],[5.64,.50,0],[5.72,.68,0],[5.70,.83,0],[5.60,.92,.35],[5.56,.985,1],[5.72,1.035,1],[6.20,1.05,1],[7.0,1.02,1],[8.1,.985,1]]
// A dune has no edge: sand slides until it lies, and only the roots of the marram hold a lip at the top.
const dune:Row=[[4.74,-.10,0],[5.10,.05,0],[5.65,.16,0],[6.25,.32,0],[6.80,.50,0],[7.20,.67,0],[7.48,.82,0],[7.64,.93,.15],[7.74,1.00,.4],[8.00,1.05,.6],[8.50,1.06,.8],[9.30,1.03,1],[10.4,.985,1]]
const at=(p:Row,u:number,i:0|1|2)=>{const j=max(0,min(11,floor(u))),f=min(1,u-j),a=p[max(0,j-1)][i],b=p[j][i],c=p[j+1][i],d=p[min(12,j+2)][i];return i===2?b+(c-b)*f:b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}
export type Bank={point:(m:number,u:number,lift?:number)=>P,tall:(m:number)=>number,fall:(m:number)=>number}
const step_=.125,every=8
// All of one bank, written down before it is put up: the shaping takes a fifth of a second for each, and
// another core does it (drafts.ts). A stone keeps the dice that its place threw for it.
type Stone=[x:number,y:number,z:number,size:number,dice:number[],dye:C,flat:number]
export type BankDraft={faces:{at:P,forms:{shape:Shape,to:number}[]}[],shades:Shape[],stones:Stone[],lip:Spot[],ferns:Spot[],tufts:Spot[],roots?:Shape}
const throws=6
export function bank(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,clock:T.IUniform<number>,low:boolean,pieces:Pieces){
 const d=bankOf(r.c,low,no)??drafted(r,o,no,clear,low),yard=yardOf(r,low)
 for(const f of d.faces)pieces.put(pieces.shape(f.forms.map(({shape,to})=>({g:shapeFrom(shape),to}))),new T.Matrix4().setPosition(...f.at))
 for(const s of d.shades){const e=new T.InstancedMesh(shapeFrom(s),shade(),1);e.setMatrixAt(0,new T.Matrix4());e.name='Bank '+no+' · shade';e.castShadow=true;e.userData.castFar=true;e.computeBoundingSphere();e.onBeforeRender=()=>{e.count=0};shadowOnly(e);e.onBeforeShadow=()=>{e.count=1};shadeFirst(e);root.add(e)}
 for(const [x,y,z,size,dice,dye,flat] of d.stones){let i=0;yard.loose(x,y,z,size,()=>{if(i===throws)throw Error('A stone throws more often than it did');return dice[i++]},dye,flat)}
 if(d.roots){const g=shapeFrom(d.roots);g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Roots in the bank '+no;e.receiveShadow=true;e.castShadow=false;e.userData.far=low?40:80;root.add(e)}
 if(d.lip.length)growStems(root,'lip',d.lip,clock,low,'Turf over the bank')
 if(d.ferns.length)growStems(root,'fern',d.ferns,clock,low,'Ferns on the bank')
 if(d.tufts.length){const sandy=r.c.land==='shore';growStems(root,sandy?'marram':'sedge',d.tufts,clock,low,'Grass on the bank',sandy?1.3:1)}
}
// By the number of the room. A room without a bank has none.
export function banksThere({c,low}:{c:Course,low:boolean}){const r=relief(c)!,clear=clearOf(r),all:BankDraft[]=[];roomsOf(c).forEach((o,i)=>{if(o.bank)all[i]=drafted(r,o,i,clear,low)});return Array.from(all,d=>d??null) as BankDraft[]}
function drafted(r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,low:boolean):BankDraft{
 const faces:BankDraft['faces']=[],shades:Shape[]=[],stones:Stone[]=[],loose=(x:number,y:number,z:number,size:number,q:()=>number,dye:C,flat:number)=>{stones.push([x,y,z,size,Array.from({length:throws},q),dye,flat])}
 const land=r.c.land??'',sandy=land==='shore',prof=sandy?dune:cut,crown=sandy?10.2:8.3,way=wayOf(r),q=rand(9100+no*37),soil=soils[land]??soils.autumn,k=new Kit(),lip:Spot[]=[],ferns:Spot[]=[],tufts:Spot[]=[],least=o.kind!=='wood'?.4:land==='heather'?1.0:.66,p:[number,number,number]=[0,0,0],m0=o.from-7,m1=o.to+7
 for(const side of sidesOf(o)){
  if(!(o.bank![side<0?0:1]>.2))continue
  // The land under it, once for every half metre: it is asked for thousands of times.
  const dm=.5,n=Math.ceil((m1-m0)/dm)+1,own=Array.from({length:n+1},(_,i)=>{const m=m0+i*dm;way.point(m,side*crown,p);const top=r.height(p[0],p[1]),room=smooth(5.2,8.0,clear(p[0],p[1]));way.point(m,side*5.0,p);const foot=r.height(p[0],p[1]),H=(top-foot)*room*smooth(4.4,4.92,clear(p[0],p[1])),none=1-smooth(least,least+.3,H);return {foot,H,none,ground:prof.map(([off])=>{way.point(m,side*off,p);return r.height(p[0],p[1])})}})
  const col=(m:number)=>{const f=max(0,min(n-1.001,(m-m0)/dm)),i=floor(f),u=f-i,a=own[i],b=own[i+1],l=(x:number,y:number)=>x+(y-x)*u;return {foot:l(a.foot,b.foot),H:l(a.H,b.H),none:l(a.none,b.none),ground:(e:number)=>{let j=0;while(j<11&&prof[j+1][0]<e)j++;const w=max(0,min(1,(e-prof[j][0])/((prof[j+1][0]-prof[j][0])||1)));return l(a.ground[j]+(a.ground[j+1]-a.ground[j])*w,b.ground[j]+(b.ground[j+1]-b.ground[j])*w)}}}
  const s5=side*5+2,s9=side*9,fallAt=(m:number)=>sandy?0:smooth(.60,.74,noise(m*.062+no*3,side*11+4)),gully=(m:number)=>smooth(.80,.97,1-abs(2*noise(m*.37+no*5,side*7+1)-1))
  const hard=(b:number)=>{const h=Math.sin(b*127.1+no*31.7+side*9)*43758.5453;return h-floor(h)}
  // A place on it: metre along the ride, and 0 at the foot, 8 at the edge, 12 where it has become the land behind.
  let over=0 // how high the last point asked for lies above the ground that is really there
  const point=(m:number,u:number,lift=0,c=col(m)):P=>{
   const off=at(prof,u,0),up=at(prof,u,1),H=c.H,big=min(1,H/1.3),face=smooth(.8,2.4,u)*(1-smooth(7.2,8.3,u)),shift=.55*(noise(m*.13+no,s5)-.5)+.35*(noise(m*.41,s9)-.5),fall=fallAt(m),g=gully(m)*(1-fall),y=up*H
   let e=off+shift+fall*.75*1.5*min(1,max(0,up)),h=c.foot+y
   if(sandy){
    // Tongues of sand that have slid, and the bite of the wind under the roots.
    const slide=noise(m*.55+3*noise(m*.17,s9),s5);e+=face*(.34*(slide-.5)+.12*(noise(m*1.9,u*.8)-.5))+.24*exp(-(((u-7.4)/.7)**2))*noise(m*.6,side+3);h+=face*.10*(noise(m*.8,u*.7+side)-.5);if(u>7.2&&u<10)h+=.16*(noise(m*.7,side*3)-.5)+.07*(noise(m*2.6,u)-.5)
   }else{
    const bed=y*2.6+1.3*noise(m*.16+no,side*3)+.35*noise(m*.8,side+7),b=floor(bed),f=smooth(.36,.60,bed-b),out=hard(b)*(1-f)+hard(b+1)*f
    e+=big*face*(1-fall*.6)*((.5-out)*2*soil.beds+.17*(noise(m*1.3+3,u*.55+side*4)-.5)+.11*(noise(m*3.9,y*4.6+side)-.5)+.055*(noise(m*9.5,y*10.5)-.5))
    e+=soil.run*.30*g*big*smooth(9.2,6.5,u)*smooth(.6,2.2,u)
    // Under the turf it is hollow, and the turf itself hangs out as far as its roots will hold it.
    e+=big*(1-fall)*.24*exp(-(((u-7.1)/.75)**2))*(.25+1.3*noise(m*.72,side*6))
    const edge=exp(-(((u-8.4)/.85)**2));e-=edge*big*(.24*noise(m*1.15,side*2+5)+.13*(noise(m*4.7,side)-.35))*(1-g);h+=edge*(.09*(noise(m*2.3,side*8)-.5)-.05)-g*edge*.10*big
    // No line of it is even: sods, hollows where a hoof has broken the edge.
    const rag=smooth(7.5,8.1,u)*(1-smooth(9.6,10.6,u))*big;h+=rag*(.11*(noise(m*3.7+u*.4,side*13)-.5)+.07*(noise(m*6.7,u*1.7+side)-.5)-.16*smooth(.66,.84,noise(m*.93+no,side*17)));e-=rag*(.10*(noise(m*6.1+3,u*1.3)-.5)-.22*smooth(.66,.84,noise(m*.93+no,side*17)))
    // What has crumbled lies at the foot, in heaps where the water brought it.
    h+=(.05+.26*g*big+.12*noise(m*.7,side*5))*smooth(.9,2.1,u)*(1-smooth(2.4,4.0,u));if(u>9)h+=.05*(noise(m*2.1,u*2.2)-.5)
   }
   e=max(e,4.86+.05*u);way.point(m,side*e,p);const ground=c.ground(e),sunk=1-smooth(1.0,1.9,H),toe=.02+.14*(1-smooth(.5,1.5,u))
   if(u>9){const w=(u-9)/3,t=h+(min(h,ground+.10)-h)*.62*sunk*smooth(5.6,6.6,off);h=u>10.6?max(ground+(u>11.6?-.06:.05),min(t,ground+.25)):t;void w;h-=c.none*.5}else h=max(h,ground)-toe-c.none*.6
   over=h-ground;return [p[0],h+lift,-p[1]]}
  const tall=(m:number)=>{const c=col(m);return c.H*(1-c.none)}
  // Lengths of eight metres.
  const rows=[...Array.from({length:31},(_,i)=>i*.3),9.5,10,10.7,11.3,12],some=[0,3,6,9,12,14,16,18,20,22,24,25,26,27,28,30,31,32,33,35],few=[0,4,9,14,19,24,27,30,32,35],R=rows.length,N=round(every/step_)
  for(let a=m0;a<m1-.5;a+=every){
   const cols=N+1,grid:P[]=[],above:number[]=[],arc:number[]=[],high:number[]=[],wet:number[]=[],mid=point(min(m1,a+every/2),5)
   for(let i=-1;i<=cols;i++){const m=min(m1,a+i*step_),c=col(m),t=c.H*(1-c.none),g=gully(m)*(1-fallAt(m));let l=0;for(let j=0;j<R;j++){const e=point(m,rows[j],0,c);if(j){const b=grid.at(-1)!;l+=hypot(e[1]-b[1],(e[0]-b[0]),(e[2]-b[2]))}grid.push(e);above.push(over);arc.push(l);high.push(t);wet.push(max(g*smooth(8.6,6.5,rows[j]),.8*exp(-(((rows[j]-7.1)/.9)**2))*(.3+.9*noise(m*.72,side*6))))}}
   if(max(...high)<.05)continue
   const w=(i:number,j:number)=>(i+1)*R+j,// How far a place lies behind what is round it: the shade under a bed, the light on its edge.
   hollow=(i:number,j:number,n:number[])=>{const g=grid[w(i,j)];let d=0,k=0;for(const [a,b] of [[0,-2],[0,2],[-3,0],[3,0],[0,-4],[0,4],[-1,-1],[1,1]]){const I=max(-1,min(cols,i+a)),J=max(0,min(R-1,j+b)),e=grid[w(I,J)];d+=(e[0]-g[0])*n[0]+(e[1]-g[1])*n[1]+(e[2]-g[2])*n[2];k++}return d/k},
   mk=(is:number[],js:number[])=>{const pos:number[]=[],nor:number[]=[],lay:number[]=[],dim:number[]=[],idx:number[]=[],J=js.length
    is.forEach((i,I)=>js.forEach((j,J_)=>{const A=grid[w(i-1,j)],B=grid[w(i+1,j)],C_=grid[w(i,max(0,j-1))],D=grid[w(i,min(R-1,j+1))],G=grid[w(i,j)],x=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],y=[D[0]-C_[0],D[1]-C_[1],D[2]-C_[2]];let v=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=hypot(...v)||1;v=v.map(e=>e/l*side)
     pos.push(G[0]-mid[0],G[1]-mid[1],G[2]-mid[2]);nor.push(...v);const u=rows[j];lay.push(a+i*step_,arc[w(i,j)],max(at(prof,u,2),sandy?0:.55*fallAt(a+i*step_)*smooth(1.5,4,u)),min(1,at(prof,u,1)));dim.push(wet[w(i,j)],hollow(i,j,v),above[w(i,j)])
     if(I&&J_){const e=I*J+J_;if(side<0)idx.push(e,e-1,e-J,e-1,e-J-1,e-J);else idx.push(e,e-J,e-1,e-1,e-J,e-J-1)}}))
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('lay',new T.Float32BufferAttribute(lay,4));geo.setAttribute('dim',new T.Float32BufferAttribute(dim,3));geo.setIndex(idx);return geo}
   const st=(s:number)=>Array.from({length:N/s+1},(_,i)=>i*s),all=rows.map((_,j)=>j),forms=low?[{g:mk(st(8),some),to:34},{g:mk(st(16),few),to:150}]:[{g:mk(st(1),all),to:9},{g:mk(st(4),some),to:34},{g:mk(st(16),few),to:260}]
   faces.push({at:mid,forms:forms.map(({g,to})=>({shape:plainShape(g),to}))})
  }
  // Its shadow falls across the way: a plain sheet a hand behind the face.
  if(!low){const pos:number[]=[],idx:number[]=[],us=[0,3,6,8,10];let i=0;for(let m=m0;m<=m1;m+=1.25,i++){us.forEach((u,j)=>{const e=point(m,u,-.12);way.point(m,side*.16,p);const x=p[0],z=-p[1];way.point(m,0,p);pos.push(e[0]+x-p[0],e[1],e[2]+z+p[1]);if(i&&j){const c=i*5+j;idx.push(c,c-1,c-5,c-1,c-6,c-5)}})}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();shades.push(plainShape(g))}
  const face=(m:number,u:number)=>{const a=point(m,u),b=point(m,u+.4),c=point(m+.15,u),x=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],y=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...v)||1;return {a,n:v.map(e=>e/l*side) as P}}
  // Stones on their way out of it, and those that have come down.
  if(soil.stones)for(let m=m0+4;m<m1-4;m+=(low?3:1)/soil.stones*(.4+1.2*q())){const H=tall(m);if(H<.45)continue;const u=1.4+5.2*q()**1.3,{a,n}=face(m,u),s=(.10+.52*q()**3)*min(1.2,.5+H*.5),in_=.20+.24*q(),t=.62+.30*q(),e=mix3([1,1,1],[soil.earth[0]/.16,soil.earth[1]/.16,soil.earth[2]/.16],.30);if(clear(a[0],-a[2])<4.6+s*.8)continue
   // Flat side down, as they were laid by the ice, and most of each still in the earth.
   loose(a[0]-n[0]*s*in_,a[1]-n[1]*s*in_,a[2]-n[2]*s*in_,s,q,[soil.dye[0]*e[0]*t,soil.dye[1]*e[1]*t,soil.dye[2]*e[2]*t],.38+.55*q())
   if(!low)for(let j=0,many=floor(3*q());j<many;j++){const c=.04+.13*q()**3,b=point(m+1.4*(q()-.5),.15+1.7*q());if(clear(b[0],-b[2])<4.6+c)continue;loose(b[0],b[1]+c*.06,b[2],c,q,[soil.dye[0]*.72,soil.dye[1]*.70,soil.dye[2]*.66],.5+.4*q())}}
  // The edge: tufts that lean out over it, thick here and thin there, ferns, and behind them higher grass.
  for(let m=m0+3;m<m1-3;m+=(low?.8:sandy?.34:.24)*(.6+.8*q())){const H=tall(m);if(H<.38)continue;const thick=noise(m*.31+no,side*4+1),g=gully(m);if(q()>.60+.8*thick||g>.7)continue
   if(sandy){const u=7.9+2.6*q()*q(),a=point(m,u);tufts.push({x:a[0],y:a[1]-.03,z:a[2],s:.55+.75*thick*q()+.2*q(),tone:.9+.3*q()});continue}
   const u=8.0+.7*q(),a=point(m,u),b=point(m,u-1);way.point(m,0,p);const turn=Math.atan2(-p[1]-a[2],p[0]-a[0]),s=(.62+.75*thick)*(.75+.5*q())*min(1.15,.45+.5*H);void b;lip.push({x:a[0],y:a[1]-.50*s+.01,z:a[2],s,turn:turn+(q()-.5)*1.1,hue:soil.grass,tone:.75+.5*q()})
   // The turf itself is long here, nobody mows it: it covers the sods to their edge.
   for(let j=0,many=low?0:2;j<many;j++){const c=point(m+.24*(q()-.5),8.15+1.5*q());tufts.push({x:c[0],y:c[1]-.03,z:c[2],s:(.30+.50*q())*(.6+.6*thick),hue:soil.grass,tone:.6+.55*q()})}
   if(q()<.55){const c=point(m,9+1.9*q());tufts.push({x:c[0],y:c[1]-.02,z:c[2],s:.45+.6*thick*q()+.2*q(),hue:soil.grass,tone:.75+.5*q()})}}
  if(soil.fern)for(let m=m0+4;m<m1-4;m+=(low?22:10)/soil.fern[0]*(.35+1.3*q())){const H=tall(m);if(H<.42||noise(m*.21+5,side*3+no)<.36)continue;const on=q()<.62,u=on?8.1+.5*q():2.0+4.5*q(),{a,n}=face(m,u),s=(.55+.55*q())*min(1.15,.4+.6*H);way.point(m,0,p);ferns.push({x:a[0]+n[0]*.03,y:a[1]-.04-(on?.45*s:.30*s),z:a[2]+n[2]*.03,s,turn:Math.atan2(-p[1]-a[2],p[0]-a[0])+(q()-.5)*.9,hue:soil.fern![1],tone:.75+.5*q()})}
  // Roots: a few as thick as an arm that wander down the face, and hundreds of thin ones that hang from the turf.
  const bark:C=sandy?[.30,.24,.165]:land==='lavender'?[.24,.175,.115]:[.135,.098,.064],deep:C=sandy?[.20,.155,.105]:[.070,.050,.033]
  if(o.roots||land!=='alps'&&land!=='blossom')for(let m=m0+5;m<m1-5;m+=(low?3.4:o.roots?1.5:3.2)*(.3+1.5*q())){const H=tall(m);if(H<.6)continue
   const one=(m:number,u0:number,rad:number,len:number,run:number,depth:number)=>{const pts:P[]=[],n=low?4:14,w=q()*9;for(let i=0;i<=n;i++){const t=i/n,u=u0-len*t,mm=m+run*t**1.4+.20*sin(t*6+w)*(1-t*.3)+.07*sin(t*17+w*2),{a,n:nn}=face(mm,max(.5,u)),out=rad*.55+.012+.05*sin(t*Math.PI)*(.3+.9*noise(t*4+w,1))-(i===n?.05:0)-(i===0?.10:0);pts.push([a[0]+nn[0]*out,a[1]+nn[1]*out,a[2]+nn[2]*out])}
    limb(k,pts,rad,rad*.30,low?4:rad>.025?6:4,mix3(bark,deep,q()),.22,L.boards);if(depth>0&&!low)for(let j=0;j<2;j++){const t=.25+.5*q();one(m+run*t**1.4,u0-len*t,rad*.52,len*(1-t)*(.7+.5*q()),(q()-.5)*1.6,depth-1)}}
   one(m,7.7,(.011+.026*q()*q())*(o.roots&&!sandy?1.35:1),sandy?1.0+1.4*q():3+4*q(),(q()-.5)*(sandy?.6:1.9),sandy?1:2)}
  if(!low)for(let m=m0+4;m<m1-4;m+=.16*(.3+1.4*q())){const H=tall(m);if(H<.5||noise(m*.55,side*9+no)<(sandy?.38:.42)||fallAt(m)>.4)continue;const a=point(m,7.75),l=min(H*.55,(.12+.50*q()*q())*(sandy?1.5:1)),w=(q()-.5)*.10,z=(q()-.5)*.10;limb(k,[a,[a[0]+w*.4,a[1]-l*.45,a[2]+z*.4],[a[0]+w,a[1]-l,a[2]+z]],.0045+.004*q(),.0015,3,mix3(bark,deep,q()),0,L.plain)}
 }
 if(!k.p.length)return {faces,shades,stones,lip,ferns,tufts}
 const roots=k.geometry();joinCorners(roots);return {faces,shades,stones,lip,ferns,tufts,roots:plainShape(roots)}
}
let dark:T.Material|undefined
const shade=()=>dark??=new T.MeshLambertMaterial({side:T.DoubleSide,name:'Shade'})
// The scans of the ground laid along the face and up it by its true length, so nothing is stretched: clean beds and
// stony ones, mould under the turf, threads and gullies that are wet, moss where they never dry, and at the foot what
// the wood has shed.
const made=new Map<string,T.Material>()
export function earth(r:Relief){
 const land=r.c.land??'',old=made.get(land);if(old)return old
 const [pic,rel]=wildSheets()??[null,null],t=soils[land]??soils.autumn,f=(v:number)=>v.toFixed(3),v=(c:C)=>`vec3(${c.map(e=>e.toFixed(4)).join(',')})`,sandy=land==='shore',m=new T.MeshStandardMaterial({roughness:.97,name:'Earth of a bank',side:T.DoubleSide});made.set(land,m)
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sheet:{value:pic},slopes:{value:rel}})
  s.vertexShader='attribute vec4 lay;attribute vec3 dim;varying vec4 lay_;varying vec3 dim_;varying vec3 at3,up3;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   lay_=lay;dim_=dim;up3=normal;at3=position;
   #ifdef USE_BATCHING
   at3=(batchingMatrix*vec4(position,1.)).xyz;
   #endif`)
  s.fragmentShader=`varying vec4 lay_;varying vec3 dim_;varying vec3 at3,up3;uniform highp sampler2DArray sheet,slopes;${noiseShader}
   vec3 face_;float dark_,wet_,turf_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec2 q=lay_.xy;float d=length(vViewPosition),near_=smoothstep(12.,3.,d),mid=noise(q*vec2(.9,2.1))*.6+noise(q*vec2(3.1,4.7)+7.)*.4,fine=noise(q*17.)*.6+noise(q*41.)*.4,crumb=noise(q*73.);
   if(lay_.w<.05*noise(q*7.)+.03*noise(q*19.)-.04)discard;
   float turf=smoothstep(.40,.72,lay_.z+.55*(mid-.5)+.40*(fine-.5));turf_=turf;vec2 q2=mat2(.8,.6,-.6,.8)*q;
   vec4 a=texture(sheet,vec3(q/${sandy?'1.9':land==='lavender'?'3.4':'1.25'},${t.layer}.)),a2=texture(sheet,vec3(q2/.53+.3,${sandy||land!=='lavender'?t.layer:layer.trail}.)),g=texture(sheet,vec3(q2/${t.stony===layer.pebbles?'1.9':'1.35'}+.31,${t.stony}.)),c=texture(sheet,vec3(at3.xz/2.1,${t.over}.));
   vec3 na=texture(slopes,vec3(q/${sandy?'1.9':land==='lavender'?'3.4':'1.25'},${t.layer}.)).xyz,na2=texture(slopes,vec3(q2/.53+.3,${sandy||land!=='lavender'?t.layer:layer.trail}.)).xyz,ng=texture(slopes,vec3(q2/${t.stony===layer.pebbles?'1.9':'1.35'}+.31,${t.stony}.)).xyz;
   const vec3 W=vec3(.3,.6,.1);float la=dot(a.rgb,W)/${sandy?'.180':land==='lavender'?'.400':'.170'},la2=dot(a2.rgb,W)/${sandy?'.180':'.170'},lg=dot(g.rgb,W)/${sandy?'.180':t.stony===layer.pebbles?'.185':'.158'},lc=dot(c.rgb,W)/.12;
   // Beds: they dip and wander, and every other one is full of stones.
   float y_=q.y+.55*noise(vec2(q.x*.17,4.))+.13*noise(vec2(q.x*.9,9.)),bed=noise(vec2(q.x*.13,y_*3.3)),stony=${sandy?'0.':`smoothstep(.54,.70,noise(vec2(q.x*.21+31.,y_*2.3))+.16*(lg-1.)*.5)*.85`},mould=smoothstep(.60,.92,lay_.w+.24*(mid-.5))*${sandy?'.35':'1.'};
   float big=clamp(la,.3,2.)*mix(1.,clamp(la2,.35,1.8),.62);vec3 soil=mix(${v(t.earth)},${v(t.deep)},clamp(mould*.80+.55*smoothstep(.52,.76,bed)*(1.-mould),0.,1.));
   vec3 col=soil*(.22+.80*big)*(.76+.50*mid);col=mix(col,mix(${v(t.grit)},g.rgb*${v(t.grit.map(e=>e/.16) as unknown as C)},.55)*(.46+.50*lg)*(.70+.5*mid),stony*(1.-mould*.7));
   ${sandy?`// Fine beds of the wind, paler and darker by a grain's breadth, and ripples where it still blows.
   float grain=noise(vec2(q.x*.5,y_*34.))*.6+noise(vec2(q.x*1.1,y_*71.))*.4;col*=1.+.20*(grain-.5)*smoothstep(.35,.8,lay_.w)*smoothstep(34.,8.,d);float rip=sin((q.y*1.0+.22*q.x+.10*noise(q*1.9)+.05*noise(q*5.))*58.),calm=smoothstep(.62,.25,lay_.w)*smoothstep(16.,5.,d);col*=1.+.07*rip*calm;
   float tongue=noise(vec2(q.x*1.9+.5*noise(q*1.1),q.y*.32));col*=1.-.13*smoothstep(.52,.60,tongue)*smoothstep(.74,.62,tongue);`:`// Water has run down it in threads, and there are holes where stones fell out.
   float run=noise(vec2(q.x*5.3+.7*mid,q.y*.8))*.65+noise(vec2(q.x*13.,q.y*1.7))*.35;col*=1.-${f(.38*t.run)}*smoothstep(.55,.80,run)*(1.-mould);float hole=smoothstep(.72,.78,noise(q*3.3+40.)*.7+noise(q*8.1)*.3)*(1.-turf);col*=1.-.62*hole;
   col*=1.+near_*.34*(crumb-.5);`}
   wet_=${f(t.wet)}*clamp(dim_.x*1.2+.75*smoothstep(.56,.74,noise(q*vec2(.7,.35)+50.))+.4*smoothstep(.25,.05,lay_.w),0.,1.)*(1.-turf);col*=1.-.48*wet_;
   ${t.moss?`float tuft=noise(q*33.)*.6+noise(q*67.)*.4,moss=smoothstep(.50,.68,noise(q*vec2(1.3,1.9)+21.)*.58+fine*.22+.16*smoothstep(.6,.2,lay_.w)+.22*up3.y+.12*wet_)*(1.-turf);col=mix(col,mix(vec3(.026,.040,.008),vec3(.105,.135,.026),tuft*tuft*1.5),moss*${f(t.moss)});`:'float moss=0.;'}
   // Shade gathers in the hollows, the edges of the beds are dry and pale.
   float cav=clamp(dim_.y*11.,-1.,1.)*smoothstep(.02,.24,lay_.w);col*=1.-.62*smoothstep(.0,.9,cav)+.34*smoothstep(.0,.8,-cav);
   vec3 top=${v(t.turf)}*mix(vec3(1.),c.rgb/vec3(.12),.35)*(.30+.80*lc)*(.60+.75*mid)*mix(${sandy?'.85':'.30'},1.,smoothstep(.30,.97,up3.y));col=mix(col,top,turf);
   // Its foot lies under what the wood has shed, so nobody sees where the bank ends and the ground begins.
   float foot_=max(smoothstep(.36,.08,lay_.w+.42*(mid-.5)+.22*(fine-.5)),smoothstep(.30,.04,dim_.z+.34*(mid-.5)+.20*(fine-.5))*(1.-turf));vec4 shed=texture(sheet,vec3(q2/1.7,${t.shed?.[0]??layer.litter}.));col=mix(col,shed.rgb*vec3(${t.shed?t.shed.slice(1).join(','):land==='jungle'?'.62,.50,.36':land==='autumn'?'1.05,.72,.42':'.78,.70,.52'})*(.6+.6*fine),foot_);
   float hang=smoothstep(.72,.90,lay_.w)*(1.-turf);dark_=mix(.74,1.,smoothstep(0.,.28,lay_.w))*mix(1.,${sandy?'.80':'.42'},hang)*(1.-.45*dim_.x*(1.-turf))${sandy?'':'*(1.-.5*hole)*mix(1.,ng.z,.55*stony)'}*mix(1.,na.z,.45)*(1.-.55*smoothstep(.0,.8,cav));
   vec2 n1=na.xy*2.-1.,n2=na2.xy*2.-1.,n3=ng.xy*2.-1.;vec2 s_=mix(n1*1.0+n2*.8,n3*1.55,stony)*(1.-.4*moss);s_+=near_*vec2(noise(q*47.)-.5,noise(q*47.+19.)-.5)*.9;${sandy?`s_=s_*.55+vec2(.12,.55)*cos((q.y*1.0+.22*q.x+.10*noise(q*1.9)+.05*noise(q*5.))*58.)*calm*.55;`:''}
   face_=vec3(s_*(1.-.35*turf),1.);diffuseColor.rgb=col;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.97,.42,wet_*.85);')
   // Dry earth and grass have no sheen, however low one looks across them (as in wild-ground.ts).
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.42,1.,wet_);material.specularF90=mix(.12,.7,wet_);')
   .replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(lay_.xy),uy=dFdy(lay_.xy);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)>1e-12){vec3 t=normalize((px*uy.y-py*ux.y)*sign(det)),b=normalize((py*ux.x-px*uy.x)*sign(det));normal=normalize(normal+(t*face_.x+b*face_.y)*.95);}}`)
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=dark_*mix(vec3(1.),vec3(.84,.88,.70),turf_);reflectedLight.indirectSpecular*=dark_*dark_;reflectedLight.directDiffuse*=mix(.55,1.,dark_)*mix(vec3(1.),vec3(.86,.89,.66),turf_);')}
 m.customProgramCacheKey=()=>'bank of earth '+land;return m
}
void cos
