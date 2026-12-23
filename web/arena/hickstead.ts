// Hickstead, on the Sussex Weald. A long white country stand with gables of
// lapped boards under clay tiles, the great bank of turf behind the far rail,
// white pavilions between cut hedges, and the Downs with a chalk horse.
import * as T from 'three'
import {hedgerow} from '../village'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {sussex} from './behind'
import {along,type P3} from './body'
import {Face,bracket,courses,dial,gable,hip} from './joinery'
import {P,begin,fence,flank,type Work} from './parts'
import type {Setting} from './places'
import {ease,mound,range,turfed} from './sward'
import {paint,shelter,structure} from './surfaces'

const {sin,cos,PI,abs,round,min,max,hypot,floor}=Math
const white=()=>paint('timber',0xf3f1e9),cream=()=>paint('timber',0xe9e4d4),tiles=()=>[0x7c4a39,0x86503c,0x6f4334,0x8c5a43,0x7a4d3e].map(c=>paint('brick',c)),navy=()=>paint('steel',0x1b3a63),lead=()=>paint('zinc',0x9aa4a4),oak=()=>paint('timber',0x6d5236)

// ---------------------------------------------------------------- stand
const eave:[number,number]=[9.05,-2.3],ridge:[number,number]=[13.3,-11],tail:[number,number]=[9.5,-19.6],crest=6.96
const under=(z:number)=>z>ridge[1]?eave[0]+(ridge[0]-eave[0])*(eave[1]-z)/(eave[1]-ridge[1]):ridge[0]+(tail[0]-ridge[0])*(ridge[1]-z)/(ridge[1]-tail[1])
const shade=(half:number)=>shelter([eave[0],eave[1]],[1.6,-3.3],-19.6,half,(_,z)=>under(z)-.05)
function stand(m:Making){
 const half=57.75,L=half+1.1,low=m.low,{k,end}=begin(m,shade(half),71),{b}=k,f=new Face(b,0,0,0),W=white(),N=navy(),bays=11,w=2*half/bays
 // Roof: clay courses outside, white boards on rafters inside.
 courses(b,tiles(),[-L,eave[0],eave[1]],[L,eave[0],eave[1]],[L,ridge[0],ridge[1]],[-L,ridge[0],ridge[1]],low?.7:.36,W);courses(b,tiles(),[L,tail[0],tail[1]],[-L,tail[0],tail[1]],[-L,ridge[0],ridge[1]],[L,ridge[0],ridge[1]],low?1:.5,W)
 b.bar(tiles()[0],[-L,ridge[0]+.08,ridge[1]],[L,ridge[0]+.08,ridge[1]],.3,.16)
 for(let i=0,n=low?22:55;i<=n;i++){const x=-half+i*2*half/n;b.bar(W,[x,eave[0]-.1,eave[1]-.15],[x,ridge[0]-.14,ridge[1]],.07,.15,false);if(!low)b.bar(W,[x,ridge[0]-.14,ridge[1]],[x,tail[0]-.1,tail[1]+.2],.07,.15,false)}
 // Gutter board and fretted valance: the line the eye follows from the gate.
 f.box(W,-L,L,eave[0]-.2,eave[0]+.06,eave[1]-.05,eave[1]+.05,'lr');b.pipe(lead(),[[-L,eave[0]-.02,eave[1]+.12],[L,eave[0]-.02,eave[1]+.12]],.08,low?4:6);f.valance(W,-half,half,eave[0]-.18,eave[1]-.02,.46,.5,low)
 for(let i=0;i<=bays;i++){
  const x=-half+i*w,front=-3.15,fv=under(front)-.35
  // A slim post on an iron shoe, brackets three ways.
  b.slab(P.dark(),x,1.95,front,.24,.3,.24);f.box(W,x-.085,x+.085,1.9,fv+.2,front-.085,front+.085,'tb');f.box(N,x-.12,x+.12,5.9,6.02,front-.12,front+.12)
  for(const s of [-1,1])if(i+s>=0&&i+s<=bays)bracket(b,W,[x,fv-1.5,front],[x+s*1.75,fv+.12,front],.045,low?4:7);bracket(b,W,[x,fv-1.5,front],[x,fv+.12,front-1.75],.045,low?4:6)
  // King post truss over the rows, a second post in the aisle.
  const mz=-11.3,my=1.59+9*.386;b.bar(W,[x,fv+.18,front],[x,9.28,-18.4],.12,.24);b.bar(W,[x,9.2,ridge[1]],[x,ridge[0]-.2,ridge[1]],.12,.14);for(const z of [-6.6,-15.4])b.bar(W,[x,9.25,ridge[1]],[x,under(z)-.15,z],.09,.12);f.box(W,x-.09,x+.09,my,9.2,mz-.09,mz+.09,'tb')
 }
 f.box(W,-half,half,under(-3.15)-.3,under(-3.15)-.06,-3.23,-3.07,'lr');f.box(W,-half,half,9.02,9.24,-11.4,-11.2,'lr')
 // Walk behind the last row, and the house wall at its back.
 b.slab(paint('timber',0x9c8f7a),0,crest-.1,-16.95,2*half,.2,3.4,'',[1,0,0]);const rear=new Face(b,0,0,-18.6,PI),fwd=new Face(b,0,0,-18.45)
 rear.boards(W,-half,half,.5,9.3,0,low?.5:.21);rear.box(paint('brick',0x8f4f3b),-half,half,0,.55,-.05,.09);fwd.boards(cream(),-half,half,crest,9.3,0,low?.6:.24)
 for(let i=0;i<22;i++){const u=-half+(i+.5)*5.25;if(i%4===1){rear.box(N,u-.75,u+.75,.1,2.5,.02,.09,'k');rear.box(W,u-.88,u+.88,2.5,2.66,0,.16,'k')}else rear.window(k,u,1.2,1.5,1.35,{bars:[3,3]});rear.window(k,u,crest+.7,1.3,1.1,{bars:[3,2]});if(i%2)fwd.window(k,-u,crest+.95,1.5,1.05,{bars:[3,2],sill:false})}
 for(let i=0,n=low?14:52;i<n;i++)k.person((k.r()-.5)*2*(half-1),crest,-16-1.8*k.r(),false)
 // Ends: boards that climb with the rows, and a boarded gable over them.
 for(const s of [-1,1]){
  flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,crest+.6],[-15.41,crest]],-18.6,W)
  const e=new Face(b,s*half,0,ridge[1],s*PI/2),up=(u:number)=>under(ridge[1]+(s>0?-u:u))-.1;e.boards(W,-6.4,6.4,10.1,ridge[0]-.1,.02,low?.5:.21,up);e.boards(cream(),-6.4,6.4,10.1,ridge[0]-.1,-.16,.6,up);e.window(k,0,10.75,1.5,1,{bars:[3,2],clear:true})
  for(const [a,c] of [[eave,ridge],[tail,ridge]] as [number,number][][])b.bar(N,[s*(L+.02),a[0]-.06,a[1]],[s*(L+.02),c[0]-.02,c[1]],.07,.36)
 }
 // Three gables towards the ring. The middle one carries the clock.
 for(const [x,wide,rise] of [[-36.75,8.4,3.3],[0,12.6,5],[36.75,8.4,3.3]]){
  const q=new Face(b,x,0,eave[1]+.25),h=wide/2,v=eave[0]-.02
  gable(q,{u0:-h,u1:h,v,rise,deep:9.2,over:.45,tiles:tiles(),trim:N,wall:W,under:W,step:low?.7:.36});q.box(W,-h,h,v-.28,v+.02,-.12,.1);q.valance(W,-h,h,v-.24,.12,.42,.5,low)
  for(const s of [-1,1]){bracket(b,W,q.at(s*(h-.1),v-1.6,-.1),q.at(s*(h-1.8),v-.25,-.1),.05,low?4:7);b.pipe(P.zinc(),[q.at(s*(h+.4),v-.35,.1),q.at(s*(h+.4),v-.9,-.3),q.at(s*(h+.2),v-1.3,-.95),q.at(s*(h+.2),1.9,-.95)],.05,low?4:6)}
  if(x)q.window(k,0,v+.75,1.5,1.15,{bars:[3,2],clear:true});else dial(k,q,0,v+2.05,1.12,low,navy())
  b.bar(W,q.at(0,v+rise-.1,.46),q.at(0,v+rise+.95,.46),.08,.08)
 }
 turret(k,0,ridge[0]-.7,ridge[1],low)
 // Flag staffs start on white plinths along the rear slope.
 for(let i=0;i<16;i++){const x=(i+.5-8)*119/16;b.slab(W,x,(under(-17.2)+12.94)/2,-17.2,.17,12.94-under(-17.2)+.1,.17,'b')}
 return end()
}
// A square turret with louvres under a lead cap, and a horse for a vane.
function turret(k:Work,x:number,y:number,z:number,low:boolean){
 const {b}=k,W=white(),L=lead(),s=1.55
 for(let i=0;i<4;i++){const q=new Face(b,x+s*sin(i*PI/2),y,z+s*cos(i*PI/2),i*PI/2);q.boards(W,-s,s,0,2.3,0,.2);q.box(W,-s-.12,s+.12,2.3,2.5,-.1,.16);for(const e of [-1,1])q.box(W,e*s-(e>0?.26:0),e*s+(e<0?.26:0),2.5,4.6,-.2,.04);q.box(W,-s,s,4.35,4.62,-.2,.04);if(i%2===0)dial(k,q,0,1.2,.86,low,navy())
  for(let j=0;j<(low?5:9);j++){const v=2.55+j*(low?.36:.2);b.bar(W,q.at(-s+.26,v+.09,-.14),q.at(s-.26,v+.09,-.14),.2,.025)}q.box(W,-s-.2,s+.2,4.62,4.78,-.3,.24)}
 b.turn(L,x,z,[[2.5,y+4.78],[2.42,y+4.86],[1.5,y+5.5],[.72,y+6.5],[.3,y+7.5],[.14,y+8.3],[.0,y+8.35]],low?8:4,[0,1,0],undefined,PI/4,PI/4+2*PI)
 b.pipe(P.dark(),[[x,y+8.2,z],[x,y+10.1,z]],.035,6);b.turn(paint('zinc',0xd9b45a),x,z,[[0,y+8.62],[.16,y+8.7],[.2,y+8.82],[.16,y+8.94],[0,y+9.02]],low?6:12);for(const a of [0,PI/2])b.pipe(P.dark(),[[x-.55*cos(a),y+9.2,z-.55*sin(a)],[x+.55*cos(a),y+9.2,z+.55*sin(a)]],.02,4)
 horse((p):P3=>[x+p[0]*1.5,y+9.75+p[1]*1.5,z],(p,q,t,e)=>b.leaf(paint('zinc',0xd9b45a),p,q,t,e))
}
// A running horse in a few strokes, each a line that swells and thins. The
// same drawing is the vane on the turret and the chalk on the hill.
const strokes=[[[-.36,.30,.15],[-.15,.28,.2],[.08,.27,.18],[.24,.31,.17],[.36,.45,.11],[.44,.57,.085],[.52,.6,.075],[.61,.54,.055],[.69,.46,.03]],[[-.36,.35,.06],[-.5,.42,.055],[-.64,.37,.04],[-.76,.25,.008]],
 [[.24,.24,.1],[.36,.165,.052],[.49,.16,.036],[.58,.09,.018]],[[.18,.22,.1],[.28,.08,.05],[.2,0,.036],[.13,-.02,.016]],[[-.3,.25,.13],[-.38,.1,.062],[-.3,-.01,.04],[-.36,-.11,.018]],[[-.28,.25,.13],[-.46,.16,.055],[-.58,.045,.036],[-.7,-.02,.016]],[[.49,.62,.034],[.53,.71,.006]]]
