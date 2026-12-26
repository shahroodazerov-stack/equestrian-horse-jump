// The stands of one week. A hall like this has no seats of its own: lorries
// bring tube, planks and cloth, twelve men put it up in three days, and where
// a pier of 1900 stands in the way the stand simply stops. Every block has
// its own width, height and seats, because every block came from another yard.
//
// Local x runs along the rail, z towards the ring, as in web/venue/stands.ts.
// The rows keep the height and depth of every other stand (1.59 m + .386, .84),
// and whoever sits here is told to the crowd where the seat is made.
import * as T from 'three'
import {rand} from '../mesh'
import {reservation} from '../seating'
import type {Bay} from '../terrace'
import type {Making} from '../tribunes'
import {Body,along,type P3} from './body'
import {membrane} from './joinery'
import {lot,thrown} from './lived'
import {ring,stairRoom} from './palais-form'
import {begin,words,type Work} from './parts'
import {whole,type Parts} from '../view/parts'
import {paint} from './surfaces'

const {sin,cos,PI,floor,round,max,min,abs,exp}=Math
export const row0=1.59,up=.386,back=.84
// Top of the tread of a row, its front edge, and the line under all of them.
export const tread=(j:number)=>row0+up*j-.012,edge=(j:number)=>-3.58-back*j
export const rake=(z:number)=>tread(0)+up*(-z+edge(0))/back
export const tube=()=>paint('zinc',0xb9bec0),old=()=>paint('zinc',0x8d9291),dark=()=>paint('steel',0x24282a)
export const ply=()=>paint('timber',0xa98a5f),plank=()=>paint('timber',0x937651),batten=()=>paint('timber',0x6f5636)
// What the public sees of a block: grey film ply, darker under it, iron that a hand has blackened.
// One cloth goes along all the fronts, in the brown of the boards round the sand.
const step=()=>paint('fibre',0x4b5053),riser=()=>paint('fibre',0x353a3d),under=()=>paint('fibre',0x24282b),panel=()=>paint('steel',0xe8e6df)
export const hide=0x33201a,night=hide,pine=hide,slate=hide

// How the side of a block is closed. panel: white board to the floor. half: only along the rail. work: palais-ends.ts.
type End='panel'|'half'|'work'
type Hole={u0:number,u1:number,from:number,to:number,name:string}
export type Block={u0:number,u1:number,first:number,last:number,aisles:number[],ends:[End,End],cloth:number,seat:number,kind:'shell'|'bench',full:number,hole?:Hole,bare?:number[],rail?:'cloth'|'tube'|'bill',unsold?:boolean,
 // Nothing hangs below the first row: the wall of the boxes stands there, and a cloth would show in its cupboard.
 open?:boolean}
const shell=0x2c3134
// Side 0 is the far end with the stair, 1 the left as one rides in, 3 the right. u is x on
// side 0, -z on side 1 and z on side 3, so the ring reaches from 42 to -60 and from -42 to 60.
// The great piers come down between the blocks; in front of the smaller ones they end at row 13.
export const blocks:Record<number,Block[]>={
 0:[
  {u0:stairRoom+.15,u1:26.4,first:0,last:10,aisles:[],ends:['panel','panel'],cloth:hide,seat:shell,kind:'bench',full:.96,rail:'tube'},
  {u0:27.5,u1:34.4,first:3,last:11,aisles:[32.9],ends:['half','panel'],cloth:hide,seat:shell,kind:'shell',full:.96}],
 1:[
  {u0:-47.3,u1:-37.3,first:0,last:12,aisles:[-44.1],ends:['panel','work'],cloth:hide,seat:shell,kind:'shell',full:.97},
  {u0:-32.5,u1:-23.4,first:0,last:13,aisles:[-25.2],ends:['panel','work'],cloth:hide,seat:shell,kind:'shell',full:.96,hole:{u0:-29.9,u1:-27.9,from:4,to:8,name:'B'}},
  {u0:-22.5,u1:-12.1,first:0,last:7,aisles:[-18.9],ends:['panel','half'],cloth:hide,seat:shell,kind:'bench',full:.96,rail:'bill'},
  {u0:-10.9,u1:-2.3,first:9,last:13,aisles:[-5.4],ends:['panel','panel'],cloth:hide,seat:shell,kind:'shell',full:.96,rail:'tube'},
  {u0:-.9,u1:14.5,first:0,last:12,aisles:[2.6,10.2],ends:['work','panel'],cloth:hide,seat:shell,kind:'shell',full:.97,bare:[3]},
  {u0:19.3,u1:30.5,first:0,last:12,aisles:[24.1],ends:['panel','panel'],cloth:hide,seat:shell,kind:'shell',full:.97},
  {u0:31.3,u1:41.4,first:0,last:9,aisles:[38.2],ends:['half','panel'],cloth:hide,seat:shell,kind:'shell',full:.96,rail:'tube'}],
 3:[
  {u0:-41.7,u1:-30.4,first:0,last:12,aisles:[-37.6],ends:['panel','panel'],cloth:hide,seat:shell,kind:'shell',full:.96},
  {u0:-29.5,u1:-19.2,first:0,last:10,aisles:[-22.3],ends:['panel','panel'],cloth:hide,seat:shell,kind:'bench',full:.96,rail:'tube'},
  {u0:-14.5,u1:-5.2,first:6,last:13,aisles:[-10.9],ends:['half','panel'],cloth:hide,seat:shell,kind:'shell',full:.97,open:true},
  {u0:-4.0,u1:5.0,first:7,last:13,aisles:[2.6],ends:['panel','panel'],cloth:hide,seat:shell,kind:'shell',full:.97,hole:{u0:-2.2,u1:-.4,from:7,to:11,name:'F'},rail:'tube'},
  {u0:7.0,u1:17.7,first:0,last:13,aisles:[14.6],ends:['panel','half'],cloth:hide,seat:shell,kind:'shell',full:.97},
  {u0:18.5,u1:32.5,first:0,last:11,aisles:[22.0,29.8],ends:['panel','work'],cloth:hide,seat:shell,kind:'shell',full:.97,bare:[4],hole:{u0:25.0,u1:26.9,from:3,to:7,name:'D'}},
  {u0:37.3,u1:49.2,first:0,last:12,aisles:[45.8],ends:['panel','panel'],cloth:hide,seat:shell,kind:'shell',full:.96},
  {u0:50.1,u1:61.0,first:0,last:7,aisles:[53.4],ends:['half','panel'],cloth:hide,seat:shell,kind:'shell',full:.96,bare:[1]}]
}
// The cabin of the broadcasters (web/media-box.ts), 10.5 m wide: below the screen, beside the stair.
export const cabins:Record<number,number[]>={0:[-27.3],1:[],3:[]}
// What else has a floor of its own there.
const floors:Record<number,[number,number,number][]>={0:[[27.3,34.6,2.4]],1:[[-58.8,-48.2,3.4],[-11.4,-1.7,4.6]],3:[[-14.7,5.4,3.6]]}
// Where those stand who have no seat: planks laid behind the rail, 1.2 m deep, elbows on it.
export const leaning:{side:number,u0:number,u1:number,y:number}[]=[{side:1,u0:-38.6,u1:-26.1,y:.052},{side:1,u0:7.4,u1:20.6,y:.052},{side:3,u0:-27.8,u1:-14.9,y:.052},{side:3,u0:29.7,u1:41.2,y:.052}]

