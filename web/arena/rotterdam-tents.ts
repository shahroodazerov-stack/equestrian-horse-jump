// The canvas of the week in the Kralingse Bos. Along the south side stands the long tent on two floors, seventy metres of it, with
// tables upstairs and down, a second one closes the ring on the east, and on the west the pagodas of the traders and an open stand of black
// seats lead up to the big screen. White cloth over frames of aluminium, hired and set up in ten days: every bay hangs a little differently.
import * as T from 'three'
import type {Body,P3} from './body'
import {Face,membrane} from './joinery'
import {petals} from './labaule-boxes'
import type {Cloths} from './rotterdam-cloth'
import {C,D,south,southYaw,west,westYaw} from './rotterdam-plan'
import {frame,open,pagoda,parasol} from './real/tent'
import {black,galv} from './real/tiers'
import {stamp,type At} from './real/works'
import type {Stage} from './real/stage'
import type {Kit} from './rome-timber'
import {paint} from './surfaces'

const {PI,abs,cos,floor,hypot,max,min,round,sin}=Math
const WHITE=0xf3f3ef,ANTHRACITE=0x3b3f44
const alloy=()=>paint('zinc',0xd9dcdc),cloth_=()=>paint('canvas',WHITE),slate=()=>paint('timber',0x54565a)
const plum=new T.Color(.34,.13,.56),aubergine=new T.Color(.21,.07,.43)
type Room={chairs:At[],tables:At[]}
// A pair of curtains tied back to their post: they start wide under the beam, are gathered at a third of the height and fall open again.
function drape(f:Face,u:number,way:number,v0:number,v1:number,o:number,wide:number,r:()=>number,low:boolean){
 const h=v1-v0,tie=.40+.05*r(),n=low?2:5,k=.90+.12*r(),line:readonly [number,number,number][]=[[0,wide*.42,.02],[.18,wide*.26,.05],[tie,.10,.0],[tie+.16,wide*.30,.05],[tie+.34,wide*.68,.06],[1,wide,.01]]
 for(let j=1;j<(low?6:6);j+=1){const [a,wa,da]=line[j-1],[c,wc,dc]=line[j];for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,q=k*(i%2?.86:1.04);f.b.hue=[q,q,q*1.005];const P=(e:number,w:number,d:number,y:number):P3=>f.at(u+way*w*e,v0+h*y,o+d*(floor(e*n+.5)%2?1:-1));f.b.leaf(cloth_(),P(s,wa,da,a),P(t,wa,da,a),P(t,wc,dc,c),P(s,wc,dc,c))}}
 f.b.hue=undefined
}
// Barrier rails of thin white tube, panel by panel, one of them never quite in line.
function barrier(f:Face,u0:number,u1:number,v:number,o:number,r:()=>number,low:boolean,h=1.1){
 const {b}=f,m=paint('steel',0xdfe2e2),n=max(1,round((u1-u0)/2.45));for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n+.03,c=u0+(u1-u0)*(i+1)/n-.03,q=o+.03*(r()-.5);for(const y of [.10,h])b.bar(m,f.at(a,v+y,q),f.at(c,v+y,q),.042,.036);for(const u of [a,c])b.bar(m,f.at(u,v,q),f.at(u,v+h,q),.042,.042,false)
  const k=low?5:19;for(let j=1;j<k;j++){const u=a+(c-a)*j/k,w=low?.034:.011;b.leaf(m,f.at(u-w,v+.10,q),f.at(u+w,v+.10,q),f.at(u+w,v+h,q),f.at(u-w,v+h,q))}}
}
// The tent on two floors. f looks at the ring, its front is o = 0; `n` bays of `bay` metres from u0 on.
function*lodge(k:Kit,cloth:Cloths,room:Room,f:Face,u0:number,n:number,bay:number,deep:number,o:{upper:number,eave:number,rise:number,ink:string,shift:number,full:number,blank?:readonly number[]}){
 const {b,r,low}=k,L=n*bay,u1=u0+L,{upper:U,eave:E}=o,m=cloth_(),t=alloy(),person=(u:number,v:number,q:number,sit:boolean,turn=0)=>{const p=f.at(u,v,q);k.person(p[0],p[1],p[2],sit,f.yaw+turn+(r()-.5)*.8)}
 // The roof with its rafters and the posts all the way down, a gutter of cloth between the bays.
 const c=f.at((u0+u1)/2,0,-deep/2),T=frame(b,c[0],0,c[2],f.yaw,L,deep,{low,r,h:E,rise:o.rise,bay,open:'fk'});void T
 f.box(t,u0,u1,E-.10,E+.12,.0,.14,'');
 // Boards on the ground, black as slate, and the floor above with a dark side downwards.
 f.box(slate(),u0,u1,0,.12,-deep,.05,'b');b.quad(paint('timber',0x9d968b),f.at(u0,U,.02),f.at(u1,U,.02),f.at(u1,U,-deep),f.at(u0,U,-deep),f.way(1,0));b.quad(paint('render',0x57585a),f.at(u0,U-.42,-deep),f.at(u1,U-.42,-deep),f.at(u1,U-.42,0),f.at(u0,U-.42,0),f.way(1,0))
 for(let i=0;i<=n*2;i++)if(!low||i%2===0){const u=u0+L*i/n/2;b.bar(t,f.at(min(u1-.06,max(u0+.06,u)),U-.5,-.1),f.at(min(u1-.06,max(u0+.06,u)),U-.5,-deep+.1),.12,.2)}
 // White cloth hangs before the edge of the floor, and on it the band with the names.
 for(let i=0;i<n;i++){const a=u0+bay*i,q=.93+.08*r();b.hue=[q,q,q];b.quad(m,f.at(a+.02,U-1.02,.05),f.at(a+bay-.02,U-1.02,.05),f.at(a+bay-.02,U+.06,.05),f.at(a+.02,U+.06,.05),f.way(1,0));b.hue=undefined;const s=.02*(r()-.5),h=1.02;cloth.quad(f.at(a+.09,U-.92+s,.085),f.at(a+bay-.09,U-.92-s,.085),f.at(a+bay-.09,U-.92+h-s,.085),f.at(a+.09,U-.92+h+s,.085),o.ink,o.shift+i*bay)}
 yield
 // Posts in front take the weight of the upper floor, with a foot of steel. Curtains on both sides of every one of them, on both floors.
 for(let i=0;i<=n;i++){const u=i===0?u0+.09:i===n?u1-.09:u0+bay*i;f.box(t,u-.11,u+.11,0,E,-.02,.12,'b');f.box(galv(),u-.24,u+.24,0,.03,-.2,.34,'b');for(const s of [-1,1])if(i+(s-1)/2>=0&&i+(s-1)/2<n&&!o.blank?.includes(i+(s-1)/2)){drape(f,u+s*.10,s,U+.04,E-.08,-.06,.78+.2*r(),r,low);if(!low||i%2)drape(f,u+s*.10,s,.14,U-.98,-.06,.66+.2*r(),r,low)}}
 for(let i=0;i<n;i++)if(!o.blank?.includes(i))barrier(f,u0+bay*i+.13,u0+bay*(i+1)-.13,U,-.10,r,low);else{const a=u0+bay*i+.1;for(let j=0;j<4;j++){const q=.93+.09*r();b.hue=[q,q,q];f.sheet(m,a+(bay-.2)*j/4,.1,a+(bay-.2)*(j+1)/4-.02,E,-.02)}b.hue=undefined}
 // Rooms: a wall of cloth nine metres in, dim above and dark below, with a bar and lamps before it.
 {const q=-min(deep-.5,9.2);b.quad(paint('render',0x8d8c88),f.at(u0,U,q),f.at(u1,U,q),f.at(u1,E+.4,q),f.at(u0,E+.4,q),f.way(1,0));b.quad(paint('render',0x3f3d3c),f.at(u0,0,q),f.at(u1,0,q),f.at(u1,U-.4,q),f.at(u0,U-.4,q),f.way(1,0))
  for(let i=0;i<n;i++){const u=u0+bay*(i+.5);if(r()<.5)f.box(paint('fibre',[0x2d2b45,0xd9d2c4,0x23282c][floor(3*r())]),u-1.4*r()-.5,u+1.2,U+1.0,U+2.4,q+.02,q+.08,'k');if(r()<.45)f.box(paint('timber',0x6b5a48),u-1.9,u+1.9,.12,1.24,q+1.3,q+1.9,'b')}
  // The back towards the wood is closed.
  for(let i=0;i<n;i++){const a=u0+bay*i,w=.88+.1*r();b.hue=[w,w,w];b.quad(m,f.at(a+bay,0,-deep-.02),f.at(a,0,-deep-.02),f.at(a,E,-deep-.02),f.at(a+bay,E,-deep-.02),f.way(1,0))}b.hue=undefined}
 // Both ends: cloth in lanes of two metres and a half, windows drawn on it, and the gable.
 for(const s of [-1,1]){const g=f.turned(s<0?u0:u1,0,-deep/2,s*PI/2),w=deep/2,N=round(deep/2.5);for(let j=0;j<N;j++){const a=-w+deep*j/N,q=.92+.09*r();b.hue=[q,q,q];g.sheet(m,a+.01,0,a+deep/N-.01,E,.03);if(!low)g.box(t,a-.04,a+.04,0,E,.0,.06,'kb')}b.hue=undefined;b.leaf(t,g.at(-w-.3,E,.05),g.at(w+.3,E,.05),g.at(w+.3,E+.12,.05),g.at(-w-.3,E+.12,.05));b.tri(m,g.at(-w-.3,E+.02,.05),g.at(w+.3,E+.02,.05),g.at(0,E+o.rise,.05));b.tri(m,g.at(w+.3,E+.02,.04),g.at(-w-.3,E+.02,.04),g.at(0,E+o.rise,.04))
  for(const v of low?[]:[1.0,U+.9])for(let j=0;j<N;j+=2){const a=-w+deep*(j+.5)/N;g.box(paint('glass',0x59666c),a-.8,a+.8,v,v+1.3,.03,.045,'k')}}
 yield
 // Tables with white cloths upstairs in two rows, dark ones below, and whoever has been asked: they stand at the rail when somebody rides for the house.
 for(let i=0;i<n;i++){if(o.blank?.includes(i))continue;const a=u0+bay*i;for(const [v,rows] of [[U,[-2.0,-4.7]],[.12,[-1.7,-4.4]]] as const)for(const q of rows)for(const s of [.27,.73]){if(low&&q<-3)continue;const u=a+bay*s+.3*(r()-.5),w=q+.3*(r()-.5),p=f.at(u,v,w);room.tables.push([p[0],v,p[2],0,1]);for(let e=0;e<4;e++){const x=e*PI/2+.5+.5*r(),du=.86*sin(x),dq=.86*cos(x);if(!low||e%2)room.chairs.push([...f.at(u+du,v,w+dq),f.yaw+x+PI+.2*(r()-.5)]);if(r()<o.full*(q<-3?.26:.44))person(u+du,v,w+dq,true,x+PI)}}
  const g=low?5:15;for(let j=0;j<g;j++)if(r()<o.full)person(a+.45+(bay-.9)*(j+.2+.6*r())/g,U,-.42-(r()<.68?.25*r():.4+.9*r()),false);for(let j=0;j<(low?1:4);j++)if(r()<o.full)person(a+.5+(bay-1)*r(),.12,-.5-1.0*r(),false)}
}
// A young birch in a square black tub: a white stem, thin as a wrist, and leaves that never keep still.
export function birch(k:Kit,x:number,z:number,h:number,y=0){
 const {b,l,r,low}=k,m=paint('timber',0xcfcac0),lean=.16*(r()-.5),turn=.16*(r()-.5),P=(s:number):P3=>[x+lean*h*s*s*.6,y+.5+h*s,z+turn*h*s*s*.6];b.slab(paint('fibre',0x26282a),x,y+.27,z,.62,.54,.62,'b');b.quad(paint('render',0x3a2e22),[x-.3,y+.5,z+.3],[x+.3,y+.5,z+.3],[x+.3,y+.5,z-.3],[x-.3,y+.5,z-.3])
 b.pipe(m,[P(0),P(.3),P(.62),P(1)],.034,low?3:6,.012);const n=low?18:120;for(let i=0;i<n;i++){const s=.30+.70*(i/n),q=P(s),a=i*2.4+r(),R=(.62*(1-s)+.16)*(.5+.8*r()),e:P3=[q[0]+R*cos(a),q[1]+.12+.28*R*r(),q[2]+R*sin(a)];if(!low&&i%4===0)b.pipe(m,[q,e],.010,3);l.card(i%2?'birchT':'birchS',e[0],e[1]-.1,e[2],low?.60:.27,low?.60:.27,{yaw:6.3*r(),pitch:.7*(r()-.5),sway:.5,ao:.8+.3*r()})}
}
// Leaves that hang over the edge of a dark tub, for the terraces: grasses, hostas, or petunias in violet.
export function tub(k:Kit,x:number,y:number,z:number,w:number,what:'grass'|'violet'|'box'|'pink'|'white',size=.46){
 const {b,l,r,low}=k;b.slab(paint('fibre',0x25282a),x,y+size*.42,z,w,size*.84,size,'b');const Y=y+size*.84;if(what==='grass'){for(let i=0,n=max(1,round(w/.42));i<n;i++)l.tuft('sedge',x-w/2+w*(i+.5)/n,Y-.05,z,.70,.66+.2*r(),low?2:7)}
 else if(what==='box')l.dome('box',[x,Y+.10,z],[w*.55,.34,size*.6],low?5:16,.20,{from:-.3,shade:.45});else{const t=what==='violet'?[plum,aubergine,plum]:what==='pink'?[petals.deep,petals.pink,petals.deep]:[petals.white,petals.white,petals.violet];l.dome('geranium',[x,Y-.02,z],[w*.55,.2,size*.62],low?3:7,.22,{from:-.3,shade:.4});l.dome('petunias',[x,Y+.02,z],[w*.6,.26,size*.72],low?4:round(14+22*w),.15,{from:-.4,bloom:true,tints:t,shade:.65})}
}
export function*tents(k:Kit,cloth:Cloths,stage:Stage,low:boolean){
 const {b,r,l,person}=k,look={low,r},room:Room={chairs:[],tables:[]},F=new Face(b,C[0],0,C[1],southYaw),dark={...look,c:ANTHRACITE}
 // ---- the south side
 yield*lodge(k,cloth,room,F.turned(0,0,-4.2,0),1.7,14,5,15,{upper:3.7,eave:6.5,rise:2.35,ink:'band',shift:.3,full:.86});yield
 for(let i=0;i<14;i++){const u=1.7+5*(i+.5)+.5*(r()-.5),p=south(u,-2.75+.3*(r()-.5));parasol(b,p[0],0,p[1],{...dark,size:1.95,h:2.72,shut:i===9});const q=F.at(u,0,-2.75);room.tables.push([q[0],0,q[2]]);for(let e=0;e<4;e++){const a=e*PI/2+.8*r(),s=F.at(u+.85*sin(a),0,-2.75+.85*cos(a));room.chairs.push([s[0],0,s[2],southYaw+a+PI]);if(r()<.5)person(s[0],0,s[2],true,southYaw+a+PI)}}
 for(let i=0;i<=14;i++)if(i%2===1||r()<.3){const [x,z]=south(1.9+5*i+.5*(r()-.5),-2.2-.4*r());birch(k,x,z,3.3+1.2*r())}
 for(let i=0;i<(low?22:96);i++){const [x,z]=south(2.5+69*r(),-1.05-.8*r()*r());person(x,0,z,false,southYaw+.7*(r()-.5))}
 // Violet petunias in long troughs stand along the back of the boards.
 for(let u=3;u<90;u+=2.6+1.8*r())if(r()<(low?.35:.62)){const f=F.turned(u,0,-.55,0),p=f.at(0,0,0);b.slab(paint('fibre',0x25282a),p[0],.62,p[2],.95,.26,.36,'b');l.dome('geranium',[p[0],.74,p[2]],[.62,.16,.34],low?3:7,.2,{from:-.3,shade:.4});l.dome('petunias',[p[0],.78,p[2]],[.66,.22,.36],low?3:10,.18,{from:-.4,bloom:true,tints:[plum,aubergine,plum],shade:.65})}
 yield
 // The veranda beyond it, on one floor, with an open front.
 {const a=72.6,n=4,w=4.6,c=F.at(a+n*w/2,0,-4.6-4.5),f=frame(b,c[0],0,c[2],southYaw,n*w,9,{...look,h:2.95,rise:1.85,bay:w,open:'f'});for(const s of [-1,1]){const g=f.turned(s*n*w/2,0,0,s*PI/2);g.sheet(cloth_(),-4.5,0,4.5,2.95,.03);b.tri(cloth_(),g.at(-4.8,2.95,.04),g.at(4.8,2.95,.04),g.at(0,4.8,.04))}
  b.quad(paint('render',0x35383a),f.at(-n*w/2,0,-4.2),f.at(n*w/2,0,-4.2),f.at(n*w/2,2.9,-4.2),f.at(-n*w/2,2.9,-4.2));for(let i=0;i<=n;i++)for(const s of [-1,1])if(i+(s-1)/2>=0&&i+(s-1)/2<n)drape(f,-n*w/2+w*i,s,.03,2.7,4.45,.7,r,low);for(let i=0;i<n;i++){const u=-n*w/2+w*(i+.5),p=f.at(u,0,6.1);if(i!==2)parasol(b,p[0],0,p[2],{...dark,size:1.85,h:2.65});for(const q of [6.1,2.4]){const e=f.at(u,0,q);room.tables.push([e[0],0,e[2]]);for(let j=0;j<4;j++){const x=j*PI/2+.8*r(),s=f.at(u+.86*sin(x),0,q+.86*cos(x));room.chairs.push([s[0],0,s[2],southYaw+x+PI]);if(r()<.55)person(s[0],0,s[2],true,southYaw+x+PI)}}}
  for(let i=0;i<(low?6:26);i++){const p=f.at(-9+18*r(),0,7.3+1.0*r());person(p[0],0,p[2],false,southYaw+.7*(r()-.5))}}
 // Flags of the show and of the firms on their own poles, along the outer lane of the tent.
 {let i=0;for(const u of [3,14.2,24.6,34,44.5,55.2,65.8,74.8,83.6])hangs(b,cloth,...south(u,-1.55),6.9+.3*r(),southYaw+.5+.5*r(),['flagN','flagG','flagO','flagN','flagW','flagD','flagG','flagN','flagO'][i++],low)}
 yield
 // ---- the east side: the tent of the town's athletes stands back behind a hedge and a terrace of black boards
 {
  const g=new Face(b,-60.5,0,49,PI/2);yield*lodge(k,cloth,room,g,0,8,5,15,{upper:3.7,eave:6.5,rise:2.35,ink:'band',shift:26,full:.74,blank:[0]})
  g.box(slate(),.4,39.6,0,.10,.05,8.0,'b');for(let i=0;i<8;i++)for(const q of [2.6,5.9]){const u=5*(i+.5)+.6*(r()-.5),w=q+.5*(r()-.5),p=g.at(u,.10,w);if(r()<.82)parasol(b,p[0],.10,p[2],{...dark,size:1.9,h:2.7,shut:r()<.08});room.tables.push([p[0],.10,p[2]]);for(let e=0;e<4;e++){const a=e*PI/2+.8*r(),s=g.at(u+.88*sin(a),.10,w+.88*cos(a));room.chairs.push([...s,g.yaw+a+PI]);if(r()<.62)person(s[0],s[1],s[2],true,g.yaw+a+PI)}}
  for(let i=0;i<(low?10:44);i++){const p=g.at(1+38*r(),.10,7.0+.8*r());person(p[0],p[1],p[2],false,g.yaw+.6*(r()-.5))}
  // White cloth closes the gap to the stand, with the way of the waiters in it.
  for(let i=0;i<3;i++)g.turned(-1.9-3.0*i,0,-1.2+.4*i,.05*i).box(cloth_(),-1.45,1.45,0,2.6,0,.05,'b')
 }
 yield
 yield*westSide(k,cloth,room,low);yield
 stamp(stage,'Tables of the guests',q=>{q.turn(paint('canvas',0xf0eee8),0,0,[[.58,.10],[.55,.73],[.55,.76],[0,.76]],low?7:12)},room.tables,{cast:false})
 stamp(stage,'Chairs of the guests',q=>{const m=paint('fibre',0xe9e8e4),s=paint('steel',0x9ea4a6);q.slab(m,0,.45,.01,.43,.035,.42,'');q.slab(m,0,.69,-.205,.42,.40,.03,'');for(const u of [-.18,.18])for(const e of [-.17,.17])q.bar(s,[u*1.12,0,e*1.15],[u,.44,e],.022,.022,false)},room.chairs,{cast:false})
}
// A flag that hangs along its pole from an arm, a little twisted by the wind.
export function hangs(b:Body,cloth:Cloths,x:number,z:number,h:number,yaw:number,what:string,low:boolean){
 b.pipe(paint('fibre',0xe9eae8),[[x,0,z],[x+.05,h,z]],.042,low?4:7,.028);const f=new Face(b,x,0,z,yaw),w=.95,L=3.1,n=low?1:3,P=(u:number,s:number):P3=>f.at(.07+w*u,h-.12-L*(1-s),.13*sin(3.1*(1-s)+.6)*u*(1.2-s)+.05*sin(6*s)*u);b.pipe(paint('fibre',0xe9eae8),[f.at(0,h-.08,0),f.at(.07+w,h-.08,0)],.016,3)
 for(let j=0;j<n;j++){const s=j/n,t=(j+1)/n;b.leaf(paint('fibre',{flagN:0x142a4a,flagG:0x1f3d3a,flagO:0xee7a22,flagW:0xe8e9e6,flagD:0x0d6a4a}[what]??WHITE),P(0,s),P(1,s),P(1,t),P(0,t))}
 cloth.quad(...([[0,0],[1,0],[1,1],[0,1]] as const).map(([u,s])=>{const p=P(u,s),e=f.way(0,0,.025);return [p[0]+e[0],p[1],p[2]+e[2]] as P3}) as [P3,P3,P3,P3],what);cloth.quad(...([[1,0],[0,0],[0,1],[1,1]] as const).map(([u,s])=>{const p=P(u,s),e=f.way(0,0,-.025);return [p[0]+e[0],p[1],p[2]+e[2]] as P3}) as [P3,P3,P3,P3],what)
}
export const screenAt={u:32.2,o:-6.2,y:5.05,w:7.3,h:4.05} as const
// The west side, from the corner by the veranda to the gate: traders, the screen, the stand without a roof, more white cloth.
function*westSide(k:Kit,cloth:Cloths,room:Room,low:boolean){
 const {b,r,person}=k,look={low,r},F=new Face(b,D[0],0,D[1],westYaw),put=(u:number,o:number):P3=>F.at(u,0,o)
 // Five pagodas of five metres that share their posts, the counters open to the lane.
 for(let i=0;i<5;i++){const p=put(4.6+5.05*i,-9.4-.15*r());pagoda(b,p[0],0,p[2],westYaw+.01*(r()-.5),5,{...look,h:2.5,peak:.66,walls:i%2?'kr':'kl',curtains:true});const f=F.turned(4.6+5.05*i,0,-9.4,0);f.box(paint('timber',[0x3a3f44,0x8a6a48,0xe6e4de,0x3a3f44,0x7a2830][i]),-1.8,1.7,0,1.05,.9,1.4,'b');b.quad(paint('render',0x4b4c4d),f.at(-2.4,0,-2.3),f.at(2.4,0,-2.3),f.at(2.4,2.3,-2.3),f.at(-2.4,2.3,-2.3));for(let j=0;j<(low?1:4);j++){const q=f.at(-1.9+3.8*r(),0,r()<.4?.3:2.2+1.6*r());person(q[0],0,q[2],false,westYaw+(r()<.5?PI:0)+r()-.5)}
  if(i===1||i===3){const q=f.at(0,0,4.6);parasol(b,q[0],0,q[2],{...look,c:i===1?0xb02a2c:ANTHRACITE,size:1.6});for(let e=0;e<3;e++){const s=f.at(.8*sin(e*2.1),0,4.6+.8*cos(e*2.1));room.chairs.push([s[0],0,s[2],westYaw+e*2.1+PI]);person(s[0],0,s[2],true,westYaw+e*2.1+PI)}room.tables.push([q[0],0,q[2]])}}
 yield
 // The screen hangs in a frame of navy cloth on a lattice, a generator hums behind it.
 {const {u,o,y,w,h}=screenAt,f=F.turned(u,0,o,.10),W=w/2,cl=(u0:number,u1:number,v0:number,v1:number,what:string,at=0)=>cloth.quad(f.at(u0,v0,.06),f.at(u1,v0,.06),f.at(u1,v1,.06),f.at(u0,v1,.06),what,at),t=galv()
  f.box(black(),-W-.05,W+.05,y-h/2-.05,y+h/2+.05,-.5,-.02,'');cl(-W-.72,W+.72,y+h/2+.02,y+h/2+1.42,'top');cl(-W-.72,W+.72,1.3,y-h/2-.04,'plain');for(const s of [-1,1]){cl(s*(W+.37)-.35,s*(W+.37)+.35,y-h/2-.04,y+h/2+.02,'plain');for(const q of [-.2,-1.5])for(const e of [-.25,.25])b.pipe(t,[f.at(s*(W+.4)+e,0,q),f.at(s*(W+.4)+e,y+h/2+1.3,q)],.03,low?3:5);if(!low)for(let v=.3;v<y+h/2+1;v+=.62)b.bar(t,f.at(s*(W+.4)-.25,v,-.2),f.at(s*(W+.4)+.25,v+.62,-.2),.02,.02,false)}
  f.box(paint('canvas',0x1b1f23),-W-.72,W+.72,0,1.3,-1.6,.02,'b');f.box(paint('steel',0xd8dad6),-1.8,1.2,0,1.7,-4.4,-2.9,'b');b.quad(paint('canvas',0x15233a),f.at(W+.72,1.3,-.03),f.at(-W-.72,1.3,-.03),f.at(-W-.72,y+h/2+1.42,-.03),f.at(W+.72,y+h/2+1.42,-.03))}
 yield
 // Six rows of black shells on a scaffold, no roof, and the band with the name of the cup behind the last of them.
 {const u0=37.6,n=6,wide=2.55,rows=6,back=-3.4,f=F.turned(u0,0,back,0),m=paint('fibre',0x24272a),t=galv(),y0=.75,rise=.30,run=.76,W=n*wide
  for(let j=0;j<rows;j++){const o=-run*j,v=y0+rise*j;f.box(paint('zinc',0xb9bdbd),0,W,v-.05,v,o-run,o,'');if(!low||j===0)f.box(paint('render',0x2b2e30),0,W,v-rise+.0,v-.05,o-.02,o,'k');for(let i=0;i<(low?14:30);i++){const s=.28+(W-.56)*i/((low?14:30)-1);if(abs(s-W/2)<.55)continue;f.box(m,s-.21,s+.21,v+.38,v+.42,o-.60,o-.20,'b');f.box(m,s-.21,s+.21,v+.42,v+.78,o-.64,o-.60,'b');if(r()<.80){const p=f.at(s,v,o-.40);k.person(p[0],p[1],p[2],true,westYaw+.4*(r()-.5))}}}
  const top=y0+rise*(rows-1),o=-run*rows;for(let i=0;i<=n;i++)for(let j=0;j<=3;j++){const q=-run*rows*j/3,h=y0+rise*rows*j/3;b.pipe(t,[f.at(wide*i,0,q),f.at(wide*i,j===3?top+2.1:h-.1,q)],.026,low?3:5)}for(let i=0;i<n;i++)if(!low)for(const v of [.2])b.bar(t,f.at(wide*i,v,o),f.at(wide*(i+1),v+1.8,o),.026,.026,false)
  for(let i=0;i<n;i++)cloth.quad(f.at(wide*i+.03,top+1.12,o+.05),f.at(wide*(i+1)-.03,top+1.12,o+.05),f.at(wide*(i+1)-.03,top+1.92,o+.05),f.at(wide*i+.03,top+1.92,o+.05),'nation',i*wide*1.1);b.quad(paint('canvas',0x131c2c),f.at(W,top,o-.01),f.at(0,top,o-.01),f.at(0,top+1.95,o-.01),f.at(W,top+1.95,o-.01));b.quad(paint('canvas',0x1c2126),f.at(0,.1,.02),f.at(W,.1,.02),f.at(W,y0-.05,.02),f.at(0,y0-.05,.02))
  for(const s of [0,W]){for(let j=0;j<rows;j++)b.bar(t,f.at(s,y0+rise*j+1.0,-run*j),f.at(s,y0+rise*(j+1)+1.0,-run*(j+1)),.032,.032,false)}}
 yield
 // The corner before the gate: two small tents of the stewards, a hut for the camera on a scaffold, chairs left over.
 {const p=put(54.6,-8.6);pagoda(b,p[0],0,p[2],westYaw+.3,4,{...look,h:2.4,walls:'kl'});const q=put(1.2,-3.6),g=new Face(b,q[0],0,q[2],westYaw+.5),t=galv();for(const s of [-1,1])for(const e of [-1,1])b.pipe(t,[g.at(s*1.0,0,e*1.0),g.at(s*1.0,3.4,e*1.0)],.026,low?3:5);g.box(paint('timber',0x9b8a70),-1.05,1.05,2.3,2.36,-1.05,1.05,'');for(const v of [2.85,3.38])for(const e of [-1,1]){b.bar(t,g.at(-1,v,e),g.at(1,v,e),.03,.03,false);b.bar(t,g.at(e,v,-1),g.at(e,v,1),.03,.03,false)}
  const c=g.at(-.3,2.36,-.2);person(c[0],c[1],c[2],false,westYaw+.5);b.pipe(black(),[g.at(.1,2.36,.35),g.at(.1,3.75,.35)],.045,5);g.box(black(),-.05,.28,3.72,4.06,-.15,.75,'')}
 {let i=0;for(const [u,o] of [[2.4,-2.6],[11.5,-5.2],[20,-3.0],[27.0,-3.6],[37.0,-2.3],[44.6,-8.6],[52.9,-2.5]] as const){const p=put(u,o);hangs(b,cloth,p[0],p[2],6.7+.4*r(),westYaw+.4+.6*r(),['flagN','flagD','flagG','flagO','flagW','flagN','flagG'][i++],low)}}
 // Who has not found a seat stands along the lane.
 for(let i=0;i<(low?16:74);i++){const p=put(1.5+34*r(),-1.3-1.6*r()*r());person(p[0],0,p[2],false,westYaw+.8*(r()-.5))}
 for(let i=0;i<(low?6:22);i++){const p=put(4+50*r(),-3.6-3*r());person(p[0],0,p[2],false,westYaw+6.3*r())}
}
void open;void hypot;void membrane;void cos
