// What stands beside the fences of a landscape: casks, crates, bales,
// lobster pots, pumpkins, lanterns and beds of flowers, both sides of the flags.
import * as T from 'three'
import {rand} from './mesh'
import {sow,type Kind} from './flora'
import {themeOf} from '../content/country'
import {Kit,L,lathe,houseMaterial,type C,type P} from './wild-houses'
import type {Relief} from './wild-relief'
import {greatOf,landmarks,pairOf} from './nature/landmarks'
import {stalls} from './nature/stalls'
import {markLanes} from './nature/lanes'
import {dry} from './nature/ashore'
import {breadth,builtGround} from './nature/ground-steps'

const iron:C=[.055,.050,.048],oak:C=[.225,.130,.065],old:C=[.235,.205,.165],straw:C=[.50,.375,.170],rope:C=[.40,.30,.17]
type Put=(k:Kit,x:number,y:number,z:number,turn:number,r:()=>number)=>void
// Move everything a prop adds into its place.
const place=(k:Kit,x:number,y:number,z:number,turn:number,build:(k:Kit)=>void,tip=0)=>{
 const o=new Kit();build(o);const c=Math.cos(turn),s=Math.sin(turn),a=Math.cos(tip),b=Math.sin(tip);for(const [from,to,at] of [[o.p,k.p,[x,y,z]],[o.n,k.n,[0,0,0]]] as const)for(let i=0;i<from.length;i+=3){const X=from[i],Y=from[i+1]*a-from[i+2]*b,Z=from[i+1]*b+from[i+2]*a;to.push(X*c+Z*s+at[0],Y+at[1],-X*s+Z*c+at[2])}
 k.m.push(...o.m);k.c.push(...o.c)
}
const cask=(tint:C,h=.92,r=.33,lying=false):Put=>(k,x,y,z,turn)=>place(k,x,y+(lying?r:0),z,turn,o=>{
 const rows=[[.80,0],[.93,.18],[1,.40],[1,.60],[.93,.82],[.80,1]].map(([a,b])=>[a*r,b*h-(lying?h/2:0)] as [number,number]),n=16
 lathe(o,0,0,rows,n,L.planks,tint);for(const e of [.03,.20,.34,.66,.80,.95]){const w=r*(.80+.20*Math.sin(Math.min(1,Math.min(e,1-e)*2.4)*1.57))+.007,b=e*h-(lying?h/2:0);lathe(o,0,0,[[w,b],[w+.004,b+.018],[w,b+.036]],n,L.plain,iron)}
 for(const e of [0,1]){const b=(e?h-.035:.035)-(lying?h/2:0);for(let i=0;i<n;i++){const a=i/n*6.283,c=(i+1)/n*6.283,q=(w:number):P=>[r*.79*Math.sin(w),b,r*.79*Math.cos(w)];if(e)o.tri([0,b,0],q(a),q(c),L.planks,tint,[0,0],[q(a)[0],q(a)[2]],[q(c)[0],q(c)[2]],.85);else o.tri([0,b,0],q(c),q(a),L.planks,tint,[0,0],[q(c)[0],q(c)[2]],[q(a)[0],q(a)[2]],.85)}}
},lying?Math.PI/2:0)
const crate=(fill:readonly C[]|undefined,tint:C=old,w=.62,h=.36,d=.44):Put=>(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{
 for(const e of [-1,1])for(let i=0;i<3;i++){const v=.06+i*(h-.06)/3+.04;o.box(0,v,e*d/2,w,(h-.06)/3-.022,.018,L.boards,tint,0,.9+.2*r());o.box(e*w/2,v,0,.018,(h-.06)/3-.022,d,L.boards,tint,0,.9+.2*r())}for(const a of [-1,1])for(const b of [-1,1])o.box(a*(w/2-.03),h/2,b*(d/2-.03),.045,h,.045,L.boards,tint,0,.8);o.box(0,.03,0,w,.02,d,L.boards,tint,0,.6)
 if(fill)for(let i=0;i<5;i++)for(let j=0;j<4;j++){const c=fill[Math.floor(r()*fill.length)],e=.052+.012*r(),a=-w/2+.09+i*(w-.18)/4+.02*(r()-.5),b=-d/2+.08+j*(d-.16)/3+.02*(r()-.5);ball(o,a,h-.03+.03*r(),b,e,e*.94,c)}
})
const ball=(o:Kit,x:number,y:number,z:number,r:number,h:number,c:C,n=8)=>lathe(o,x,z,[[.01,y-h],[r*.72,y-h*.70],[r,y],[r*.72,y+h*.70],[.01,y+h*.96]],n,L.plain,c)
const bale=(round=false):Put=>(k,x,y,z,turn,r)=>place(k,x,y+(round?.62:0),z,turn,o=>{
 if(round){lathe(o,0,0,[[.50,-.60],[.60,-.55],[.62,-.2],[.615,.2],[.60,.55],[.50,.60]],22,L.thatch,straw);for(const e of [-1,1])for(let i=0;i<22;i++){const a=i/22*6.283,c=(i+1)/22*6.283,q=(w:number,s:number):P=>[s*Math.sin(w),e*(.60-.02*Math.sin(s*30)),s*Math.cos(w)];for(const [p,s] of [[0,.17],[.17,.34],[.34,.50]] as const)o.face(...(e>0?[q(a,p),q(a,s),q(c,s),q(c,p)]:[q(c,p),q(c,s),q(a,s),q(a,p)]) as [P,P,P,P],L.thatch,straw,p===.17?.84:1)}}
 else{o.box(0,.20,0,.98,.40,.48,L.thatch,straw,0,.94+.12*r());for(const e of [-.24,.24])o.box(e,.20,0,.012,.412,.492,L.plain,[.33,.22,.08])}
},round?Math.PI/2:0)
const pumpkin=(s:number,c:C=[.62,.175,.018]):Put=>(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{
 const n=30,m=9,v=(i:number,j:number):P=>{const a=i/n*6.283,b=j/m*3.1416,rib=1-.085*Math.abs(Math.cos(a*5)),w=Math.max(0,Math.sin(b))**.8*rib*s,h=s*.70*(1-Math.cos(b))*(1-.10*Math.exp(-((b-3.14)**2)*5))*(.96+.04*rib);return [w*Math.sin(a),h,w*Math.cos(a)]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)o.face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),L.plain,c,(.78+.30*Math.abs(Math.sin((i+.5)/n*6.283*5)))*(.93+.1*r()));o.beam([0,s*1.24,0],[s*.16,s*1.62,s*.05],s*.15,L.boards,[.14,.13,.05])
})
const sack:Put=(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{const j:C=[.40,.29,.16];lathe(o,0,0,[[.22,0],[.29,.06],[.30,.26],[.27,.46],[.15,.58],[.09,.61],[.16,.70],[.10,.71]],12,L.thatch,j,r());})
const lantern=(s=1):Put=>(k,x,y,z,turn)=>place(k,x,y,z,turn,o=>{
 const g:C=[.27,.265,.24],H=(rows:[number,number][],n:number)=>lathe(o,0,0,rows.map(([a,b])=>[a*s,b*s]),n,L.stone,g,Math.PI/n);H([[.34,-.2],[.34,.10],[.26,.16],[.16,.20]],6);H([[.13,.18],[.115,.55],[.13,.92]],10);H([[.14,.90],[.27,1.02],[.27,1.10],[.05,1.10]],6)
 for(let i=0;i<6;i++){const a=(i+.5)/6*6.283;o.box(.185*s*Math.sin(a),1.25*s,.185*s*Math.cos(a),.05*s,.31*s,.05*s,L.stone,g,a)}o.box(0,1.25*s,0,.21*s,.26*s,.21*s,L.paper,[.66,.52,.32]);H([[.05,1.37],[.40,1.40],[.43,1.45],[.27,1.55],[.10,1.63],[.07,1.67],[.11,1.75],[.07,1.84],[.01,1.92]],6)
})
const pots:Put=(k,x,y,z,turn)=>place(k,x,y,z,turn,o=>{
 const net:C=[.045,.085,.080];for(let h=0;h<1;h++){for(const e of [-.33,0,.33]){for(let i=0;i<7;i++){const a=i/7*3.1416,b=(i+1)/7*3.1416;o.beam([e,.04+.33*Math.sin(a),.24*Math.cos(a)],[e,.04+.33*Math.sin(b),.24*Math.cos(b)],.024,L.boards,[.18,.13,.08])}}for(let i=0;i<=8;i++){const a=i/8*3.1416;o.beam([-.34,.04+.33*Math.sin(a),.24*Math.cos(a)],[.34,.04+.33*Math.sin(a),.24*Math.cos(a)],.011,L.plain,net)}for(let i=0;i<14;i++){const e=-.33+.66*(i+.5)/14;for(let j=0;j<6;j++){const a=j/6*3.1416,b=(j+1)/6*3.1416;o.beam([e,.04+.325*Math.sin(a),.236*Math.cos(a)],[e+(j%2?.02:-.02),.04+.325*Math.sin(b),.236*Math.cos(b)],.007,L.plain,net)}}o.box(0,.03,0,.72,.03,.5,L.boards,[.20,.15,.10])}
})
const buoy=(c:C):Put=>(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{lathe(o,0,0,[[.02,0],[.15,.07],[.20,.20],[.17,.34],[.06,.43],[.045,.50],[.01,.52]],14,L.plain,c);lathe(o,0,0,[[.201,.17],[.204,.20],[.201,.23]],14,L.plain,[.66,.64,.58]);o.beam([0,.5,0],[.12,.74,.03],.018,L.plain,rope)},(r()-.5)*.8)
const coil:Put=(k,x,y,z,turn)=>place(k,x,y,z,turn,o=>{for(let j=0;j<4;j++)lathe(o,0,0,[[.24-.01*j,.055*j],[.285-.01*j,.0275+.055*j],[.24-.01*j,.055+.055*j],[.20-.01*j,.0275+.055*j],[.24-.01*j,.055*j]],18,L.thatch,rope)})
const boat=(c:C,l=3.3):Put=>(k,x,y,z,turn)=>place(k,x,y,z,turn,o=>{
 const n=12,m=5,q=(i:number,j:number,inner:number):P=>{const s=i/n,u=2*s-1,w=(.62*(1-Math.max(0,u)**2.4)*(1-.35*Math.max(0,-u)**2))*(1-inner*.05),t=j/m,sheer=.14*u*u+.10*Math.max(0,u);return [l*(s-.5),(.50+sheer)*t**1.25+.03+inner*.03,w*Math.sin(t*1.45)**.75]}
 for(const s of [1,-1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){const f=(e:number)=>[q(i,j,e),q(i+1,j,e),q(i+1,j+1,e),q(i,j+1,e)].map(([a,b,d])=>[a,b,d*s] as P) as [P,P,P,P],a=f(0),b=f(1),tone=j===m-1?[.62,.60,.54] as C:c;if(s>0){o.face(a[0],a[1],a[2],a[3],L.siding,tone);o.face(b[1],b[0],b[3],b[2],L.boards,oak,.7)}else{o.face(a[1],a[0],a[3],a[2],L.siding,tone);o.face(b[0],b[1],b[2],b[3],L.boards,oak,.7)}}
 for(const u of [.28,.52,.74]){const [a,b,w]=q(u*n,m-1,1);o.box(a,b+.02,0,.24,.03,w*1.95,L.boards,oak)}for(const s of [1,-1])for(let i=0;i<n;i++){const a=q(i,m,0),b=q(i+1,m,0);o.beam([a[0],a[1],a[2]*s],[b[0],b[1],b[2]*s],.05,L.boards,[.20,.11,.05])}
 for(const s of [1,-1])o.beam([-1.1,.52,.16*s],[1.25,.66,.22*s],.04,L.boards,[.42,.30,.17])
})
const stack=(c:C,ends:C,w=1.7,h=5):Put=>(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{for(let j=0;j<h;j++)for(let i=0;i<Math.round(w/.17)-(j%2);i++){const e=.070+.018*r(),a=-w/2+.085+i*.17+(j%2)*.085,b=.075+j*.142,d=.30+.03*r(),n=7;for(let q=0;q<n;q++){const u=q/n*6.283,v=(q+1)/n*6.283,s=(f:number,t:number):P=>[a+e*Math.sin(f),b+e*Math.cos(f),t];o.face(s(v,-d),s(u,-d),s(u,d),s(v,d),L.boards,c,.7+.4*r());o.tri([a,b,d],s(v,d),s(u,d),L.planks,ends,[0,0],[.1,0],[.1,.1],.85+.3*r());o.tri([a,b,-d],s(u,-d),s(v,-d),L.planks,ends)}}
 for(const s of [-1,1])for(const e of [-.2,.2])o.beam([s*(w/2+.05),-.2,e],[s*(w/2+.05),h*.142+.18,e],.07,L.boards,old)})
const turf:Put=(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{for(let j=0;j<6;j++){const n=6-j;for(let i=0;i<n;i++)o.box((i-(n-1)/2)*.23+.02*(r()-.5),.055+j*.105,.03*(r()-.5),.215,.095,.55+.08*r(),L.thatch,[.062,.040,.026],.08*(r()-.5),.8+.5*r())}})
const wheel:Put=(k,x,y,z,turn)=>place(k,x,y+.60,z,turn,o=>{const n=20;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;o.beam([.58*Math.cos(a),.58*Math.sin(a),0],[.58*Math.cos(b),.58*Math.sin(b),0],.065,L.boards,old,.08);o.beam([.625*Math.cos(a),.625*Math.sin(a),0],[.625*Math.cos(b),.625*Math.sin(b),0],.012,L.plain,iron,.07)}for(let i=0;i<10;i++){const a=i/10*6.283;o.beam([.08*Math.cos(a),.08*Math.sin(a),0],[.56*Math.cos(a),.56*Math.sin(a),0],.035,L.boards,old)}o.box(0,0,0,.17,.17,.20,L.boards,oak,.4)},-.22)
const cairn:Put=(k,x,y,z,turn,r)=>place(k,x,y,z,turn,o=>{for(let j=0;j<8;j++){const n=Math.max(1,8-j),e=.52*(1-j/8.5);for(let i=0;i<n;i++){const a=i/n*6.283+j;o.box(e*.72*Math.sin(a),.08+j*.135,e*.72*Math.cos(a),e*.75+.1,.15,e*.62+.1,L.stone,[.23,.225,.21],a+.3*(r()-.5),.8+.35*r())}}})
const jar=(c:C,s=1):Put=>(k,x,y,z,turn)=>place(k,x,y,z,turn,o=>{lathe(o,0,0,([[.15,0],[.30,.22],[.36,.48],[.30,.74],[.17,.88],[.16,.93],[.22,.97],[.20,1.0]] as [number,number][]).map(([a,b])=>[a*s,b*s] as [number,number]),18,L.stucco,c)})
const canoe:Put=(k,x,y,z,turn,r)=>boat([.13,.075,.040],4.1)(k,x,y,z,turn,r)