function horse<Q>(put:(p:number[])=>Q,quad:(a:Q,b:Q,c:Q,d:Q)=>void,n=5){
 for(const s of strokes){const c=new T.CatmullRomCurve3(s.map(([x,y,w])=>new T.Vector3(x,y,w))),k=n*(s.length-1),P=c.getPoints(k),side=P.map((p,i)=>{const a=P[max(0,i-1)],e=P[min(k,i+1)],l=hypot(e.x-a.x,e.y-a.y)||1;return [-(e.y-a.y)/l*p.z/2,(e.x-a.x)/l*p.z/2]})
  for(let i=1;i<=k;i++)quad(put([P[i-1].x-side[i-1][0],P[i-1].y-side[i-1][1]]),put([P[i].x-side[i][0],P[i].y-side[i][1]]),put([P[i].x+side[i][0],P[i].y+side[i][1]]),put([P[i-1].x+side[i-1][0],P[i-1].y+side[i-1][1]]))}
}

// ---------------------------------------------------------------- bank
// A shoulder for families on rugs, and out of it the great bank itself: a
// steep face with a sleeper wall at its foot, a level top, a long ramp down.
const top=9.2
function bankAt(x:number,z:number){
 const shoulder=4.3*ease(-65.4,-77,z)*ease(-25,-15,x)*ease(68,52,x)*ease(-104,-90,z),wide=ease(-7,-3.2,x)*(x<27?1:max(0,1-(x-27)/28)),great=top*wide*ease(-69.6,-72.4,z)*ease(-94,-86,z)
 const h=max(shoulder,great)+.35*min(shoulder,great)*max(0,1-abs(shoulder-great)/2.2)*.5;return h>.03?h+.06*sin(x*.9+z*.4)*min(1,h):-.4
}
function pavilion(k:Work,x:number,z:number,w:number,low:boolean,turret_:boolean){
 // Two floors of white boards, a veranda below and a balcony above it.
 const {b}=k,D=7.4,f=new Face(b,x,0,z,-PI/2),W=white(),N=navy(),h=w/2,F=3.3
 for(const [q,l] of [[f,h],[f.turned(h,0,-D/2,PI/2),D/2],[f.turned(0,0,-D,PI),h],[f.turned(-h,0,-D/2,-PI/2),D/2]] as [Face,number][]){q.box(paint('brick',0x8f4f3b),-l,l,-.4,.5,-.1,.05);q.boards(W,-l,l,.5,6.5,0,low?.5:.2);for(const e of [-1,1])q.box(W,e*l-.1,e*l+.1,.5,6.5,-.05,.08);if(q!==f)for(let i=0,n=round(l/1.7);i<n;i++)for(const v of [1.25,4.35])q.window(k,-l+(i+.5)*2*l/n,v,1.15,1.35,{bars:[2,3]})}
 const n=round(w/2.6);for(let i=0;i<n;i++){const u=-h+(i+.5)*w/n;f.window(k,u,.72,1.7,2.15,{bars:[2,3],sill:false});f.window(k,u,F+.55,1.5,1.95,{bars:[2,3],sill:false})}
 // Deck, posts with brackets, balustrade, and the people who own the best view.
 f.box(paint('timber',0xa69a86),-h,h,-.3,.5,0,2.7);f.box(W,-h-.05,h+.05,F-.22,F+.02,0,2.8);f.valance(W,-h,h,F-.2,2.78,.4,.4,low);f.balustrade(W,-h,h,F+.02,2.66,.95,low);f.balustrade(W,-h,-1.2,.5,2.62,.8,low);f.balustrade(W,1.2,h,.5,2.62,.8,low)
 const p=round(w/3.4);for(let i=0;i<=p;i++){const u=-h+.1+i*(w-.2)/p;f.box(W,u-.075,u+.075,.5,6.35,2.5,2.65,'b');for(const s of [-1,1])if(i+s>=0&&i+s<=p)for(const v of [F-.25,6.3])bracket(b,W,f.at(u,v-.85,2.58),f.at(u+s*.95,v,2.58),.032,low?4:6)}
 for(let j=0;j<4;j++)f.box(paint('timber',0xa69a86),-1.15,1.15,-.3,.4-j*.13,2.7+j*.3,3+j*.3)
 hip(f,{u0:-h-.7,u1:h+.7,o0:-D-.7,o1:3.3,v:6.45,rise:3.5,tiles:tiles(),trim:W,under:W,step:low?.7:.36})
 gable(new Face(b,...f.at(0,0,3.05),-PI/2),{u0:-2.1,u1:2.1,v:6.5,rise:2,deep:3.6,over:.3,tiles:tiles(),trim:N,wall:W,step:.36})
 for(const s of [-1,1]){const c=f.at(s*(h-1.6),0,-D+1.6);b.slab(paint('brick',0x7d4b3c),c[0],9.6,c[2],.75,3.4,.95,'b');b.slab(paint('brick',0x7d4b3c),c[0],11.2,c[2],.9,.16,1.1);for(const e of [-.22,.22])b.turn(paint('stone',0xb5633f),c[0],c[2]+e,[[.13,11.28],[.1,11.75],[.13,11.8]],8)}
 if(turret_)horse(q=>f.at(q[0]*1.3,7.12+q[1]*1.3,3.12),(a,c,d,e)=>b.quad(N,a,c,d,e))
 for(let i=0,c=low?6:19;i<c;i++){const u=(k.r()-.5)*(w-1),o=.6+1.7*k.r(),q=f.at(u,0,o);k.person(q[0],i%3?F+.02:.5,q[2],false,-PI/2)}
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,313),{b,r}=k,low=m.low,land=group(m.sc),W=white(),turf=turfed('weald',{wild:.12,bare:0x857f55})
 // ---- the far end
 mound(land,turf,{x0:-27,x1:70,z0:-106,z1:-64.6,nx:low?48:130,nz:low?26:72,h:bankAt,name:'Great bank'})
 // Sleepers hold the foot of the face, steps climb beside it.
 for(let j=0;j<4;j++){const y=1.7+j*.3,z=-69.35-j*.05;for(let i=0;i<13;i++)b.slab(oak(),-3.4+i*2.5+(j%2?.6:0),y,z,2.46,.28,.3,'k')}for(let i=0;i<13;i++)b.slab(oak(),-4+i*2.7,1.5,-69.1,.22,2.7,.22,'b')
 for(let i=0,n=low?14:24;i<n;i++){const z=-66.2-i*.44,x=-10.6,y=bankAt(x,z);b.slab(oak(),x,y+.02,z,2.2,.16,.3)}
 // White rails along the edge of the drop, down the ramp and round the back.
 const post=(x:number,z:number):P3=>[x,bankAt(x,z),z],line=(pts:P3[])=>{for(let i=0;i<pts.length;i++){const [x,y,z]=pts[i];b.slab(W,x,y+.55,z,.13,1.35,.13,'b');if(i)for(const h of [.5,1.08])b.bar(W,[pts[i-1][0],pts[i-1][1]+h,pts[i-1][2]],[x,y+h,z],.06,.13,false)}}
 line(Array.from({length:15},(_,i)=>post(-2.6+i*2.1,-73.3)));line(Array.from({length:18},(_,i)=>post(-2.6+i*2.9,-85.2)));line(Array.from({length:11},(_,i)=>post(28.9+i*2.2,-73.3)))
 line(Array.from({length:12},(_,i)=>post(-21+i*2.4,-91+.1*i)))
 // Red on the right, white on the left, as on any fence.
 for(const [x,c] of [[-3,0xf4f2ea],[27.3,0xc8292f]]){const y=bankAt(x,-73.1);b.pipe(W,[[x,y,-73.1],[x,y+3,-73.1]],.04,6);b.leaf(paint('canvas',c),[x+.04,y+2.95,-73.1],[x+.04,y+2.3,-73.1],[x+1.1,y+2.55,-73],[x+1.1,y+2.75,-73])}
 // Families on rugs, groups with room between them. A few stand on the top.
 const cloth=[0xb23a3a,0x2f5b86,0xe6d9b0,0x47744e,0x8b4a6c,0xd98a3a];let sat=0;for(let i=0,n=low?40:150;i<n;i++){const x=-18+80*r(),z=-68.4-19*r(),h=bankAt(x,z),g=hypot(bankAt(x+.5,z)-h,bankAt(x,z-.5)-h)*2;if(g>.75||h<.6||z<-73&&h>7||x>-7&&x<30&&z<-68.6)continue;sat++
  const y=h-.36;if(i%3===0)b.bar(paint('canvas',cloth[i%6]),[x-.9,h+.05,z+.35],[x+.9,h+.05,z+.35],1.5,.02);for(let j=0,c=2+floor(3*r());j<c;j++)k.person(x-.8+j*.62,y+bankAt(x-.8+j*.62,z)-h,z+.3*r(),true,(r()-.5)*.8)}
 for(let i=0,n=low?8:30;i<n;i++){const x=-1+27*r(),z=-75-9*r();k.person(x,bankAt(x,z),z,false,(r()-.5)*1.2)}void sat
 scoreHouse(k,low)
 // ---- the right-hand side: a low bank with people, a hedge, three pavilions
 mound(land,turf,{x0:48.6,x1:58,z0:-60,z1:58,nx:low?6:12,nz:low?40:120,h:(x,z)=>{const q=1.35*ease(49,53.6,x)*ease(57.6,55.6,x)*ease(-60,-55,z)*ease(58,52,z);return q>.02?q+.05*sin(z*.7+x):-.3},name:'Members’ bank'})
 for(let j=0;j<3;j++)for(let i=0,n=low?55:150;i<n;i++){const z=-54+i*108/n;if(abs(z+22)<1.6||abs(z-20)<1.6)continue;if(sin(i*.37+j*2)+sin(i*.11+j)+r()*1.3>.35)k.person(50.3+j*1.35,[.05,.55,1.0][j]-(j?.2:0),z+(r()-.5)*.3,j>0,-PI/2)}
 const hedges:number[][]=[];for(const [a,c] of [[-58,-45],[-27,-18],[4,14],[36,56]])hedges.push([57.4,a,57.4,c,0,2.5,1.3]);hedges.push([-24,-66.4,-46,-66.4,0,1.5,1.1],[60,-62,76,-62,0,1.8,1.2]);hedgerow(land,hedges,low)
 for(const [i,z] of [-36,-7,25].entries())pavilion(k,62.6,z,i===1?17.5:14,low,i===1)
 for(const [z0,z1] of [[-45,-36.5],[-18,-15.8],[1.8,4],[14,17.8],[32.2,36]])fence(b,[58.2,0,z0],[58.2,0,z1],1.05,'tube',low)
 downs(land,low);sussex(land,low);const root=end();root.name='Country houses';return root
}
// The board stands in a frame of white boards with a little roof, like the
// score box of a cricket ground.
export const board={x:-34.5,y:-.35,z:-69}
function scoreHouse(k:Work,low:boolean){
 const {b}=k,f=new Face(b,board.x,0,board.z+.1),W=white(),h=9.1,back=new Face(b,board.x,0,board.z-1.5,PI)
 f.boards(W,-h,h,0,2.5,.1,.2);for(const s of [-1,1]){f.box(W,s*h-.32,s*h+.32,0,9.1,-1.5,.55,'b');f.box(navy(),s*h-.4,s*h+.4,0,.6,-1.55,.62,'b')}back.boards(W,-h,h,0,9.1,0,.3)
 hip(f,{u0:-h-.8,u1:h+.8,o0:-2.2,o1:1.35,v:9.15,rise:1.7,tiles:tiles(),trim:W,under:W,step:low?.6:.3,flat:0});f.valance(W,-h,h,9.1,1.1,.42,.4,low);for(const s of [-1,1])for(const o of [.5])bracket(b,W,f.at(s*h,8.1,o),f.at(s*(h-1.2),9,o),.05)
}
// ---------------------------------------------------------------- Downs
function downs(root:T.Object3D,low:boolean){
 const from:[number,number]=[-1050,-560],to:[number,number]=[1150,-600],deep=210,wave=(u:number)=>.5+.26*sin(u*7.1+3.3)+.15*sin(u*16.3+3.7)+.07*sin(u*37+2)
 const h=(u:number,v:number)=>{const R=(76+42*wave(u))*ease(0,.1,u)*ease(1,.9,u),t=v**1.25;return R*(1-(1-t)**1.7)*(1-.1*sin(u*90+v*2)*(1-v)*v*1.5)}
 range(root,{from,to,deep,h,foot:-6,murk:2,k:7,low,name:'South Downs',size:low?[1024,128]:[2048,256],paint(c,w,H){
  const r=(n=>()=>(n=n*16807%2147483647)/2147483647)(91),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#707f4a');g.addColorStop(.5,'#5c7038');g.addColorStop(1,'#48592c');c.fillStyle=g;c.fillRect(0,0,w,H)
  // Corn and pasture on the lower slopes, open sheep walk above them.
  for(let i=0;i<120;i++){const x=r()*w,y=H*(.5+.5*r()),a=w*(.012+.03*r()),e=H*(.06+.12*r());c.fillStyle=['#94854c','#55692f','#7d7a40','#4d6229','#9c8f58','#435723'][floor(6*r())];c.globalAlpha=.75;c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y+e*.1);c.lineTo(x+a*.94,y+e);c.lineTo(x-a*.05,y+e*.9);c.fill();c.globalAlpha=1;c.strokeStyle='#2c3a1c';c.lineWidth=1.3;c.stroke()}
  for(let i=0;i<60;i++){const x=r()*w,y=H*(.3+.6*r()*r()+.1),n=10+20*r();c.fillStyle='#2a3a1d';for(let j=0;j<n;j++){c.beginPath();c.arc(x+(r()-.5)*w*.035,y+(r()-.5)*H*.1,1.4+2.6*r(),0,7);c.fill()}}
  for(let i=0;i<9;i++){c.strokeStyle='rgba(200,194,172,.5)';c.lineWidth=1.2;c.beginPath();let x=r()*w,y=H*.85;c.moveTo(x,y);while(y>H*.06){x+=(r()-.5)*26;y-=H*.09;c.lineTo(x,y)}c.stroke()}}})
 // The horse lies on the slope, cut down to the chalk.
 const size=128,u0=.642,v0=.36,L=hypot(to[0]-from[0],to[1]-from[1]),dx=(to[0]-from[0])/L,dz=(to[1]-from[1])/L,at=(u:number,v:number):P3=>[from[0]+dx*L*u+dz*deep*v,-6+h(u,v)+.9,from[1]+dz*L*u-dx*deep*v+1.2],p:number[]=[]
 horse(q=>at(u0+q[0]*size/L,v0+q[1]*.74),(a,c,d,e)=>p.push(...a,...c,...d,...a,...d,...e),low?3:7)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const chalk=new T.Mesh(g,new T.MeshBasicMaterial({color:0xd9dccf,side:T.DoubleSide,fog:false}));chalk.name='Chalk horse';chalk.frustumCulled=false;chalk.userData.noShadow=true;root.add(chalk)
}
const oakAt=(x:number,z:number,h:number,w=.95)=>({kind:'olive' as const,x,z,h,w:h*.42*w,yaw:x*1.7,tint:.82+.2*sin(x+z)**2})
export const hickstead:Setting={
 roofs:{1:{build:stand,way:'white',open:shade,full:.8}},build,
 fair:{open:[false,false,true,false],clear:[50,24,30,30],halls:2,shops:3,rows:[{kind:'olive',h:19,gap:16,off:36,sides:[1]}],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(h&&z<-60&&z>-150&&x>-110&&x<100)&&!(z<-62&&z>-560&&x>-40&&x<20-z*.62&&h<1&&hypot(x,z)<330),plants:[oakAt(-52,-84,20),oakAt(-43,-103,23,1.1),oakAt(-66,-112,19),oakAt(101,-92,22,1.1),oakAt(92,-66,19),oakAt(84,-44,21),oakAt(82,-15,18),oakAt(86,14,22),oakAt(80,44,19),oakAt(58,-126,15),oakAt(-14,-150,13),oakAt(112,166,21,1.1),oakAt(126,150,18),oakAt(-2,158,19,1.05),oakAt(-14,176,22),oakAt(-104,196,20,1.1),oakAt(-72,222,18),oakAt(-122,214,22),oakAt(30,196,20),oakAt(86,200,22)]}
}
void along;void structure
