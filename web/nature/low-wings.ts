// The quiet side of a fence. A course builder puts one great thing beside a
// fence and something low on the other side, or a hedge that runs away from it,
// or an old wall. Nothing here is taller than a child, but for the runs.
import {Kit,L,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {hedge,round_,soft,type Wing,type Site} from './wings'
import {stack} from './fence-wood'
import {H} from './crafted'
import {limb,mix3,stone,turned,blades,tone,wheel,log,grey,fresh,oak,lime,moss,straw,iron} from './place-kit'

const {sin,cos,PI,max,min}=Math,tau=2*PI
const many=(s:Site,rich:number,plain:number)=>s.low?plain:rich
// A trunk that came down in a storm and was left: a scan of one that did (web/nature/props.ts), and what the forester has left beside it.
export const felled=(_t?:C,_green?:C,long=5.6):Wing=>s=>s.lay(.75+long/2,-.35,.32+.3*s.q(),p=>{p('fallen',0,0,s.q()<.5?0:PI,{size:long/3.7,up:-.10});p('stump',-long*.5-.1,.95,s.q()*6,{size:1.15,up:-.04});if(s.q()<.6)p('axe',-long*.5-.06,1.0,.8,{up:.40,tip:2.42});p('fallen',.9,1.35,1.1,{size:.42})})
// Stones the plough has brought up, one of them as large as a sheep.
export const boulders=(_t?:C):Wing=>s=>{for(const [x,z,e,u] of [[1.5,-.2,1.15,-.14],[3.1,.35,.68,-.10],[2.35,.95,.36,-.04],[4.5,-.7,.52,-.06],[1.0,.85,.24,-.03]] as const)s.prop('boulder',x,z,s.q()*6,{size:e*(.92+.16*s.q()),up:u})
 s.put(2.4,0,0,k=>{for(const [x,z,w] of [[-.9,-.2,.8],[.7,.35,.5],[2.1,-.7,.45]] as const)for(let i=0;i<many(s,9,0);i++){const a=s.q()*tau;blades(k,x+w*cos(a),0,z+w*1.1*sin(a),.36,[.13,.18,.05],s.q,7)}})}
// A wheelbarrow that somebody has just let go of, with what was picked today.
export const barrow=(load:readonly C[]=[[.50,.035,.02],[.54,.12,.03]],t:C=[.12,.20,.17]):Wing=>s=>{s.put(1.7,.35,-.7,k=>{
 const a=(x:number,y:number,z:number):P=>[x,y,z];for(const e of [-1,1]){k.beam(a(-1.15,.62,e*.34),a(.95,.36,e*.16),.075,L.boards,fresh);k.beam(a(-.45,.0,e*.32),a(-.38,.52,e*.30),.07,L.boards,oak);k.face(a(-.62,.55,e*.36),a(.55,.48,e*.24),a(.72,.98,e*.36),a(-.80,.98,e*.50),L.boards,t);k.face(a(.55,.48,e*.23),a(-.62,.55,e*.35),a(-.80,.98,e*.49),a(.72,.98,e*.35),L.boards,tone(t,.6))}
 k.face(a(.55,.48,.24),a(.55,.48,-.24),a(.72,.98,-.36),a(.72,.98,.36),L.boards,t);k.face(a(-.62,.55,.36),a(.55,.48,.24),a(.55,.48,-.24),a(-.62,.55,-.36),L.boards,oak);k.face(a(-.74,.86,.44),a(.66,.86,.33),a(.66,.86,-.33),a(-.74,.86,-.44),L.plain,[.10,.06,.03])
 wheel(k,.95,.33,0,.33,oak,{low:s.low,spokes:8})
});const kind=load[0][1]>.45?'basket-lemons':load[0][1]>.2?'basket-pomegranates':'basket-apples';s.lay(1.7,.35,-.7,p=>{p(kind,-.36,0,.1,{up:1.16});p(kind,.30,.02,-.15,{up:1.16})});s.lay(3.2,.15,.5,p=>{p(kind,0,0);p('basket',.62,.35,.6);p('crate',-.60,.42,.2)})}
// Milk churns on their stand at the lane, one has fallen off.
export const churns=(_t?:C):Wing=>s=>{s.put(1.75,-.15,.2,k=>{for(let i=0;i<4;i++)k.box(0,.44,(i-1.5)*.21,1.9+.03*(i%2),.05,.195,L.boards,grey,0,.86+.08*i);for(const a of [-.8,.8]){for(const b of [-.3,.3])k.box(a,.18,b,.12,.52,.12,L.boards,grey);k.box(a,.38,0,.10,.09,.80,L.boards,grey,0,.8)}})
 s.lay(1.75,-.15,.2,p=>{const up=.602;p('churn',-.75,.10,.4,{up});p('churn',-.12,-.14,2.2,{up});p('churn',.62,.08,1.1,{up});p('pail',.25,.26,.5,{up})});s.lay(3.25,.7,1.2,p=>{p('churn',0,0,0,{tip:1.571,up:.20});p('tub',.75,-.55,.3)})}
// Tall grass in clumps, as a gardener lets it stand through the winter: straw, plumes, a green heart.
export const reeds=(t:C=[.42,.33,.15],plume:C=[.56,.46,.32],green:C=[.13,.17,.05],h=1.75):Wing=>s=>{for(const [x,z,e] of [[.95,-.1,.82],[2.1,-.55,1],[3.0,.25,.70],[4.3,-.7,.92]] as const)s.put(x,z,s.q()*6,k=>{
 // Leaves that rise from one root and bow outwards under their own weight, a few broken over, and stalks with a feathery head that all lean with the wind.
 const n=many(s,240,70),wide=s.low?1.7:1
 for(let i=0;i<n;i++){
  const a=i*2.39996+.5*s.q(),u=s.q(),r=.26*Math.sqrt(s.q())*e,l=h*e*(.46+.50*s.q()),o=l*(.10+.62*u*u),w=wide*(.0045+.0055*s.q()),turn=a+(s.q()-.5)*2.4,broke=s.q()<.07,c=i%5<3?tone(t,.55+.6*s.q()):tone(green,.75+.7*s.q())
  const at=(v:number,b:number):P=>{const y=broke&&v>.5?l*(.5-(v-.5)*.55):l*v*(1-.26*u*v),q=r+o*v**2.1+(broke&&v>.5?(v-.5)*l*.7:0);return [q*cos(a)-b*w*sin(turn),y-(v?0:.1),q*sin(a)+b*w*cos(turn)]}
  k.face(at(0,-1),at(0,1),at(.40,1.1),at(.40,-1.1),L.plain,c,.62);k.face(at(.40,-1.1),at(.40,1.1),at(.74,.8),at(.74,-.8),L.plain,c,.9);k.tri(at(.74,-.8),at(.74,.8),at(1,0),L.plain,c,[0,0],[0,0],[0,0],1.12)
 }
 for(let i=0,m=many(s,34,12);i<m;i++){
  const a=i*2.39996+1,r=.20*Math.sqrt(s.q())*e,l=h*e*(.86+.26*s.q()),o=l*(.05+.20*s.q()),w=.0045*wide,c=tone(t,.8+.3*s.q()),b=tone(plume,.72+.55*s.q()),long=(.24+.14*s.q())*e,W=long*.21
  const foot:P=[r*cos(a),-.1,r*sin(a)],neck:P=[(r+o)*cos(a)+.04,l*.86,(r+o)*sin(a)],tip:P=[neck[0]+.10+.45*long*cos(a)*.5,neck[1]+long*.92,neck[2]+.45*long*sin(a)*.5]
  k.face([foot[0]-w,foot[1],foot[2]],[foot[0]+w,foot[1],foot[2]],[neck[0]+w,neck[1]+.03,neck[2]],[neck[0]-w,neck[1]+.03,neck[2]],L.plain,c)
  for(const f of s.low?[a]:[a,a+PI/2]){const p=(x:number,v:number):P=>[neck[0]+(tip[0]-neck[0])*v+x*W*cos(f),neck[1]+(tip[1]-neck[1])*v,neck[2]+(tip[2]-neck[2])*v+x*W*sin(f)];k.tri(p(0,0),p(1,.42),p(0,1),L.plume,b,[0,0],[1,.42],[0,1]);k.tri(p(0,0),p(0,1),p(-1,.42),L.plume,b,[0,0],[0,1],[-1,.42])}
 }
})}
// A trough hewn from one stone or one trunk, water to the brim, and the bucket beside it.
// A trough hewn out of one block: walls as thick as a hand, a rim that many throats have worn down in the middle, chips
// where buckets have struck it, green where it runs over. The water stands a hand under the rim, with a few leaves on it.
const dead:readonly C[]=[[.36,.12,.02],[.30,.19,.03],[.22,.07,.025]]
const hewn=(k:Kit,s:Site,t:C,leaves:boolean)=>{
 const A=1.25,B=.47,r=.085,o=s.q()*50,edge:[number,number,number,number][]=[],arc=(cx:number,cz:number,a0:number)=>{for(let i=0;i<4;i++){const a=a0+i/4*PI/2;edge.push([cx+r*cos(a),cz+r*sin(a),cos(a),sin(a)])}}
 const side=(x0:number,z0:number,x1:number,z1:number,n:number,nx:number,nz:number)=>{for(let i=0;i<n;i++)edge.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,nx,nz])}
 side(A,-B+r,A,B-r,5,1,0);arc(A-r,B-r,0);side(A-r,B,-A+r,B,17,0,1);arc(-A+r,B-r,PI/2);side(-A,B-r,-A,-B+r,5,-1,0);arc(-A+r,-B+r,PI);side(-A+r,-B,A-r,-B,17,0,-1);arc(A-r,-B+r,PI*1.5)
 const rows:readonly (readonly [number,number,number])[]=[[-.10,.09,0],[-.030,.105,0],[-.006,.16,0],[.004,.40,0],[.010,.64,.3],[.004,.725,1],[-.022,.752,1],[-.080,.758,1],[-.145,.748,1],[-.170,.715,.8],[-.178,.50,0]],m=edge.length,from=k.p.length/3
 const at=(i:number,j:number):P=>{const [x,z,nx,nz]=edge[(i+m)%m],[e,y,w]=rows[j],worn=.030*Math.exp(-((x/.55)**2))*Math.abs(nz),chip=max(0,noise(x*5.3+o,z*5.3)-.66)*(j>4&&j<8?.22:0),q=e+.012*(noise(x*4+o,z*4+y*5)-.5)-chip;return [x+nx*q,y-w*worn-chip*.7*w+.006*(noise(x*7+o,z*7+j)-.5),z+nz*q]}
 const hue=(i:number,j:number):C=>{const [x,z,,nz]=edge[(i+m)%m],[,y]=rows[j],run=Math.exp(-(((x-.62+.05*sin(y*9))/.13)**2))*(nz>.5&&j<8?1:0),damp=max(0,min(1,(.34-y)/.26+.7*(noise(x*2.3+o,z*2+y*3)-.5))),green=max(0,min(1,run*.55+max(0,noise(x*1.9+o+9,z*2.7+y*2)-.52)*2.2+(j>8?.5:0)))
  return mix3(mix3(tone(t,.80+.42*noise(x*3.1+o,y*4+z*3)),tone(t,.42),max(damp,run*.75)),[.075,.092,.034],green*.72)}
 for(let i=0;i<m;i++)for(let j=0;j+1<rows.length;j++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),u=i*.13,v=j*.11,[p,q,x,y]=[hue(i,j),hue(i+1,j),hue(i+1,j+1),hue(i,j+1)],w=k.c.length;k.tri(b,a,d,L.stucco,p,[u+.13,v],[u,v],[u,v+.11]);k.tri(b,d,c,L.stucco,p,[u+.13,v],[u,v+.11],[u+.13,v+.11]);[q,p,y,q,y,x].forEach((h,n)=>{for(let e=0;e<3;e++)k.c[w+3*n+e]=h[e]*(k.c[w+3*n+e]/max(1e-4,p[e]))})}
 soft(k,from,.45);const X=A-.17,Z=B-.17;k.face([-X,.655,Z],[X,.655,Z],[X,.655,-Z],[-X,.655,-Z],H.glass,[.016,.020,.016])
 if(leaves)for(let i=0;i<9;i++){const x=(s.q()*2-1)*(X-.08),z=(s.q()*2-1)*(Z-.06),a=s.q()*tau,g=.032+.022*s.q(),f=(u:number,v:number):P=>[x+g*(u*cos(a)-v*sin(a)),.658+.004*Math.abs(u),z+g*(u*sin(a)+v*cos(a))],c=tone(dead[i%3],.7+.6*s.q());k.face(f(-1,.0),f(-.1,.62),f(1,.0),f(-.1,-.62),L.plain,c)}
}
export const trough=(t:C=[.40,.365,.300],l:number=L.stucco):Wing=>s=>{s.put(1.85,-.1,.16,k=>{
 if(l===L.stucco&&!k.far){hewn(k,s,t,t[0]<.42);for(const e of [-.78,.80]){k.box(e,-.02,0,.30,.25,.80,L.rubble,tone(t,.62),.04*e);blades(k,e,.0,.44,.26,[.12,.16,.045],s.q,9)}return}
 for(const e of [-1,1]){k.box(0,.42,e*.40,2.5,.66,.16,l,t);k.box(e*1.17,.42,0,.18,.66,.80,l,tone(t,.92))}k.box(0,.12,0,2.4,.12,.72,l,t);k.box(0,.64,0,2.2,.02,.66,L.plain,[.020,.028,.026]);for(const e of [-.8,.8])k.box(e,.0,0,.34,.24,1.0,L.rubble,t)});s.prop('pail',3.6,.45,.2,{size:1.1});s.prop('tub',4.2,.1,1)}