const red:C=[.42,.022,.018],green:C=[.20,.30,.035],lemon:C=[.72,.52,.030],orange:C=[.68,.22,.012],blue:C=[.045,.13,.27],cream:C=[.62,.58,.48],clay:C=[.42,.17,.085]
// Prop, distance out from the flag, distance behind the front, turn, height it stands on.
type Item=[Put,number,number,number,number?]
const sets:Record<string,readonly (readonly Item[])[]>={
 alps:[[[stack([.17,.12,.08],[.42,.29,.16]),1.75,-.15,.12],[cask(oak,.80,.28),3.05,.10,0]],[[bale(true),1.35,.10,.5],[bale(true),2.75,-.45,-.3],[bale(),1.45,1.15,.7]],[[stack([.15,.10,.07],[.36,.24,.13],1.2,4),1.35,.10,-.2],[crate(undefined),2.4,.35,.4],[cask([.17,.10,.055],.72,.25),2.95,-.35,0],[coil,2.4,.35,0,.37]],[[wheel,1.15,.22,.15],[wheel,2.35,.08,-.25],[cask(oak,.62,.30),1.8,-.45,0],[crate([red,green]),3.1,.05,.3]]],
 jungle:[[[crate([orange,lemon]),1.05,.20,.2],[crate([lemon,green]),1.78,.05,-.15],[crate([red,orange]),1.35,-.45,.1],[crate([orange,green]),1.40,.06,.5,.36]],[[sack,.95,.15,0],[sack,1.55,.0,1],[sack,1.20,-.45,2],[sack,2.15,-.25,.6],[sack,1.5,-.2,1.8,.55]],[[canoe,2.15,.25,.35],[coil,.95,.95,0],[crate([lemon,green]),3.4,-.7,.4]],[[jar(clay,.95),1.05,.05,0],[jar(clay,.7),1.72,.30,1],[cask(oak,.55,.32),2.35,-.15,0]]],
 shore:[[[crate(undefined,[.10,.20,.28]),1.0,.15,.1],[crate(undefined,old),1.72,.0,-.2],[crate(undefined,[.34,.09,.05]),1.32,.05,.3,.36],[coil,2.4,.35,0],[buoy([.62,.10,.02]),2.35,-.35,0]],[[pots,1.0,.15,.15],[pots,1.85,.0,-.1],[pots,1.4,.05,.2,.38],[pots,1.15,-.55,.3],[buoy(orange),2.6,.30,0],[coil,.95,.95,0]],[[boat([.05,.16,.27]),2.25,.10,.30],[coil,.9,1.1,0],[buoy([.60,.09,.02]),3.9,-.6,0]],[[buoy([.60,.05,.03]),.90,.20,0],[buoy([.62,.50,.05]),1.30,-.10,1],[buoy(orange),1.68,.22,2],[buoy([.05,.20,.36]),1.45,.55,2.5],[pots,2.45,-.10,.2],[coil,2.4,.75,0]]],
 autumn:[[[pumpkin(.34),.95,.20,0],[pumpkin(.24,[.68,.27,.03]),1.45,.52,1],[pumpkin(.29,[.55,.13,.015]),1.60,-.10,2],[pumpkin(.18,[.66,.46,.20]),1.05,.78,3],[bale(),2.45,.0,.25],[pumpkin(.22),2.4,.0,1,.40],[pumpkin(.20,[.30,.33,.20]),2.05,.62,2]],[[bale(),1.15,.05,.08],[bale(),1.20,-.48,-.06],[bale(),1.18,-.22,.05,.40],[bale(),2.35,.0,.5],[crate([red,green]),2.3,.02,.4,.40],[pumpkin(.25),1.85,.65,0]],[[cask(oak),1.0,.05,0],[cask(oak),1.72,-.10,1],[crate([red,[.50,.24,.03]]),2.5,.15,.3],[cask(oak,.60,.24,true),1.36,-.02,1.57,.92],[crate([green,lemon]),2.45,.12,.1,.36]],[[crate([red,[.46,.05,.02]]),1.0,.20,.15],[crate([green,lemon]),1.72,.05,-.1],[crate([red,orange]),1.36,.10,.25,.36],[pumpkin(.27),2.4,.30,0],[bale(),2.6,-.45,.3]]],
 blossom:[[[lantern(1),1.05,.05,0]],[[cask([.55,.47,.33],.62,.34),.98,.15,0],[cask([.55,.47,.33],.62,.34),1.72,.05,1],[cask([.55,.47,.33],.62,.34),1.36,-.45,2],[cask([.55,.47,.33],.62,.34),1.36,.05,0,.62]],[[lantern(.7),1.0,.10,.5],[jar([.10,.14,.14],.72),1.85,.0,0],[jar([.22,.10,.05],.55),1.55,.55,1]],[[lantern(.92),1.0,.35,.3],[lantern(.92),1.15,-1.6,.3]]],
 lavender:[[[jar(clay,1.05),1.05,.05,0],[crate([[.13,.03,.09],[.19,.05,.10]]),1.85,.25,.2]],[[crate([lemon]),1.0,.20,.15],[crate([lemon,green]),1.72,.05,-.1],[crate([lemon]),1.38,.10,.3,.36],[jar(clay,.8),2.5,-.1,0]],[[cask([.26,.14,.07],.95,.35),1.0,.05,0],[cask([.26,.14,.07],.95,.35),1.80,-.10,1],[cask([.26,.14,.07],.85,.30,true),1.40,-.02,1.57,.95]],[[jar(clay,1.1),1.05,.05,0],[jar(clay,.8),1.80,.25,1],[jar([.38,.20,.11],.6),1.42,.72,2]]],
 heather:[[[cask([.24,.135,.07]),1.0,.05,0],[cask([.24,.135,.07]),1.74,-.05,1],[cask([.24,.135,.07],.92,.33,true),1.37,-.02,1.57,.92],[cask([.24,.135,.07]),2.55,.2,2]],[[turf,1.35,.10,.1],[turf,2.75,-.25,-.15],[crate(undefined),1.6,.85,.3]],[[stack([.16,.10,.065],[.45,.27,.15],1.5,5),1.6,-.05,.1],[cairn,3.0,.10,0]],[[cairn,1.15,.05,0],[cask([.22,.12,.06],.70,.26),1.95,.15,0],[cask([.42,.16,.07],.55,.24),2.45,-.15,1]]],
 bluegrass:[[[cask([.27,.145,.075]),1.0,.05,0],[cask([.27,.145,.075]),1.74,-.05,1],[cask([.27,.145,.075],.92,.33,true),1.37,-.02,1.57,.92],[cask([.27,.145,.075]),1.37,-.72,2]],[[bale(),1.15,.05,.08],[bale(),1.20,-.48,-.06],[bale(),1.18,-.22,.05,.40],[wheel,2.35,.12,-.2]],[[cask([.60,.58,.52],.50,.36),1.05,.05,0],[cask([.60,.58,.52],.50,.36),2.05,-.10,1]],[[crate(undefined,[.60,.58,.52],.9,.5,.5),1.15,.10,.1],[bale(),2.25,.0,.3],[cask(oak,.66,.28),1.75,-.55,0]]]
}
type Bloom=Parameters<typeof sow>[5]
const beds:Record<string,readonly Bloom[]>={alps:[['yellow','white'],['violet','white'],['white','yellow'],['violet','lilac']],jungle:[['pink','violet'],['orange','red'],['rose','pink'],['red','yellow']],shore:[['white','lilac'],['pink','white'],['violet','white'],['white','yellow']],autumn:[['orange','yellow'],['red','orange'],['apricot','orange'],['yellow','apricot']],blossom:[['pink','white'],['rose','pink'],['white','pink'],['pink','lilac']],lavender:[['violet','lilac'],['lilac','violet'],['violet','violet'],['red','pink']],heather:[['violet','lilac'],['lilac','pink'],['violet','rose'],['lilac','white']],bluegrass:[['red','red'],['white','violet'],['red','white'],['rose','red']]}
export function dressFences(root:T.Group,r:Relief,low:boolean){
 const {c}=r,land=c.land!,own=sets[land];if(!own)return
 builtGround(root,r,low);landmarks(root,r,low);stalls(root,r,low);markLanes(root,r,low)
 const hold=new T.Vector3();let skin:T.Material|undefined
 for(const g of c.g){
  if(!g.num||g===c.g.at(-1))continue
  const p:number[]=[],n:number[]=[],m:number[]=[],c4:number[]=[]
  const wet=c.fords?.includes(g.num),q=rand(g.num*7919+31),items=own[themeOf(c,g)],turn=Math.atan2(-g.d[0],g.d[1]),cs=Math.cos(turn),sn=Math.sin(turn),colours=beds[land]
  const world=(x:number,z:number)=>[g.p[0]+x*cs+z*sn,-g.p[1]-x*sn+z*cs] as const
  for(const side of [-1,1]){
   const edge=Math.max(g.w/2+.30,breadth(c,g))
   // The wings stand beside the flags. What the place is known for lies in front of them.
   // A narrow fence keeps the way past it open, and only the first of a combination is dressed.
   const slim=g.w<4;const what=pairOf(c,g)[side<0?0:1],props=what==='.'&&q()<.45||what==='R'&&q()<.4;
   if(props&&!wet&&!greatOf(c,g)&&land!=='autumn'&&!g.alt&&g.part<2){const spread=.9+.35*q(),spin_=.5*(q()-.5);for(const [put,out,back,spin,up=0] of items){
    const x=side*((slim?3.4:edge)+.35+out*.8*spread),z=back-g.l*.3+2.15,[X,Z]=world(x,z);if(c.g.some(o=>o!==g&&Math.hypot(o.p[0]-X,o.p[1]+Z)<o.w/2+2.4)||r.near(X,-Z)<Math.max(2.7,g.w/2+.25)||!dry(r,X,-Z,.8))continue
    const k=new Kit();k.far=low;put(k,0,0,0,turn+side*spin+spin_,q);const y=r.height(X,-Z)-.015+up;for(let i=0;i<k.p.length;i+=3){p.push(k.p[i]+X,k.p[i+1]+y,k.p[i+2]+Z)}n.push(...k.n);m.push(...k.m);c4.push(...k.c)
   }}
   // Flowers at the foot of one flag, seldom of both, and never two alike: a single clump, or a short run of them.
   const mine=(g.num*7+(g.part||0)*3)%5,run:[number,number,number][]=greatOf(c,g)||mine===4?[]:side>0===(mine%2>0)?Array.from({length:mine===0?3:mine<3?2:1},(_,i)=>[.42+i*(.75+.3*q()),.62-.25*i+.3*(q()-.5),(.92-.16*i)*(.85+.3*q())]):[]
   run.forEach(([out,z,s],i)=>{const [X,Z]=world(side*(edge+out),z);if(r.near(X,-Z)<g.w/2+.2||!dry(r,X,-Z,.4))return;const y=r.height(X,-Z);sow(root,`bed${(g.num+i)%3}` as Kind,hold.set(X,y+.01,Z),q()*6.28,new T.Vector3(s*(.74+.12*q()),s*(1.02+.2*q()),s*(.74+.12*q())),colours[(g.num+i+(side>0?1:0))%colours.length])})
   if(land==='jungle'&&q()<.6)for(const [a,b] of [[2.7+q(),-.9-q()],[3.9+1.4*q(),.2]].slice(0,q()<.5?1:2)){const [X,Z]=world(side*(edge+a),b);if(r.near(X,-Z)>g.w/2+1.2&&dry(r,X,-Z,.4))sow(root,'cane',hold.set(X,r.height(X,-Z)-.05,Z),q()*6.28,.8+.3*q(),['white','white'])}
  }
  if(!p.length)continue
  const own_=new T.BufferGeometry();own_.setAttribute('position',new T.Float32BufferAttribute(p,3));own_.setAttribute('normal',new T.Float32BufferAttribute(n,3));own_.setAttribute('matter',new T.Float32BufferAttribute(m,3));own_.setAttribute('color',new T.Float32BufferAttribute(c4,3))
  const o=new T.Mesh(own_,skin??=houseMaterial(.25));o.name='Fence dressing';o.castShadow=o.receiveShadow=true;own_.computeBoundingSphere();o.userData.far=low?160:420;root.add(o)
 }
}