// ---------------------------------------------------------------- cloth
// Cloth between two edges, given from below to above. It is pulled tight, so it
// is flat with short creases that run from tie to tie. drop lets the upper
// corner at one end hang down.
const grey_=(g:number):P3=>[g,g,g*.99]
export function canvas(b:Body,c:number,lower:(u:number)=>P3,upper:(u:number)=>P3,out:P3,wide:number,low:boolean,o:{drop?:-1|1,seed?:number,both?:boolean,every?:number,ties?:boolean}={}){
 // A corner that came off falls no further back than two or three ties, steep at the last knot that holds.
 const s=o.seed??lot(lower(0)),fall=min(.42,2.5/wide),n=max(1,round(wide/(o.every??1.03))),nu=max(2,min(low?2*n:5*n,low?12:46)),nv=low?1:o.drop?6:4,m=paint('canvas',c)
 const P=(u:number,v:number):P3=>{
  const a=lower(u),q=upper(u),k=u*n,f=abs(sin(PI*k)),e=(1-v)*.5,seam=.030*f*v**3
  let x=.018*sin(k*6.283*1.37+s*40+v*2.1)*(.35+.65*(1-v))+.035*f*(1-v)*sin(v*3.14)+.012*sin(k*17+v*5+s*9)*(v>.6?1:.45)+.05*e*sin(u*wide*.9+s*20),y=-seam,l=0
  if(o.drop){const t=max(0,(o.drop>0?u:1-u)-1+fall)/fall,w=(1-exp(-2.6*t))/(1-exp(-2.6))*v**1.2;y-=w*(q[1]-a[1])*.66;x+=(.13*sin(PI*min(1,t*1.3))+.07*sin(t*15+s*9)*t+.05*sin(t*31)*t*t)*v;l=-o.drop*w*t*.30*wide*fall}
  const at=along(a,q,v),A=lower(0),B=lower(1),L=wide||1
  return [at[0]+out[0]*x+(B[0]-A[0])/L*l,at[1]+y,at[2]+out[2]*x+(B[2]-A[2])/L*l]}
 const was=b.hue,g=.90+.16*s;b.hue=grey_(g);membrane(b,m,P,nu,nv,o.both??true,'v');b.hue=was
 // Ties of white cord, one missed here and there.
 if(!low&&o.ties!==false)for(let i=0;i<=n;i++){const u=i/n,t=lot([i,s,wide]);if(t<.12||o.drop&&(o.drop>0?u:1-u)>1.02-fall)continue;const p=P(min(.996,max(.004,u)),1);b.pipe(paint('fibre',0xcfcbbd),[[p[0]+out[0]*.03,p[1]-.05,p[2]+out[2]*.03],[p[0]+out[0]*.045,p[1]+.03,p[2]+out[2]*.045],[p[0]-out[0]*.04,p[1]+.045,p[2]-out[2]*.04]],.006,3)
  if(t>.8)b.pipe(paint('fibre',0xcfcbbd),[[p[0]+out[0]*.04,p[1]+.03,p[2]+out[2]*.04],[p[0]+out[0]*.05+.01,p[1]-.16-.1*t,p[2]+out[2]*.05]],.005,3)}
}
// ---------------------------------------------------------------- tube
const pole=(b:Body,p:P3,q:P3,low:boolean,m=tube(),r=.0242)=>b.pipe(m,[p,q],r,low?4:5)
// The rosette where up to eight tubes are wedged to a standard.
const rosette=(b:Body,x:number,y:number,z:number)=>b.turn(old(),x,z,[[.026,y-.035],[.062,y-.012],[.062,y+.012],[.026,y+.03]],6)
// A plate on a board, a screw jack with its nut, and the standard on it.
function foot(b:Body,x:number,z:number,low:boolean){
 b.slab(batten(),x,.025,z,.52,.05,.24,'b');if(low)return
 b.slab(old(),x,.056,z,.15,.012,.15,'b');b.pipe(paint('zinc',0xa39c8c),[[x,.06,z],[x,.34,z]],.018,5);b.bar(old(),[x-.10,.25,z+.02],[x+.10,.25,z-.02],.03,.035)
}