// Cordwood, two rows, an axe left in the block.
export const cordwood=(t:C=[.15,.11,.075],cut:C=[.60,.43,.24]):Wing=>s=>{s.put(1.75,-.35,-.12,k=>{
 // Poles of many sizes that rolled against each other between four stakes (the same way as in the fence of firewood). Every saw cut
 // shows its own rings about its own heart, dark in the middle, pale under the bark.
 const m=many(s,14,7),pile=stack(s.q,-1.22,1.22,-.03,many(s,.86,.80),many(s,.066,.10),many(s,.075,.06));for(const p of pile){
  const r=p.R*1.01,o=s.q()*20,skin=tone(t,.62+.75*s.q()),fresh_=tone(cut,.62+.48*s.q()),z1=.52+.16*(s.q()-.5),z0=-.52-.16*(s.q()-.5),x1=.03*(s.q()-.5),hx=.22*r*sin(o),hy=.22*r*cos(o),at=(i:number,k_:number,z:number):P=>{const a=i/m*tau,q=r*(1+.045*sin(2*a+o)+.030*sin(3*a+2.3*o)+.014*sin(7*a+o))*k_;return [p.x+(z>0?x1:0)+q*cos(a)+hx*(1-k_),max(.0,p.y)+q*sin(a)+hy*(1-k_),z]}
  const from=k.p.length/3;for(let i=0;i<m;i++){const g=.72+.5*noise(i*.9+o,o);k.face(at(i,1,z0),at(i+1,1,z0),at(i+1,1,z1),at(i,1,z1),L.boards,skin,g,[i*.05+o,o])}soft(k,from)
  const end=(z:number,s_:number,rings:readonly number[])=>{for(let i=0;i<m;i++)for(let j=0;j<rings.length;j++){
   const a=rings[j],b=rings[j+1]??0,c=tone(j?mix3(fresh_,[cut[0]*.62,cut[1]*.46,cut[2]*.36],.75):fresh_,1),put=(q:P):[number,number]=>{const X=(q[0]-p.x-hx-(z>0?x1:0))*3.6,Y=(q[1]-max(.0,p.y)-hy)*3.6;return [X*cos(o)-Y*sin(o),X*sin(o)+Y*cos(o)]},e=[at(i,a,z),at(i+1,a,z),at(i+1,b,z),at(i,b,z)];if(s_<0)e.reverse()
   k.tri(e[0],e[1],e[2],L.cut,c,put(e[0]),put(e[1]),put(e[2]));if(b)k.tri(e[0],e[2],e[3],L.cut,c,put(e[0]),put(e[2]),put(e[3]));else if(s_<0)k.tri(e[1],e[2],e[3],L.cut,c,put(e[1]),put(e[2]),put(e[3]))}}
  end(z1,1,s.low?[.97]:[.965,.50]);end(z0,-1,[.97])}
 for(const x of [-1.29,1.29])for(const z of [-.34,.34])log(k,[x,-.35,z],[x*1.03,1.0+.12*s.q(),z],.042,many(s,9,5),tone(t,1.2))});s.prop('stump',3.35,.55,.7,{size:1.2,up:-.03});s.prop('axe',3.38,.60,.8,{up:.42,tip:2.42});s.put(3.35,.55,0,k=>{for(let i=0;i<many(s,14,0);i++)k.box((s.q()-.5)*1.6,.03,(s.q()-.3)*1.3,.10+.1*s.q(),.03,.05,L.cut,cut,s.q()*3)})}
