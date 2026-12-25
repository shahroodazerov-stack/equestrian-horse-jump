// What people have put beside the way, or left there: gates, boats, groynes, rails, a stack of logs. Each is built once,
// where the table of rooms.ts says, and all of a room are one mesh. A thing is built along x, the way he rides, and
// z points away from him; nought is the place that the table names.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {noise,smooth,type Relief} from '../wild-relief'
import {rand} from '../mesh'
import {blades,hull,limb,log,mix3,put,stone,tone,turned} from './place-kit'
import {lantern} from './places-far'
import {placeProp} from './props'
import {wayOf} from './progress'
import {creekAt,creekTop,hides,sightsOf,type Room} from './rooms'

type Q=()=>number
type Lay={k:Kit,q:Q,low:boolean,at:(x:number,z:number)=>number,land:string}
const {sin,cos,PI,abs,min,max}=Math
const grey:C=[.30,.27,.225],silver:C=[.40,.375,.33],weed:C=[.055,.085,.022],tar:C=[.045,.040,.036],red:C=[.56,.085,.030],ink:C=[.030,.027,.025],rust:C=[.17,.075,.035],rope:C=[.36,.29,.18]
const builds:Record<string,(o:Lay)=>void>={
 // Two rows of oak piles with planks between them, that once held the beach. The sea has taken every third.
 groyne:({k,q,at,low})=>{
  let was:P|undefined;for(let i=0;i<13;i++){const z=.3+i*1.28,h=(1.45-.055*i)*(.55+.7*q()),x=.10*(q()-.5),y=at(x,z);if(q()<.13&&i){was=undefined;continue}
   const top:P=[x+.10*(q()-.5),y+h,z+.05*(q()-.5)];limb(k,[[x,y-.4,z],[x+.02,y+h*.5,z],top],.135+.03*q(),.10+.03*q(),low?5:9,mix3(grey,silver,q()),.16,L.boards,false);k.box(x,y+.10,z,.31,.34,.31,L.plain,weed,q(),.9)
   if(was)for(const f of [.22,.50,.76])if(q()<.72){const e=min(h,was[1]-at(0,was[2]))*f;k.beam([x+.13,at(0,was[2])+e+.05*(q()-.5),was[2]-.1],[x+.13,y+e+.06*(q()-.5),z+.1],.055,L.boards,mix3(grey,weed,f<.3?.6:.1),.24)}was=top}
 },
 // Oak ribs in the sand, black where the tide reaches and silver above. She came ashore in a January that nobody remembers.
 wreck:({k,q,at,low})=>{
  const long=15.5,n=13,rib=(u:number)=>{const f=max(.05,1-abs(u)**2.4);return {w:2.55*f**.55,h:(2.35+.7*abs(u)**2)*(.62+.38*f)}}
  for(let i=0;i<=n;i++){const u=i/n*2-1,x=u*long/2,{w,h}=rib(u*.93);for(const e of [-1,1]){if(q()<.12)continue;const stay=(e<0?.92:.62)*(.62+.5*q()),pts:P[]=[],y=at(x,e*w)-.55;for(let j=0;j<=(low?4:7);j++){const v=j/(low?4:7)*stay;pts.push([x+.10*sin(v*3+i),y+h*v*1.25,e*w*(.52+.62*sin(min(1,v*1.05)*1.75)*.9)+.35])}limb(k,pts,.155,.085,low?5:8,mix3(tar,silver,.25+.55*q()),.18,L.boards)
    // The foot of it is green.
    if(!low)k.box(pts[1][0],y+.62,pts[1][2],.30,.30,.26,L.plain,weed,q()*2,.8)}}
  for(const e of [-1,1])for(let s=0;s<(e<0?3:2);s++){let last:P|undefined;const v=.24+.20*s;for(let i=0;i<=n;i++){const u=i/n*2-1,{w,h}=rib(u*.93),x=u*long/2,p:P=[x,at(x,e*w)-.55+h*v*1.25,e*w*(.52+.62*sin(v*1.05*1.75)*.9)+.35+e*.12];if(last&&q()<.80)k.beam(last,p,.055,L.boards,mix3(tar,grey,.3+.5*q()),.30);last=p}}
  // Stem and stern, and the keelson that shows through the sand.
  limb(k,[[long/2-.2,at(long/2,0)-.4,.35],[long/2+.55,at(long/2,0)+1.4,.35],[long/2+1.0,at(long/2,0)+3.1,.35]],.21,.13,low?6:9,mix3(tar,silver,.5),.14,L.boards);limb(k,[[-long/2+.1,at(-long/2,0)-.3,.35],[-long/2-.25,at(-long/2,0)+1.9,.35]],.22,.16,low?6:9,mix3(tar,silver,.35),.14,L.boards)
  for(let i=0;i<5;i++){const x=-5.2+2.5*i;if(q()<.75)k.beam([x-1.05,at(x,0)+.06+.1*q(),.35],[x+1.05,at(x,0)+.10,.35],.30,L.boards,mix3(tar,grey,.5),.20)}
  for(let i=0;i<4;i++){const x=-6+12*q(),z=-1.6+4*q();k.beam([x,at(x,z)+.05,z],[x+1.4+q(),at(x+1.6,z)+.10+.25*q(),z+.7*(q()-.5)],.20,L.boards,mix3(grey,silver,q()),.045)}
 },
 // A fishing boat on the mud: she leans on her bilge until the water comes back.
 boat:({k,q,at,low})=>{const c=([[.030,.10,.17],[.030,.13,.075],[.30,.045,.028]] as C[])[Math.floor(q()*3)];put(k,0,at(0,0)+.10,0,.05,1,o=>{const n=new Kit();hull(n,7.6,2.7,1.15,.62,c,[.40,.36,.28],[.50,.46,.38],low,{stern:.72,strakes:1});
   n.box(.7,1.55,0,1.9,1.05,1.45,L.boards,[.56,.55,.50]);n.box(.7,2.12,0,2.15,.09,1.75,L.boards,c);for(const e of [-1,1]){n.box(.7,1.72,e*.735,1.35,.42,.03,L.plain,[.05,.07,.08])}n.box(1.66,1.72,0,.03,.42,1.0,L.plain,[.05,.07,.08]);limb(n,[[-.6,1.0,0],[-.6,5.2,0]],.055,.03,low?5:8,[.42,.30,.16],.02);n.beam([-.6,2.3,0],[-3.1,2.9,0],.06,L.boards,[.42,.30,.16]);for(const e of [-1,1])n.beam([-.6,5.0,0],[-.2,1.15,e*1.15],.012,L.plain,ink);n.beam([-.6,5.1,0],[3.5,1.75,0],.012,L.plain,ink);n.box(0,.42,0,6.3,.10,.10,L.plain,[.20,.05,.03])
   for(let i=0;i<3;i++)n.box(-2.2+.5*i,1.02+.05*i,.5*(q()-.5),.45,.32,.42,L.wicker,[.24,.17,.09],q())
   for(let i=0;i<n.p.length;i+=3){const t=.20,y=n.p[i+1],z=n.p[i+2];n.p[i+1]=y*cos(t)-z*sin(t);n.p[i+2]=y*sin(t)+z*cos(t);const b=n.n[i+1],d=n.n[i+2];n.n[i+1]=b*cos(t)-d*sin(t);n.n[i+2]=b*sin(t)+d*cos(t)}o.p.push(...n.p);o.n.push(...n.n);o.m.push(...n.m);o.c.push(...n.c)})
  // Her warp runs to an iron ring on a post.
  const y=at(5.6,-1.0);limb(k,[[5.6,y-.4,-1.0],[5.65,y+.95,-1.0]],.10,.085,low?5:8,grey,.1,L.boards,true);let last:P=[3.6,at(3.6,0)+1.5,0];for(let i=1;i<=8;i++){const u=i/8,e:P=[3.6+2.03*u,(at(3.6,0)+1.5)*(1-u)+(y+.75)*u-1.1*u*(1-u),-1.0*u];k.beam(last,e,.022,L.plain,rope);last=e}},
 dinghy:({k,q,at,low})=>{const c=([[.62,.60,.54],[.045,.16,.22],[.40,.28,.12]] as C[])[Math.floor(q()*3)];put(k,0,at(0,0)-.04,0,0,1,o=>{hull(o,3.9,1.55,.58,.26,c,[.36,.25,.13],[.42,.30,.16],low,{stern:.66,strakes:1});for(const x of [-1.0,.15,1.1])o.box(x,.40,0,.26,.045,1.28,L.boards,[.40,.29,.16]);for(const e of [-1,1])o.beam([-1.5,.60,e*.30],[1.4,.64,e*.12],.045,L.boards,[.46,.33,.18])},.09);let last:P=[1.9,at(1.9,0)+.72,0];for(let i=1;i<=6;i++){const u=i/6,x=1.9+2.6*u,z=-.5*u,e:P=[x,max(at(x,z)+.03,last[1]-.2),z];k.beam(last,e,.016,L.plain,rope);last=e}},
 // Lobster pots that dry in a heap, a coil of rope, two buoys.
 pots:({k,q,at,low})=>{for(let i=0;i<(low?4:9);i++){const x=-1.6+(i%4)*.92+.1*q(),z=.35+(i%2)*.62,y=at(x,z)+(i>5?.46:0)+.02;put(k,x,y,z,.3*(q()-.5),1,o=>{o.box(0,.05,0,.80,.05,.50,L.boards,grey);for(let j=0;j<=3;j++){const X=-.38+.253*j;for(let e=0;e<6;e++){const a=e/6*PI,b=(e+1)/6*PI;o.beam([X,.06+.36*sin(a),.24*cos(a)],[X,.06+.36*sin(b),.24*cos(b)],.022,L.plain,[.30,.20,.10])}}for(let e=1;e<6;e++){const a=e/6*PI;o.beam([-.39,.06+.36*sin(a),.24*cos(a)],[.39,.06+.36*sin(a),.24*cos(a)],.016,L.plain,[.05,.12,.16])}})}
  for(const [x,z,c] of [[2.3,.5,[.62,.15,.02]],[2.65,.9,[.62,.60,.54]]] as const){const y=at(x,z);turned(k,x,z,[[.02,y],[.16,y+.10],[.19,y+.26],[.13,y+.42],[.03,y+.50]],low?6:10,L.plain,c as C)}},
 // Planks on piles that run out over the mud to where the boats lie.
 jetty:({k,q,at,low})=>{const Y=at(0,0)+.42;for(let i=0;i<5;i++)for(const e of [-.55,.55]){const z=.3+i*1.45,y=at(e,z);limb(k,[[e,min(y,Y)-.7,z],[e+.03*(q()-.5),Y+(i%2?.12:.75)*(e>0?1:.4),z]],.085,.075,low?5:8,mix3(tar,grey,.6),.1,L.boards,true)}for(let i=0;i<(low?14:27);i++){const w=low?.46:.235;if(q()<.05)continue;k.box(.02*(q()-.5),Y+.012*(q()-.5),.35+i*w,1.32+.07*q(),.045,w*.88,L.boards,mix3(grey,silver,q()),.03*(q()-.5))}for(const e of [-.5,.5])k.beam([e,Y-.09,.2],[e,Y-.09,6.5],.10,L.boards,tar,.12)},
 // Trunks from the last thinning, sawn to one length, with a peg on each side.
 logs:({k,q,at,low})=>{const r=.24,rows=[6,5,4,2],n=low?6:11;let y=at(0,1.4)+r*.75;for(const [j,m] of rows.entries()){for(let i=0;i<m;i++){const z=.35+r+j*r+i*r*2.06,R=r*(.82+.25*q()),x=.18*(q()-.5);log(k,[-2.5+x,y+.01*q(),z],[2.5+x,y+.01*q(),z],R,n,mix3([.20,.145,.095],[.13,.095,.065],q()))}y+=r*1.74}for(const x of [-1.9,1.9])for(const z of [.12,.35+r*12.6]){const g=at(x,z);limb(k,[[x,g-.3,z],[x,g+1.25,z+.04]],.06,.05,low?4:7,grey,.1,L.boards,true)}for(let i=0;i<(low?0:16);i++){const x=-2.6+5.2*q(),z=.2*(q()-.5);k.box(x,at(x,z)+.02,z,.22,.02,.07,L.boards,[.42,.30,.17],q()*3)}},
 // A field gate that somebody has left open. It stands along the way and hangs a little.
 gate:({k,q,at,low})=>{const post=(x:number,z:number,h:number)=>{const y=at(x,z);limb(k,[[x,y-.5,z],[x+.03*(q()-.5),y+h,z]],.12,.11,low?6:9,grey,.12,L.boards,true)};post(-1.7,.35,1.55);const y=at(0,.3)+.16,sag=.10;for(const [i,h] of [.08,.32,.56,.82,1.10].entries())k.beam([-1.55,y+h,.33],[1.5,y+h-sag+.012*i,.42],.032,L.boards,mix3(grey,silver,.7),i===4?.10:.085);for(const [x,s] of [[-1.5,0],[1.45,sag]] as const)k.beam([x,y+.0-s,.37],[x,y+1.18-s,.37],.05,L.boards,grey,.09);k.beam([-1.45,y+.10,.40],[1.4,y+1.05-sag,.44],.028,L.boards,grey,.08);if(!low)for(let i=0;i<8;i++)blades(k,-1.6+3.2*q(),at(0,.35)-.03,.35+.2*(q()-.5),.42,[.14,.20,.05],q,7)},
 lantern:({k,q,at,low})=>{lantern(k,0,at(0,.6),.6,1.0+.15*q(),low);if(!low)for(let j=0;j<6;j++)blades(k,.9*(q()-.5),at(0,.6)-.04,.6+.9*(q()-.5),.34,[.12,.16,.04],q,6)},
 // Two steps of oak over a fence or a wall, and the post one holds on to.
 stile:({k,q,at,low})=>{const y=at(0,.4);k.box(0,y+.36,.35,1.05,.06,.30,L.boards,silver);k.box(0,y+.70,.62,1.05,.06,.28,L.boards,silver);for(const e of [-.40,.40]){k.box(e,y+.14,.35,.10,.46,.22,L.boards,grey);k.box(e,y+.30,.62,.10,.78,.20,L.boards,grey)}limb(k,[[.62,y-.4,.5],[.63,y+1.7,.5]],.075,.06,low?5:8,grey,.1,L.boards,true);void q},
 // Round bales in their nets of straw, two and one.
 bales:({k,q,at,low})=>{const n=low?9:18;for(const [x,z,up] of [[-.95,.9,0],[.95,.95,0],[.02,.95,1]] as const){const R=.78,y=at(x,z)+R*(up?2.62:.96),w=1.15,c:C=[.47,.335,.120],t=.05*(q()-.5);for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=(e:number,s:number):P=>[x+R*cos(e),y+R*sin(e),z+s*w/2+t*cos(e)];k.face(p(a,1),p(a,-1),p(b,-1),p(b,1),L.hay,c,.9+.2*q());for(const s of [-1,1])k.tri([x,y,z+s*w/2],s>0?p(a,1):p(b,-1),s>0?p(b,1):p(a,-1),L.hay,tone(c,.86))}}},
 // Beehives in the lavender, painted by whoever had paint.
 hives:({k,q,at,low})=>{for(let i=0;i<(low?3:6);i++){const x=-2.6+i*1.02+.12*q(),z=.45+.3*q(),y=at(x,z),c=([[.42,.50,.50],[.62,.52,.22],[.60,.57,.50],[.30,.40,.44]] as C[])[Math.floor(q()*4)];k.box(x,y+.16,z,.56,.10,.50,L.boards,grey);for(let j=0;j<2+(i%2);j++)k.box(x,y+.36+.28*j,z,.50,.265,.44,L.boards,tone(c,.9+.1*j),.02*(q()-.5));const t=y+.36+.28*(2+(i%2))-.10;k.box(x,t,z,.58,.05,.52,L.plain,[.36,.37,.37]);if(q()<.6)stone(k,x+.05,t+.02,z,.20,.11,.16,[.34,.31,.26],i,q(),0,5)}},
 // Two stone posts and what is left of the wall between them; terracotta on one.
 pillar:({k,q,at,low})=>{for(const x of [-1.5,1.5]){const y=at(x,.5);k.box(x,y+.85,.5,.62,2.0,.62,L.rubble,[.42,.34,.23]);k.box(x,y+1.90,.5,.76,.13,.76,L.stucco,[.46,.40,.30]);if(x>0)turned(k,x,.5,[[.16,y+1.96],[.27,y+2.10],[.30,y+2.34],[.22,y+2.52],[.27,y+2.60]],low?7:14,L.stucco,[.42,.17,.075])}void q}
}
// A torii: two trunks that lean in, a lintel that rises at its ends, painted red by the year of each family that gave it.
function torii(k:Kit,way:ReturnType<typeof wayOf>,r:Relief,m:number,no:number,low:boolean){
 const p:[number,number,number]=[0,0,0],q=rand(4100+no*13);way.point(m,0,p);const [cx,cv,t]=p,G=(x:number)=>{const X=cx+x*sin(t),V=cv-x*cos(t);return r.height(X,V)},base=r.height(cx,cv)
 // Local x runs across the way, from his left hand to his right.
 put(k,cx,base,-cv,PI/2-t,1,o=>{
  const n=low?8:16,half=5.95+.12*(q()-.5),old=[.10,.55,.30,.80,.05,.42,.68,.22,.5][no%9],paint=mix3(red,mix3([.40,.115,.06],[.36,.26,.19],smooth(.55,1,old)),old*.9),H=6.55+.35*q(),foot=(x:number)=>G(x)-base,shade=(u:number)=>mix3(paint,[.27,.21,.16],max(0,u))
  for(const e of [-1,1]){const y=foot(e*half),pt=(h:number):P=>[e*(half-.028*h),y+h,0];turned(o,e*half,0,[[.62,y-.4],[.62,y+.16],[.50,y+.26]],n,L.stucco,mix3([.36,.345,.305],[.15,.185,.065],.4+.4*q()),.5);limb(o,[pt(.1),pt(.62)],.345,.34,n,ink,.02,L.boards);limb(o,[pt(.6),pt(1.5),pt(3.4),pt(H-y)],.325,.285,n,shade(.25*old),.03,L.boards)
   turned(o,e*(half-.028*H),0,[[.33,H-.30],[.37,H-.24],[.37,H-.06],[.30,H]],n,L.boards,ink,.4)
   // The names of those who gave it run down the back of each post, cut in and blackened.
   if(!low)for(let i=0;i<9;i++)o.box(e*(half-.06),y+2.05+i*.26,.315,.15,.15,.02,L.plain,ink,0,.8)}
  const y1=5.72,a=half-.028*y1;o.beam([-a-.95,y1,0],[a+.95,y1,0],.23,L.boards,shade(.2*old),.42);for(const e of [-1,1])for(const f of [-1,1])o.box(e*(a+.30*f),y1+.02,0,.10,.30,.34,L.boards,ink)
  const seg=low?8:22,w=half+1.25,curve=(u:number)=>.46*abs(u)**2.6,bar=(y0:number,h:number,d:number,s:number,c:C)=>{for(let i=0;i<seg;i++){const u=i/seg*2-1,v=(i+1)/seg*2-1;o.beam([u*w*s,H+y0+curve(u),0],[v*w*s,H+y0+curve(v),0],d,L.boards,c,h)}};bar(.19,.38,.40,.95,shade(.15*old));bar(.55,.34,.52,1,shade(.05));bar(.78,.13,.74,1.03,ink)
  o.box(0,y1+.62,0,.46,.86,.15,L.boards,ink);o.box(0,y1+.62,-.085,.32,.72,.02,L.plain,[.46,.33,.10]);
  // Moss on the roof beam of the old ones; a rope of straw with paper on the first.
  if(!low&&old>.5)for(let i=0;i<14;i++){const u=q()*2-1;stone(o,u*w*.95,H+.82+curve(u),.12*(q()-.5),.35+.4*q(),.09,.40,[.075,.105,.022],i,q(),0,5)}
  if(!no){let last:P=[-a,y1-.55,.0];for(let i=1;i<=16;i++){const u=i/16*2-1,e:P=[u*a,y1-.55-.0*(1-u*u),-.0];o.beam(last,e,.11,L.plain,[.42,.33,.17],.13);last=e;if(i%3===0)for(let j=0;j<3;j++)o.box(e[0]+(j%2?.06:-.06),e[1]-.18-.13*j,0,.15,.14,.012,L.plain,[.66,.65,.61])}}
 })
}
// Everything of one room as one mesh, but for the props, which have their own.
export function raiseThings(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,clock:T.IUniform<number>,low:boolean){
 const way=wayOf(r),k=new Kit(),q=rand(5200+no*71),p:[number,number,number]=[0,0,0],sights=sightsOf(r.c),seen=(x:number,v:number,w:number)=>sights.every(s=>!hides(s,x,v,w))
 for(const [what,m,off,turn=0,size=1] of o.things??[]){
  way.point(m,off,p);const [x,v,t]=p,e=off<0?-1:1,ox=sin(t)*e,oz=cos(t)*e,a=Math.atan2(ox,oz)+turn,y=r.height(x,v),c=cos(a),s=sin(a),z=-v
  put(k,x,y,z,a,size,l=>builds[what]({k:l,q,low,land:r.c.land!,at:(X,Z)=>(r.height(x+(X*c+Z*s)*size,-(z+(Z*c-X*s)*size))-y)/size}))
 }
 for(const [i,m] of (o.gates??[]).entries())torii(k,way,r,m,i,low)
 for(const [what,hand,off,a=o.from,b=o.to] of o.line??[]){if(what==='hedge'||what==='dry')continue;for(const side of hand?[hand]:[-1,1])lineOf_(k,r,way,what,side,off,a,b,clear,seen,q,low,no,o)}
 if(o.creek)creek(root,r,o,no,clock,low)
 if(!k.p.length)return
 const g=k.geometry();g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Things beside the way '+no;e.castShadow=e.receiveShadow=true;e.userData.far=low?130:260;root.add(e)
}
function lineOf_(k:Kit,r:Relief,way:ReturnType<typeof wayOf>,what:string,side:number,off:number,a:number,b:number,clear:(x:number,v:number)=>number,seen:(x:number,v:number,w:number)=>boolean,q:Q,low:boolean,no:number,o:Room){
 const p:[number,number,number]=[0,0,0],at=(m:number,d=0):P|undefined=>{way.point(m,side*(off+d+(what==='rushes'?0:.45*(noise(m*.06,side*3+no)-.5))),p);return clear(p[0],p[1])<4.85||!seen(p[0],p[1],.2)?undefined:[p[0],r.height(p[0],p[1]),-p[1]]}
 if(what==='split'){let was:P|undefined;const gap=2.9;for(let m=a;m<b;m+=gap){const e=at(m);if(e){const t=mix3(grey,silver,q());limb(k,[[e[0],e[1]-.4,e[2]],[e[0]+.05*(q()-.5),e[1]+1.42+.12*q(),e[2]+.05*(q()-.5)]],.105,.09,low?5:8,t,.16,L.boards,true)
   // Split, not sawn: each rail is thick at one end and has a bend of its own. One in ten has come down.
   if(was)for(const h of [.38,.80,1.20]){const down=q()<.06,u=was,c:P[]=[];for(let i=0;i<=3;i++){const s=i/3;c.push([u[0]+(e[0]-u[0])*(s*1.08-.04)+.03*(q()-.5),u[1]+(e[1]-u[1])*s+h*(down?1-.85*s:1)+.035*(q()-.5),u[2]+(e[2]-u[2])*(s*1.08-.04)+.03*(q()-.5)])}limb(k,c,.066+.02*q(),.050+.02*q(),low?4:6,mix3(grey,silver,q()),.22,L.boards,true)}}was=e}}
 // Pales of split chestnut on two wires. The sand has come over them in one place and left them in the next.
 else if(what==='sand'){const step=low?.24:.125;let was:P|undefined;for(let m=a,i=0;m<b;m+=step,i++){const e=at(m);if(!e){was=undefined;continue}const deep=.95*smooth(.42,.72,noise(m*.085+no*3,side*5)),h=1.16-deep+.10*(q()-.5),lean=.34*(noise(m*.11,side*2+7)-.5)+.07*(q()-.5),t=side*Math.sin(p[2]),u=side*Math.cos(p[2]);if(h>.12&&q()>.05){const x=e[0],z=e[2],y=e[1],w=.018+.012*q(),dx=Math.cos(p[2]),dz=-Math.sin(p[2]),c=tone(mix3(silver,grey,q()),1.05),T_=(s:number,d:number,H:number):P=>[x+dx*s+(t*(d+lean*H)),y-.12*(H<.1?1:0)+H,z+dz*s+(u*(d+lean*H))];k.face(T_(-w,-.012,0),T_(w,-.012,0),T_(w*.9,-.012,h),T_(-w*.9,-.012,h),L.boards,c,.8+.4*q());if(!low){k.face(T_(w,-.012,0),T_(w,.014,0),T_(w*.9,.014,h),T_(w*.9,-.012,h),L.boards,c,.6);k.face(T_(w,.014,0),T_(-w,.014,0),T_(-w*.9,.014,h),T_(w*.9,.014,h),L.boards,c,.8)}}
   if(i%Math.round(1.9/step)===0){if(h>.3)limb(k,[[e[0]+t*.05,e[1]-.3,e[2]+u*.05],[e[0]+t*(.05+lean*1.3),e[1]+h+.18,e[2]+u*(.05+lean*1.3)]],.052,.045,low?4:7,grey,.12,L.boards,true);if(was&&h>.3)for(const f of [.30,.82])k.beam([was[0],was[1]+f*h,was[2]],[e[0]+t*lean*f*h,e[1]+f*h,e[2]+u*lean*f*h],.010,L.plain,rust);was=e}}}
 // Old posts with a rope that nobody has tightened.
 else if(what==='posts'){let was:P|undefined;for(let m=a;m<b;m+=3.4+.5*q()){const e=at(m);if(e){const h=1.0+.25*q();limb(k,[[e[0],e[1]-.4,e[2]],[e[0]+.14*(q()-.5),e[1]+h,e[2]+.14*(q()-.5)]],.075,.065,low?5:8,mix3(grey,silver,q()),.14,L.boards,true);const u:P=[e[0],e[1]+h-.14,e[2]];if(was){let l=was;for(let i=1;i<=6;i++){const s=i/6,d:P=[was[0]+(u[0]-was[0])*s,was[1]+(u[1]-was[1])*s-.9*s*(1-s),was[2]+(u[2]-was[2])*s];k.beam(l,d,.026,L.plain,rope);l=d}}was=u}else was=undefined}}
 // Rushes along the edge of the water, in clumps as wide as a door, brown at the tips.
 else for(let m=a;m<b;m+=low?1.5:.5){if(o.creek){const [c,h]=creekAt(o,m);off=c-h-.35}const thick=smooth(.42,.62,noise(m*.12+no,side*3));if(thick<=0)continue;for(let c=0,n=low?1:2;c<n;c++){const e=at(m+.4*q(),.8*(q()-.5));if(!e)continue;for(let i=0,many=Math.round((low?6:12)*thick);i<many;i++){const h=(.65+.65*q())*(.6+.4*thick),b=q()*6.283,l=h*(.10+.30*q()),w=.008+.007*q(),x=e[0]+.5*(q()-.5),z=e[2]+.5*(q()-.5),y=e[1]-.06,X=x+l*Math.cos(b),Z=z+l*Math.sin(b),s=[-w*Math.sin(b),w*Math.cos(b)],t=mix3([.10,.17,.040],[.30,.25,.10],q()*q());k.tri([x-s[0],y,z-s[1]],[x+s[0],y,z+s[1]],[X,y+h,Z],L.plain,t,[0,0],[0,0],[0,0],.6+.7*q());if(q()<.22)k.beam([X-l*.12*Math.cos(b),y+h*.86,Z-l*.12*Math.sin(b)],[X,y+h*1.02,Z],.020,L.plain,[.13,.075,.035])}}}
}
// The water of a creek or a burn, and the stones in its bed.
function creek(root:T.Object3D,r:Relief,o:Room,no:number,clock:T.IUniform<number>,low:boolean){
 const way=wayOf(r),c=o.creek!,p:[number,number,number]=[0,0,0],pos:number[]=[],uv:number[]=[],index:number[]=[],sea=r.c.land==='shore',q=rand(700+no),cols=6;let j=0,run=0
 for(let m=o.from+2;m<o.to-2;m+=1.2,run+=1.2){const [mid,half]=creekAt(o,m),y=creekTop(r.c,way,o,m),end=Math.min(1,(m-o.from)/8,(o.to-m)/8);for(let i=0;i<=cols;i++){const u=i/cols*2-1;way.point(m,c.side*(mid+u*(half+1.5)*Math.max(.05,end)),p);pos.push(p[0],y,-p[1]);uv.push(run,u*(half+1.5))}if(j)for(let i=1;i<=cols;i++){const a=j*(cols+1)+i;index.push(a-cols-2,a-cols-1,a-1,a-1,a-cols-1,a)}j++}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setIndex(index);g.computeBoundingSphere()
 const key=sea?'sea':'burn',mat=new T.MeshStandardMaterial({color:new T.Color().setRGB(...(sea?[.115,.112,.082]:[.050,.066,.052]) as [number,number,number]),roughness:sea?.10:.14,metalness:0,transparent:true,opacity:sea?.90:.74,side:T.DoubleSide,name:'Creek'})
 mat.onBeforeCompile=s=>{s.uniforms.creekClock=clock;s.vertexShader='varying vec2 run_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrun_=uv;')
   s.fragmentShader=`varying vec2 run_;uniform float creekClock;float cn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
    float wave_(vec2 q){float t=creekClock*${sea?'.25':'1.7'};return cn(vec2(q.x*${sea?'1.6':'2.1'}+t,q.y*${sea?'2.2':'5.3'}))*.55+cn(vec2(q.x*${sea?'4.7':'5.9'}+t*1.6,q.y*${sea?'5.1':'9.7'}+3.))*.30+cn(q*13.+vec2(t*2.,0.))*.15;}\n`+s.fragmentShader
    .replace('#include <normal_fragment_maps>',`{float e=.06,a=wave_(run_),b=wave_(run_+vec2(e,0.)),c=wave_(run_+vec2(0.,e));vec3 N=normalize(vec3((a-b)/e*${sea?'.030':'.10'},1.,(a-c)/e*${sea?'.030':'.10'}));normal=normalize((viewMatrix*vec4(N,0.)).xyz);}`)
    .replace('#include <map_fragment>',`{float w=wave_(run_*vec2(.7,1.3)+9.);${sea?'':'float foam=smoothstep(.66,.80,w)*smoothstep(.40,.62,cn(vec2(run_.x*.35,run_.y*.9)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.64),foam*.8);diffuseColor.a=max(diffuseColor.a,foam);'}}`)}
 mat.customProgramCacheKey=()=>'creek '+key
 const e=new T.Mesh(g,mat);e.name='Creek '+no;e.receiveShadow=true;e.renderOrder=1;e.userData.far=low?160:300;root.add(e)
 for(let i=0,n=low?Math.round(c.stones*.4):c.stones;i<n;i++){const m=o.from+5+(o.to-o.from-10)*q(),[mid,half]=creekAt(o,m),d=mid+(q()+q()-1)*(half+1.0),s=.28+.75*q()*q();way.point(m,c.side*d,p);placeProp(root,'boulder',p[0],Math.max(r.height(p[0],p[1]),creekTop(r.c,way,o,m)-.40)-.20*s,-p[1],q()*6.283,{size:[s,s*(.6+.3*q()),s],dye:[.72,1.0,1.18]})}
}