// ---------------------------------------------------------------- one block
type Side={side:number,d:number,a:number,m:Making,k:Work}
export function scaffold(s:Side,o:Block,i:number){
 const {k}=s,{b,low}=k,w=o.u1-o.u0,F=edge(o.first),Z=edge(o.last)-back-.02,h=o.hole,seed=s.side*17+i,r=rand(6007+seed*131),T0=tube(),I0=dark()
 const span=(j:number):[number,number][]=>h&&j>=h.from&&j<=h.to?[[o.u0,h.u0],[h.u1,o.u1]]:[[o.u0,o.u1]]
 const holed=(x:number,z:number)=>!!h&&x>h.u0-.05&&x<h.u1+.05&&z<edge(h.from)+.02&&z>edge(h.to+1)-.02
 // Treads: panels of birch ply on steel frames, each as worn as its last ten shows.
 for(let j=o.first;j<=o.last;j++)for(const [p,q] of span(j)){
  const n=max(1,round((q-p)/2.07)),c=(q-p)/n,y=tread(j),z=edge(j),e=z-back-.03
  for(let v=0;v<n;v++){const x0=p+v*c+.006,x1=p+(v+1)*c-.006,t=lot([x0,j,seed],1),g=.88+.20*t;b.hue=t<.05?[1.18,1.17,1.15]:[g,g,g*.99]
   b.quad(step(),[x0,y,z],[x1,y,z],[x1,y,e],[x0,y,e],[1,0,0]);b.quad(riser(),[x0,y-.052,z],[x1,y-.052,z],[x1,y,z],[x0,y,z],[1,0,0])
   // A riser board that leaves a hand of air below it. Every so often it was not worth the walk to the lorry.
   if(j>o.first&&t<.93){const R=lot([x1,j,seed],2);b.hue=[.80+.2*R,.80+.2*R,.80+.2*R];b.quad(riser(),[x0,y-.27+.01*R,z-.05],[x1,y-.27-.01*R,z-.05],[x1,y-.05,z-.05],[x0,y-.05,z-.05],[1,0,0])}}
  b.hue=undefined;b.quad(old(),[p,y+.004,z-.045],[p,y-.022,z+.006],[q,y-.022,z+.006],[q,y+.004,z-.045].map((v,m)=>m===1?y+.004:v) as unknown as P3,[1,0,0])
  b.quad(under(),[q,y-.055,z],[p,y-.055,z],[p,y-.055,e],[q,y-.055,e],[1,0,0])}
 // Raking girders and what stands under them.
 const cols=max(2,round(w/2.35)),X=(v:number)=>o.u0+.05+(w-.1)*v/cols,frames=floor((F-Z)/1.62),fz=(f:number)=>F-.08-f*(F-Z-.16)/frames,topAt=(z:number)=>rake(z)-.30
 // Behind a white side panel nobody sees the tube. The plain setting leaves it out.
 const shut=low&&o.ends.every(e=>e==='panel')&&!h&&!o.open&&!o.bare
 for(let v=0;v<=cols;v++){const x=X(v),A:P3=[x,tread(o.first)-.17,F-.02],B:P3=[x,tread(o.last)-.17,edge(o.last)-.78];if(h&&x>h.u0-.05&&x<h.u1+.05){b.bar(T0,A,[x,tread(h.from)-.4,edge(h.from)],.055,.15,false);b.bar(T0,[x,tread(h.to+1)-.17,edge(h.to+1)],B,.055,.15,false)}else b.bar(T0,A,B,.055,.15,false)
  const outer=v===0||v===cols,seen=outer||abs(x-(h?.u0??1e9))<2.4||abs(x-(h?.u1??1e9))<2.4
  for(let f=0;f<=frames;f++){const z=fz(f),y=holed(x,z)?tread(h!.from-1)-.1:topAt(z);if(y<.4||shut||low&&(v?v===cols&&o.ends[1]==='panel':o.ends[0]==='panel'))continue;if(low&&!outer&&(f%2||!seen&&v%2))continue
   if(!low&&(seen||f<2))foot(b,x,z,low);b.pipe(T0,[[x,outer?.3:.05,z],[x,y+.1,z]],.0242,low?3:outer?6:4)
   if(outer||f<2)for(let l=.42;l<y-.1;l+=2)if(!low)rosette(b,x,l,z)
   // Transoms run into the depth, a brace across every second field.
   if(f<frames&&(seen||!low)){const q=fz(f+1),n=low?3:4,yq=topAt(q);for(let l=.42;l<min(y,yq)+.05;l+=2)if(outer||!(f%2))b.pipe(T0,[[x,l,z],[x,l,q]],.0242,n);if((outer?(f+i)%2===0||f===frames-1:(f+v)%4===1))b.pipe(old(),(f+v+i)%4<2?[[x+.03,.42,z],[x+.03,min(yq,2.42),q]]:[[x+.03,min(y,2.42),z],[x+.03,.42,q]],.0242,n);if(outer&&yq>4.3)b.pipe(old(),[[x+.03,2.42,z],[x+.03,min(yq,4.42),q]],.0242,n)}}}
 if(!shut)for(let f=0;f<=frames;f+=low?2:1){const z=fz(f),y=topAt(z);for(let l=.42;l<y;l+=2)if(f<2||f===frames||(f+round(l))%2===0){const cut=h&&z<edge(h.from)&&l>1.9;if(cut)for(const [p,q] of [[o.u0,h!.u0],[h!.u1,o.u1]])b.pipe(T0,[[p,l,z],[q,l,z]],.0242,low?3:4);else b.pipe(T0,[[o.u0,l,z],[o.u1,l,z]],.0242,low?3:4)}
  if(f%3===1)for(let v=f%2;v<cols;v+=3)if(!holed(X(v),z)&&!holed(X(v+1),z))b.pipe(old(),[[X(v),.42,z+.03],[X(v+1),min(y,2.42),z+.03]],.0242,4)}
 // Stairs between the seats: a half step to each row, the middle trodden pale, tape on the edge.
 const stair=.90,rowsOf=(x:number)=>h&&x+stair/2>h.u0&&x-stair/2<h.u1
 for(const x of o.aisles){for(let j=o.first;j<=o.last;j++){const y=tread(j),z=edge(j),t=lot([x,j,seed],5),tape=paint('fibre',t<.16?0x8f908c:0xb9bab5);if(rowsOf(x)&&j>=h!.from&&j<=h!.to)continue
   if(j<o.last){const g=.92+.2*t;b.hue=[g,g,g*.97];b.slab(step(),x,y+up/4,z-back*.75,stair,up/2,back/2+.02,'bk',[1,0,0]);b.hue=undefined}
   if(low)continue
   b.quad(tape,[x-stair/2+.02,y+.007,z-.008],[x+stair/2-.02*t,y+.007,z-.008],[x+stair/2-.02,y+.007,z-.055],[x-stair/2+.02+.1*(t>.8?1:0),y+.007,z-.055],[1,0,0])
   b.hue=[1.16,1.15,1.12];b.quad(step(),[x-.24-.1*t,y+.004,z-.06],[x+.21,y+.004,z-.06],[x+.17+.1*t,y+.004,z-.36],[x-.2,y+.004,z-.36],[1,0,0]);b.hue=undefined
   if(j<o.last){b.quad(tape,[x-stair/2+.02,y+up/2+.006,z-back/2-.0],[x+stair/2-.02,y+up/2+.006,z-back/2-.0],[x+stair/2-.02,y+up/2+.006,z-back/2-.05],[x-stair/2+.02,y+up/2+.006,z-back/2-.05],[1,0,0]);const f=k.print.face('row'+(j+1),44,32,words(String(j+1),'#d9d6ca','#1f2b2c','700',.82));if(t<.94)k.print.board(x-stair/2+.15+.02*t,y+up/4,z-back/2+.016,.19,.13,f)}}
  // Nobody has a stair to himself on a Grand Prix afternoon. Two friends sit on the steps, somebody has come late and
  // waits for the end of the round, and at the top one stands who would not have a seat.
  if(!rowsOf(x)&&o.last-o.first>5&&!o.unsold){const t=lot([x,seed,77]),u=lot([seed,x,31]),n=o.last-o.first,j=o.first+1+floor(t*(n-5)),late=o.first+3+floor(((t+.45)%1)*(n-4)),side=u<.5?-1:1
   if(t<.72)for(const e of t<.44?[-1,1]:[side])k.person(x+.25*e,tread(j)-.04,edge(j+1)-.10,true,-.22*e)
   if(u<.80&&abs(late-j)>1)k.person(x-.27*side,tread(late),edge(late)-.20,false,.25*side)
   if(u>.30)k.person(x+.24*side,tread(o.last),edge(o.last)-.42,false,-.2*side);if(u>.62)k.person(x-.22*side,tread(o.last),edge(o.last)-.36,false,.35*side)}
  // A tube to hold on to, in lengths of four rows.
  for(let j=o.first+1;j+2<o.last;j+=5){const e=min(o.last-1,j+3);if(h&&rowsOf(x))continue;const A:P3=[x+.05,tread(j),edge(j)-.2],B:P3=[x+.05,tread(e),edge(e)-.2],q=(p:P3,v:number):P3=>[p[0],p[1]+v,p[2]];b.pipe(I0,[A,q(A,.88),q(along(A,B,.04),.95),q(along(A,B,.96),.95),q(B,.88),B],.021,low?4:6)}}
 // Guard rails: in front, on the slopes, and above the last row. Some crews hang one sheet from the rail to
 // the floor, others two, and then the toe board shows between them.
 // A plank more in front of the first row, or the tips of its shoes come through the cloth. High up nobody sees them, and other people's walls stand there.
 const front=F+(o.first?.10:.235),y0=tread(o.first),bays=max(1,round(w/2.07)),bx=(v:number)=>o.u0+.04+(w-.08)*v/bays,m=low?3:6
 for(let v=0;v<=bays;v++)b.pipe(I0,[[bx(v),y0-.3,front],[bx(v),y0+1.02,front]],.0242,m)
 b.pipe(I0,[[o.u0,y0+1.02,front],[o.u1,y0+1.02,front]],.0242,m);b.pipe(I0,[[o.u0,y0+.54,front],[o.u1,y0+.54,front]],.0242,m);b.slab(riser(),(o.u0+o.u1)/2,y0+.07,front-.03,w-.05,.15,.03,'',[1,0,0]);b.slab(riser(),(o.u0+o.u1)/2,y0-.028,F+.105,w-.03,.045,.20,'',[1,0,0])
 const single=seed%3===1&&y0>1.2&&o.rail!=='tube';for(let v=0;v<bays;v++){const x0=bx(v),x1=bx(v+1),t=lot([v,seed,9]),gone=o.bare?.includes(v)
  // Below the first row, floor to deck. Without its cloth a field shows all that carries it.
  if(y0>1.2&&!gone&&!o.open&&!single)canvas(b,o.cloth,u=>[x0+(x1-x0)*u,.06+.04*sin(u*9+v),front+.05],u=>[x0+(x1-x0)*u,y0-.03,front+.045],[0,0,1],x1-x0,low,{seed:t,drop:o.first>1&&v===floor(bays*.6)?1:undefined,ties:o.rail==='tube'})
  if(o.rail!=='tube'&&!(gone&&v%2))canvas(b,o.cloth,u=>[x0+(x1-x0)*u,single&&!gone?.05+.03*sin(u*7+v):y0+.17+.012*sin(u*6+v),front+.078],u=>[x0+(x1-x0)*u,y0+.97,front+.045],[0,0,1],x1-x0,low,{seed:t+.3,drop:t>.93?-1:undefined})}
 if(o.rail==='bill')bill(k,(o.u0+o.u1)/2+.4,y0+.52,front+.13,2.7,.62)
 for(const [n,e] of o.ends.entries()){const u=n?1:-1,x=n?o.u1:o.u0,j0=o.first,j1=o.last,q=(j:number,v:number):P3=>[x-u*.03,tread(j)+v,edge(j)-.12]
  for(let j=j0;j<=j1;j+=2)b.pipe(I0,[q(j,-.2),q(j,1.02)],.0242,m);for(const v of [.52,1.02])b.pipe(I0,[[x-u*.03,tread(j0)+v,front],q(j0,v),q(j1,v),[x-u*.03,tread(j1)+v,Z]],.0242,m)
  const S=(t:number)=>F-.02+(Z-F)*t,high=(t:number,v:number):P3=>{const z=S(t);return [x+u*.045,rake(z)-.386+v,z]},L=F-Z,out:P3=[u,0,0]
  // White boards on a frame of tube, a joint every metre and a half, the edge along the slope capped. One of them
  // has gone back on with a finger of air, and the lowest strip is grey from the brooms.
  if(e==='panel'){const n=max(2,round(L/1.5)),X=x+u*.05;for(let i=0;i<n;i++){const t=lot([x,i,seed]),z0=S(i/n)-.004,z1=S((i+1)/n)+.004,o_=X+u*.012*t*t,y0=.03+.02*t,Q=(z:number,y:number):P3=>[o_+u*.006*(y/4)*(t-.5),y,z],g=.94+.08*t;b.hue=[g,g,g*(.985+.01*t)]
    const q=[Q(z0,y0),Q(z1,y0),Q(z1,rake(z1)-.386+1.03),Q(z0,rake(z0)-.386+1.03)] as unknown as [P3,P3,P3,P3];if(u<0)q.reverse();b.quad(panel(),...q,[0,1,0]);b.quad(under(),q[3],q[2],q[1],q[0],[0,1,0])
    if(!low){b.hue=[.70,.68,.64];const w=[Q(z0,y0),Q(z1,y0),Q(z1,y0+.13+.05*t),Q(z0,y0+.10)].map(p=>[p[0]+u*.002,p[1],p[2]]) as unknown as [P3,P3,P3,P3];if(u<0)w.reverse();b.quad(panel(),...w,[0,0,1])}b.hue=undefined}
   b.bar(panel(),[X-u*.03,rake(S(0))-.386+1.05,S(0)],[X-u*.03,rake(S(1))-.386+1.05,S(1)],.10,.045)}
  else if(e==='half')canvas(b,o.cloth,t=>high(u<0?t:1-t,-.35),t=>high(u<0?t:1-t,1.0),out,L,low,{every:1.68})
 }
 {const y=tread(o.last),z=Z+.02;b.pipe(I0,[[o.u0,y+1.12,z],[o.u1,y+1.12,z]],.0242,m);b.pipe(I0,[[o.u0,y+.6,z],[o.u1,y+.6,z]],.0242,4);for(let v=0;v<=bays;v++)b.pipe(I0,[[bx(v),y-.4,z],[bx(v),y+1.14,z]],.0242,m);for(let v=0;v<bays;v++){const t=lot([v,seed,3]);if(t<.14)continue;canvas(b,o.cloth,u=>[bx(v)+(bx(v+1)-bx(v))*u,y-.02,z-.03],u=>[bx(v)+(bx(v+1)-bx(v))*u,y+1.10,z-.03],[0,0,1],bx(v+1)-bx(v),low,{seed:t,drop:t>.93?1:undefined})}
  // Cloth down the back, for whoever stands behind it among the arches.
  b.quad(paint('canvas',o.cloth),[o.u1,.05,Z-.05],[o.u0,.05,Z-.05],[o.u0,y,Z-.05],[o.u1,y,Z-.05],[0,1,0])}
 if(h)mouth(s,o,h)
 seat(s,o,seed,r)
 // It is warm under the glass by four o'clock: coats, a scarf, a child's jacket go over the front rail, most of them where friends sit together.
 const mine=homemade.filter(e=>e.side===s.side&&e.x>o.u0&&e.x<o.u1)
 if(!low&&o.full)for(let i=0,n=round(w/1.5);i<n;i++){const t=lot([seed,i,2]),x=o.u0+.5+(w-1)*(.5+.5*sin(i*2.39+seed)*lot([seed,i,8])**.4);if(t>.44||mine.some(e=>abs(x-e.x)<e.w/2+.3)||o.rail==='bill'&&abs(x-(o.u0+o.u1)/2-.4)<1.7)continue
  thrown(b,x,y0+1.05,front+.045,t<.09?.15:t<.17?.24:.32+.3*t,[0x2f3d52,0x6b5a40,0x7c2f2c,0x33413a,0x8b8371,0x1f2529,0xa0793c,0x59646b][floor(t*997)%8],(t*41)%1)}
 for(const e of mine)sheet(k,e,y0+.50,front+.125)
}
// Bed sheets, painted on kitchen floors the night before. Those who are cheered on know who they are.
type Sheet={side:number,x:number,w:number,h:number,text:string,paper:string,ink:string,slip:number}
const homemade:Sheet[]=[
 {side:1,x:-29.2,w:2.35,h:.74,text:'SANS FAUTE !',paper:'#e9e4d6',ink:'#24457c',slip:0},
 {side:1,x:6.6,w:3.5,h:.80,text:'PONEY-CLUB DES TILLEULS',paper:'#e6dfca',ink:'#2d5a3a',slip:.10},
 {side:1,x:27.6,w:1.9,h:.92,text:'VAS-Y MAMIE',paper:'#ece9e1',ink:'#a92a34',slip:-.42},
 {side:3,x:-34.1,w:2.7,h:.70,text:'ALLEZ LES FILLES',paper:'#e3d5d2',ink:'#8d2550',slip:-.06},
 {side:3,x:9.9,w:2.2,h:.86,text:'LA CLASSE DE CM2',paper:'#e8e6dc',ink:'#1f2c33',slip:0},
 {side:3,x:42.4,w:2.9,h:.72,text:'ON EST VENUS EN TRAIN',paper:'#ebe2c4',ink:'#b0521f',slip:.16}]