// Bales somebody has sat on: his coat and hat still lie there.
export const straws=(t:C=straw,coat:C=[.055,.085,.055]):Wing=>s=>{for(const [x,z,a,y] of [[1.25,-.1,.12,0],[2.55,.35,-.55,0]] as const)s.put(x,z,a,k=>{k.box(0,.26,0,1.25,.52,.58,L.thatch,t);for(const e of [-.3,.3])k.box(e,.26,0,.015,.535,.595,L.plain,[.30,.19,.07]);for(let i=0;i<many(s,50,0);i++){const u=(s.q()-.5)*1.25,w=s.q()<.5?1:-1;k.tri([u,.52*s.q(),w*.29],[u+.03,.52*s.q(),w*.29],[u+.2*(s.q()-.5),.5*s.q(),w*(.36+.1*s.q())],L.plain,tone(t,.8+.6*s.q()))}},{up:y});s.put(1.35,-.1,.12,k=>{k.box(.1,.55,0,.72,.06,.62,L.plain,coat);k.box(.1,.40,.31,.62,.34,.04,L.plain,tone(coat,.8));turned(k,-.34,.02,[[.21,.54],[.21,.555],[.115,.57],[.11,.68],[.02,.70]],many(s,16,9),L.thatch,[.44,.33,.16])})}
// A rowing boat turned over for the winter.
export const upturned=(t:C=[.05,.16,.27],keel:C=[.62,.60,.54]):Wing=>s=>s.put(2.5,-.1,.42,k=>{const n=many(s,18,9),m=many(s,10,6),q=(i:number,j:number):P=>{const v=2*i/n-1,w=.70*Math.pow(max(0,1-Math.abs(v)**2.4),.55),a=j/m*PI;return [2.0*v,.12+(.56-.12*v*v)*Math.pow(sin(a),.75)+.02,-w*cos(a)]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),L.siding,j===0||j===m-1?keel:tone(t,.72+.5*noise(i*.7,j*1.9)));k.beam([-1.75,.62,0],[1.75,.62,0],.07,L.boards,keel);for(const e of [-1.2,1.1])k.box(e,.05,0,.2,.2,1.5,L.boards,grey);for(const e of [-1,1])k.beam([-1.5,.12,e*.95],[1.3,.14,e*.80],.055,L.boards,fresh)})