function sheet(k:Work,o:Sheet,y:number,z:number){
 const {b,low,print}=k,n=low?3:12,q=lot([o.x,o.w,o.h]),f=print.face('sheet '+o.text,round(o.w*104),round(o.h*104),(c,W,H)=>{
  c.fillStyle=o.paper;c.fillRect(0,0,W,H)
  // Creases from the cupboard, then the brush: it was full at the start of each word and ran.
  for(let i=1;i<6;i++){c.fillStyle=i%2?'rgba(70,64,50,.16)':'rgba(255,255,255,.30)';c.fillRect(W*i/6+4*sin(i*9),0,2.2,H)}c.fillStyle='rgba(70,64,50,.13)';c.fillRect(0,H*.52,W,2)
  const lines=o.text.length>17?[o.text.slice(0,o.text.lastIndexOf(' ',13)),o.text.slice(o.text.lastIndexOf(' ',13)+1)]:[o.text],s=H*(lines.length>1?.40:.60);c.textBaseline='middle';c.lineJoin='round';c.fillStyle=c.strokeStyle=o.ink
  for(const [j,t] of lines.entries()){c.font=`700 ${s}px "Barlow Condensed",sans-serif`;const l=[...t].map(e=>c.measureText(e).width*1.10),all=l.reduce((a,e)=>a+e,0),e=min(1,W*.88/all);let x=W*(.5+.03*sin(q*40+j*3))-all*e/2;for(const [i,h] of [...t].entries()){const r=lot([i,j,o.x]),v=lot([i,j,o.w]);c.save();c.translate(x+l[i]*e/2,H*(lines.length>1?.29+.44*j:.53)+s*.13*(r-.5)+i*e*.35*sin(q*30));c.rotate(.15*(v-.5));c.scale(e*(.92+.2*r),.92+.2*v);c.textAlign='center';c.globalAlpha=.84+.16*r;c.lineWidth=s*(.035+.05*v);c.fillText(h,0,0);c.strokeText(h,0,0);if(v>.80){c.globalAlpha=.7;c.fillRect(s*.1*(r-.5),s*.2,1.6,s*(.2+.3*r))}c.restore();x+=l[i]*e}}
  // A horseshoe, or what was meant to be one.
  if(q>.45){c.globalAlpha=.9;c.lineWidth=H*.055;for(const X of [W*.045,W*.955]){c.beginPath();c.ellipse(X,H*.80,H*.075,H*.10,.2*sin(X),-.8,PI+.8,false);c.stroke()}}})
 const top=(u:number):P3=>{const t=max(0,(o.slip<0?1-u:u)-.62)/.38;return [o.x+(u-.5)*o.w,y+o.h/2-.055*sin(PI*min(1,u*1.0))-abs(o.slip)*t**.8*o.h*1.3,z+.014*sin(u*19+q*9)+.05*t*abs(o.slip)]},low_=(u:number):P3=>{const p=top(u);return [p[0]+.03*sin(q*20),p[1]-o.h*(1+.03*sin(u*8+q*7)),z+.030+.026*sin(u*16+q*9)]}
 for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n;print.quad(low_(u),low_(v),top(v),top(u),f,[u,v])}
 if(!low)for(const u of [0,1]){const p=top(u);if(o.slip&&(o.slip<0?1-u:u)===1&&abs(o.slip)>.12)b.pipe(paint('fibre',0xd6d1c2),[p,[p[0]+.02,p[1]-.22,p[2]+.02]],.006,3);else b.pipe(paint('fibre',0xd6d1c2),[p,[p[0]+(u?.05:-.05),y+.53,z-.04]],.006,3)}
}
// A way out through the rows: ply cheeks, a black curtain half drawn, a lamp with the running man over it.
function mouth(s:Side,o:Block,h:Hole){
 const {k}=s,{b,low}=k,f=tread(h.from-1),z0=edge(h.from),z1=edge(h.to+1),x=(h.u0+h.u1)/2,w=h.u1-h.u0,y=tread(h.to+1),deep=z1-1.5
 b.quad(riser(),[h.u0,f+.004,z0+.02],[h.u1,f+.004,z0+.02],[h.u1,f+.004,deep],[h.u0,f+.004,deep],[1,0,0])
 for(const u of [h.u0,h.u1]){for(let j=h.from;j<=h.to;j++){const a=edge(j),c=edge(j+1),t=.72+.2*lot([u,j,1]);b.hue=[t,t,t*.96];b.leaf(step(),[u,f,a],[u,f,c],[u,tread(j)+.02,c],[u,tread(j)+.02,a],[0,1,0])}b.hue=[.5,.5,.48];b.leaf(step(),[u,f,z1],[u,f,deep],[u,y-.1,deep],[u,y-.1,z1],[0,1,0]);b.hue=undefined
  const A:P3=[u,tread(h.from)+.0,z0-.05],B:P3=[u,tread(h.to)+0,edge(h.to)-back+.05],R=(p:P3,v:number):P3=>[p[0],p[1]+v,p[2]];for(const v of [.55,1.02])b.pipe(dark(),[R(A,v),R(B,v)],.0242,low?4:6);for(const t of [0,.5,1]){const p=along(A,B,t);b.pipe(dark(),[p,R(p,1.03)],.0242,5)}}
 b.slab(paint('timber',0x3c4240),x,y-.17,z1+.02,w+.16,.34,.06);for(const v of [.5,1.02])b.pipe(dark(),[[h.u0,y+v,z1+.02],[h.u1,y+v,z1+.02]],.0242,5)
 b.quad(paint('canvas',0x0c0f10),[h.u0,f,deep],[h.u1,f,deep],[h.u1,y,deep],[h.u0,y,deep],[0,1,0])
 if(!low){const c=(u:number,v:number):P3=>[h.u0+.03+w*.62*u,f+.05+(y-.35-f)*v,z1-.12+.06*sin(u*26)+.03*sin(u*11)];membrane(b,paint('canvas',0x15191b),c,18,2,true,'v')}
 exit(s,x,y-.17,z1+.055,h.name);b.pipe(dark(),[[h.u0,y-.36,z1-.05],[h.u1,y-.36,z1-.05]],.018,4)
}
// Green for the way out, a letter for the block.
export function exit(s:{k:Work},x:number,y:number,z:number,name=''){
 const {b,print}=s.k;b.slab(dark(),x-.12,y,z,.62,.26,.05);print.board(x-.12,y,z+.028,.58,.22,print.face('way out',150,58,(c,w,h)=>{c.fillStyle='#0f8a50';c.fillRect(0,0,w,h);c.fillStyle='#eafff2';c.font=`600 ${h*.52}px "Barlow Condensed",sans-serif`;c.textBaseline='middle';c.fillText('SORTIE',h*.98,h*.54);c.beginPath();c.moveTo(h*.2,h*.5);c.lineTo(h*.5,h*.22);c.lineTo(h*.5,h*.4);c.lineTo(h*.82,h*.4);c.lineTo(h*.82,h*.6);c.lineTo(h*.5,h*.6);c.lineTo(h*.5,h*.78);c.fill()}))
 if(name)print.board(x+.42,y,z+.02,.24,.24,print.face('block '+name,64,64,words(name,'#e9e6da','#1d2f2b','700',.86)))
}
// A printed bill on ply, screwed to the rail. The date of the week and where to queue.
const bills=['ACCES TRIBUNES|portes B et D','VESTIAIRE|sous le grand escalier','RESERVE|proprietaires']
function bill(k:Work,x:number,y:number,z:number,w:number,h:number){
 const t=bills[1].split('|');k.b.slab(ply(),x,y,z-.012,w+.04,h+.04,.02);k.print.board(x,y,z,w,h,k.print.face('bill1',420,100,(c,W,H)=>{c.fillStyle='#ece8dc';c.fillRect(0,0,W,H);c.fillStyle='#1c3a33';c.textBaseline='middle';c.font='600 46px "Barlow Condensed",sans-serif';c.fillText(t[0],26,40);c.font='400 27px "Barlow Condensed",sans-serif';c.fillText(t[1],28,76);c.fillRect(W-70,20,3,60)}))
}