// —— What runs away from a fence ——
// A hedge that starts low at the flag, grows, has a gap where the badgers go, and turns away from the ride.
export const hedgeRun=(t:C,o:{h?:number,long?:number,ball?:C,loose?:number}={}):Wing=>s=>{const long=o.long??8.4,h=o.h??1.55;let x=.8,z=.1,a=-.10;for(let i=0;x<long;i++){const w=1.55+.9*s.q(),e=h*(.62+.42*min(1,i/2.5)+(o.loose??.10)*(s.q()-.5));if(i!==3)s.put(x+w/2*cos(a),z+w/2*sin(a),-a,k=>{hedge(k,0,-.25,0,w+.12,e+.25,.92+.2*s.q(),tone(t,.86+.28*s.q()),s.low);if(o.ball&&i===1)round_(k,0,e+.38,0,.46,.46,.46,L.hedge,o.ball,many(s,16,9),many(s,10,6))});x+=w*cos(a);z+=w*sin(a);a-=.07+.10*s.q()}}
// Split rails laid zigzag on each other, without a nail: the fence of the frontier.
export const snake=(t:C=[.30,.265,.22],n=5):Wing=>s=>{for(let i=0;i<n;i++){const x=1.0+i*2.05,z=-.12*i*i;for(let j=0;j<5;j++)s.put(x+1.02,z-.12*i+(j%2?.02:0),(i%2?1:-1)*.46+.05*(s.q()-.5),k=>{const y=.14+j*.235;limb(k,[[-1.42,y,.03*(s.q()-.5)],[0,y-.02+.04*s.q(),0],[1.42,y,.03*(s.q()-.5)]],.085+.02*s.q(),.075,many(s,6,4),tone(t,.75+.5*s.q()),.25)})}}
// A dry stone wall, coped on edge, with the hole where the sheep have climbed over.
export const dyke=(t:C=[.27,.265,.245],l:number=L.rubble,long=8.6):Wing=>s=>{let x=.75,z=0,a=-.05;for(let i=0;x<long;i++){const w=1.25,fallen=i===3,h=fallen?.52:1.08+.10*s.q(),A=a;s.put(x+w/2*cos(a),z+w/2*sin(a),-a,k=>{k.box(0,h/2-.2,0,w+.04,h+.4,.56,l,t,0,.9+.2*s.q());if(!fallen)for(let j=0;j<many(s,7,3);j++){const n=many(s,7,3);k.box(-w/2+w*(j+.5)/n,h+.10,0,w/n*.86,.24+.06*s.q(),.50,L.stucco,tone(t,.8+.4*s.q()),.10*(s.q()-.5))}else for(let j=0;j<many(s,9,4);j++)stone(k,(s.q()-.5)*1.4,-.05,.35+.8*s.q(),.30+.2*s.q(),.20+.1*s.q(),.28,tone(t,.8+.4*s.q()),j+s.q(),s.q()*3,0,5)});x+=w*cos(A);z+=w*sin(A);a-=.055}}
// White boards between posts, as they run for miles there.
export const paddock=(t:C=[.66,.65,.60],n=4):Wing=>s=>{let x=.7,z=0,a=-.04;for(let i=0;i<n;i++){const w=2.45,A=a;s.put(x+w/2*cos(a),z+w/2*sin(a),-a,k=>{for(const y of [.42,.86,1.30])k.box(0,y,.06,w,.15,.035,L.boards,t,0,.92+.16*s.q());k.box(-w/2,.62,0,.13,1.75,.13,L.boards,t);if(i===n-1)k.box(w/2,.62,0,.13,1.75,.13,L.boards,t)});x+=w*cos(A);z+=w*sin(A);a-=.09}}
// Azaleas clipped into clouds, no two of one size.
export const clouds=(t:C=[.050,.095,.028]):Wing=>s=>{for(const [x,z,w,h,d] of [[1.1,0,1.25,.72,1.0],[2.35,-.5,1.75,1.05,1.3],[2.25,.75,.85,.44,.7],[3.95,-.35,1.45,.80,1.2],[5.3,-1.1,1.9,1.18,1.5],[5.1,.35,.9,.46,.8]] as const)s.put(x,z,s.q(),k=>round_(k,0,h*.36,0,w*.62,h*.62,d*.62,L.hedge,tone(t,.8+.45*s.q()),many(s,20,10),many(s,12,6)))}
// Rows of lavender, a sickle's cut between them, that run out into the field.
export const furrows=():Wing=>s=>{for(let i=0;i<13;i++)for(const [z,o] of [[.6,0],[-.75,.3]] as const)s.grow('lavandin',.85+i*.60+o+.10*(s.q()-.5),z-.010*i*i+.08*(s.q()-.5),.92+.34*s.q())}
// Oak piles of an old groyne, eaten by the sea, each a little shorter than the last.
export const groyne=(t:C=[.17,.145,.115]):Wing=>s=>{for(let i=0;i<many(s,15,9);i++){const u=i/many(s,15,9),h=1.95*(1-u*.75)*(.82+.3*s.q());s.put(.8+u*9.2,-.3-1.4*u*u,s.q()*3,k=>limb(k,[[0,-.6,0],[.03,h*.5,0],[.08*(s.q()-.5),h,.08*(s.q()-.5)]],.17+.04*s.q(),.12,many(s,9,5),tone(t,.75+.6*s.q()),.22))}s.put(4.2,-.62,.06,k=>{for(const [y,l] of [[.42,6.4],[.80,3.6]] as const)k.beam([-3.2,y,.0],[-3.2+l,y-.12,0],.16,L.boards,t,.22)})}
// Bamboo tied with black cord, bent a little by its own weight, ferns through it.
export const bamboo=(t:C=[.42,.35,.14],h=1.45):Wing=>s=>{for(let q=0;q<4;q++)s.put(1.75+q*1.9,-.10*q*q,.10*q,k=>{const n=many(s,15,8);for(let i=0;i<n;i++){const x=-.93+1.86*i/(n-1),e=h*(.9+.16*s.q());k.beam([x,-.1,0],[x+.03*(s.q()-.5),e,0],1.86/n*.62,L.plain,tone(t,.65+.6*s.q()))}for(const y of [.40,h-.32]){k.beam([-1,y,.06],[1,y,.06],.065,L.plain,tone(t,.9));for(let i=0;i<many(s,5,0);i++)k.box(-.8+i*.4,y,.07,.05,.11,.09,L.plain,[.02,.018,.015])}})}
export {lime}