// ---------------------------------------------------------------- seats, and who has come
function seat(s:Side,o:Block,seed:number,r:()=>number){
 const {k,m,a,d}=s,{b,low}=k,at=(x:number,z:number):[number,number]=>[x*cos(a)+(z-d)*sin(a),-x*sin(a)+(z-d)*cos(a)],cuts=[...o.aisles.map(x=>[x-.52,x+.52]),...(o.hole?[[o.hole.u0-.08,o.hole.u1+.08]]:[])].sort((p,q)=>p[0]-q[0]),wear=rand(977+seed)
 let from=o.u0+.12;const runs:[number,number][]=[];for(const [p,q] of cuts){if(p-from>.6)runs.push([from,p]);from=max(from,q)}if(o.u1-.12-from>.6)runs.push([from,o.u1-.12])
 const tone=new T.Color(),base=new T.Color(o.seat)
 for(const [v,[p,q]] of runs.entries()){
  const n=floor((q-p)/.545),pitch=(q-p)/n,rows=o.last-o.first+1,c0=(p+q)/2-(n-1)*pitch/2
  // The hole is shorter than the stand: above and below it the seats go on.
  const [wx,wz]=at((p+q)/2,-8.84),bay:Bay={x:wx,z:wz,people:[]},count=round(rows*n*min(.97,o.full)),sold=new Set(o.unsold||!count?[]:reservation(rows,n,count,seed*7+v+400).map(e=>e.row*n+e.col))
  for(let i=0;i<rows;i++){const j=o.first+i,y=tread(j),z=-4-back*j
   if(o.kind==='bench'){const cx=(p+q)/2,w=n*pitch,g=.85+.25*wear();b.hue=[g,g,g];b.slab(riser(),cx,y+.41,z-.09,w,.045,.32,'',[1,0,0]);b.hue=undefined;if(!low)for(let e=0,l=max(1,round(w/1.7));e<=l;e++){const X=cx-w/2+.12+(w-.24)*e/l;b.slab(old(),X,y+.2,z-.09,.05,.38,.24,'tb')}}
   for(let e=0;e<n;e++){
    const x=c0+e*pitch,t=wear(),[ux,uz]=at(x,z-.089),g=.86+.24*t,taken=sold.has(i*n+e)
    if(o.kind==='shell'){
     // One shell in forty has been changed for whatever the yard had left. A few are missing.
     if(t<.012&&!taken)continue;tone.copy(base).multiplyScalar(g);if(t>.982)tone.set([0x3b4144,0x23282b,0x454b4e][floor(t*999)%3]);m.chairs?.push([ux,y,uz,1,1,1,tone.getHex(),a+(taken?0:.05*(t-.5))])
    }else if(t>.10&&!low){const c=paint('canvas',o.seat),h=.80+.4*lot([x,j,1]);b.hue=[h,h,h];b.slab(c,x+.03*(t-.5),y+.455,z-.08+.03*(t-.6),.43,.05,.33,'b');b.hue=undefined}
    if(!taken)continue
    const f=r()*6.283,[px,pz]=at(x+.02*sin(f*7),z-.02),team=f*97%1<.012?[5,5,0,1,5,2][floor(f*31)%6]:undefined
    bay.people.push({x:px,y,z:pz,yaw:a-.177*x/60+(r()-.5)*.32,size:.846+.213*r(),width:.798+.259*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:f,lean:-.035+.323*r(),shade:.98*(.78+.30*r()),row:j,...(team===undefined?{}:{team})})
   }
  }
  m.bays?.push(bay)
 }
 // Not sold: a sheet over the upper rows, held by a strap, one end pulled off to count the chairs.
 if(o.unsold){const x0=o.u0+.3,x1=o.u1-.3,j0=o.first+2,z0=edge(j0),z1=edge(o.last)-.7,q=(u:number,v:number):P3=>{const z=z0+(z1-z0)*v,step=abs(sin(PI*v*(o.last-j0+.9))),l=.10*max(0,u-.72)/.28*(1-v);return [x0+(x1-x0)*u-.5*l,rake(z)-.386+.88-.17*step-.05*sin(u*15+v*4)*step-.6*max(0,.07-v)/.07+.03*sin(u*37),z-3*l]};membrane(b,paint('canvas',0x8c948f),q,low?8:26,low?6:30,false,'u');for(const v of [.2,.62])b.pipe(paint('fibre',0xc06a22),Array.from({length:low?5:15},(_,i):P3=>{const p=q(i/(low?4:14),v);return [p[0],p[1]+.02,p[2]]}),.02,4)}
}

// ---------------------------------------------------------------- all of it
// How much light finds its way: little between the tubes, more near an open side.
function daylight(side:number){
 const list=blocks[side],rooms=floors[side]
 return (x:number,y:number,z:number,_:number,ny:number)=>{
  if(z>-3.3)return .9
  let hid=0;for(const o of list)if(x>o.u0-.03&&x<o.u1+.03&&z<edge(o.first)+.04&&z>edge(o.last)-back-.06){const deep=rake(z)-.36-y;if(deep>0){const e=min(x-o.u0,o.u1-x),f=edge(o.first)-z;hid=max(hid,min(1,deep/.5)*(1-.45*exp(-max(0,e)/1.3)-.32*exp(-f/1.1)))}else if(ny>.5)hid=max(hid,.16)}
  if(!hid&&y<1.2)for(const [p,q,h] of rooms)if(x>p&&x<q&&z>-h-4)hid=.45
  return .95-.80*hid}
}
export type Dress=(s:Side)=>void
export const palaisStands=(m:Making,dress:Dress)=>whole(palaisInParts(m,dress))
// One long side after the other, see view/parts.ts.
export function* palaisInParts(m:Making,dress:Dress):Parts<void>{
 for(const side of [0,1,3]){
  const a=side*PI/2,d=side%2?ring.x:-ring.far,at=new T.Object3D();at.position.set(-sin(a)*d,0,-cos(a)*d);at.rotation.y=a
  const mine:Making={...m,at,side,w:side%2?ring.near:ring.x},{k,end}=begin(mine,daylight(side),700+side),s:Side={side,d,a,m:mine,k}
  for(const [i,o] of blocks[side].entries())scaffold(s,o,i)
  dress(s);end();yield
 }
}
export type {Side}
