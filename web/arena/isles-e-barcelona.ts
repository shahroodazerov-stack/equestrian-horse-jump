// Barcelona. A bench that climbs: it winds out of the ground as a wall of broken tile, turns twice and becomes
// a tower with a chimney like the neck of some animal. Shards have fallen off, and one sees that it is only brick.
// In the far half a round walk under leaning pillars of rough stone, a palm in its middle, doves, deep shade.
import * as T from 'three'
import {arc,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import type {Isle} from './isle'
import {aged,blend,C,fallen,fine,noise,rough,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import {thicket} from './isles-b-ground'
import {dice} from './isles-d-kit'
import {black,century,gull} from './isles-e-kit'
import type {G} from './planters'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,hypot,sqrt,floor,round}=Math
const night=M('soil',0x0d0e0f,{rough:1,wear:0}),brick=M('brick',0x7d5240,{rough:.95,wear:.6}),mortar=M('plaster',0xc9bea6,{rough:.95,wear:.6}),field=M('sandstone',0xa88b64,{rough:.98,wear:.5}),glazed=M('glaze',0xffffff,{rough:.16,wear:0})
type Skin=(u:number,v:number)=>P3
// Broken tile on any surface: shards of four to six corners with mortar between, each glazed and set by hand
// a little out of true. `dye` says the colour, or nothing where the shard has gone.
const shards=(k:Craft,nu:number,nv:number,at:Skin,dye:(u:number,v:number,i:number)=>T.Color|undefined,seed=1)=>{
 if(k.low){nu=max(3,round(nu*.40));nv=max(1,round(nv*.42))}
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],tone:P3[]=[],J=(i:number,j:number):P2=>[(i+(i>0&&i<nu?.62*(dice(i*7+j,seed)-.5):0))/nu,(j+(j>0&&j<nv?.62*(dice(i*3+j*11,seed+1)-.5):0))/nv]
 const put=(q:P2[],i:number)=>{const c:P2=[q.reduce((a,p)=>a+p[0],0)/q.length,q.reduce((a,p)=>a+p[1],0)/q.length],d=dye(c[0],c[1],i);if(!d)return;const P=at(...c),e=.004,A=at(min(1,c[0]+e),c[1]),B=at(max(0,c[0]-e),c[1]),D=at(c[0],min(1,c[1]+e)),E=at(c[0],max(0,c[1]-e)),x=[0,1,2].map(n=>A[n]-B[n]),y=[0,1,2].map(n=>D[n]-E[n]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(n[0],n[1],n[2])||1,N=n.map((v,j)=>v/l+.16*(dice(i,seed+j+3)-.5)),b=pos.length/3,s=k.low?1:.90,o=.010+.008*dice(i,seed+2)
  for(const p of q){const w=at(c[0]+(p[0]-c[0])*s,c[1]+(p[1]-c[1])*s);pos.push(w[0]+n[0]/l*o,w[1]+n[1]/l*o,w[2]+n[2]/l*o);nor.push(N[0],N[1],N[2]);uv.push(p[0]*nu*.2,p[1]*nv*.2);tone.push([d.r,d.g,d.b])}void P;for(let j=1;j<q.length-1;j++)idx.push(b,b+j,b+j+1)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=J(i,j),b=J(i+1,j),c=J(i+1,j+1),d=J(i,j+1),w=dice(i*13+j*5,seed+6),id=j*nu+i;if(k.low||w>.70)put([a,b,c,d],id);else if(w>.35){const m:P2=[(a[0]*.55+b[0]*.45),(a[1]*.55+b[1]*.45)],n:P2=[(d[0]*.4+c[0]*.6),(d[1]*.4+c[1]*.6)];put([a,m,n,d],id);put([m,b,c,n],id+5000)}else{put([a,b,c],id);put([a,c,d],id+5000)}}
 const from=k.col.length;k.raw(glazed,pos,nor,idx,uv);for(let i=0;from+3*i<k.col.length&&i<tone.length;i++)for(let e=0;e<3;e++)k.col[from+3*i+e]*=tone[i][e]
}
const whites=[0xe9e3d2,0xdfd8c4,0xf0ebdc,0xd4ceb9,0xe6ddc6].map(C),blues=[0x2c5f93,0x4f8ab0,0x1f4372,0x83aec2].map(C),ochres=[0xc98f34,0xd9ab4d,0xa8662c].map(C),greens=[0x3f7f5e,0x6aa27a,0x2c5a48,0x8fae6a].map(C),pick=(a:T.Color[],i:number)=>a[floor(dice(i,9)*a.length)%a.length]
const bench=(g:G)=>{
 const {k,l,r}=g;fine(g)
 // The line on the ground: a long S that ends in a snail round the tower at x 3.6.
 const TX=3.35,TZ=-.35,way=(t:number):P2=>{if(t<.62){const u=t/.62;return [-6.35+7.6*u,.95*sin(u*PI*2.05+.35)*(1-.12*u)-.15]}const u=(t-.62)/.38,a=PI+.12-u*PI*1.55,q=2.10+.15*(1-u);return [TX+q*cos(a),TZ+.30*(1-u)*(1-u)+q*sin(a)]},tall=(t:number)=>.98+.16*sin(t*19)+1.9*step(.55,1,t)**1.6
 const gone=(t:number,y:number)=>noise(t*21,y*1.7,4)*.7+noise(t*67,y*5,2)*.3
 const N=(t:number):P2=>{const a=way(min(1,t+.004)),b=way(max(0,t-.004)),l=hypot(a[0]-b[0],a[1]-b[1]);return [-(a[1]-b[1])/l,(a[0]-b[0])/l]}
 aged(k,()=>k.skin(M('pebble',0xb7a27e,{rough:1,wear:0}),k.low?20:56,k.low?2:4,(u,v)=>{const a=2*PI*u,q=1-v;return [7.0*q*cos(a)*(abs(cos(a))>.7?1:.98),.012+.09*step(0,.3,v),2.95*q*sin(a)*(.92+.08*cos(a*2))]},{t:.001,back:false,scale:[20,3]}),([x,,z])=>{const t=.70+.5*rough(x*1.3,1,z*1.3);return [t,t*.97,t*.92]})
 // Section through bench and wall: kick of white, seat that holds water off, back that leans, a rolled head.
 const face=(v:number,h:number):P2=>v<.20?[.42-.10*v/.20,.40*v/.20]:v<.42?[.36-.42*(v-.20)/.22,.42+.03*sin((v-.20)/.22*PI)]:v<.86?[-.06-.14*(v-.42)/.44,.44+(h-.50)*(v-.42)/.44]:[-.20-.13*(1-cos((v-.86)/.14*PI)),h-.06+.09*sin((v-.86)/.14*PI)]
 const front:Skin=(u,v)=>{const [x,z]=way(u),[nx,nz]=N(u),[o,y]=face(v,tall(u));return [x+nx*o,.04+y,z+nz*o]},rear:Skin=(u,v)=>{const [x,z]=way(u),[nx,nz]=N(u),h=tall(u),o=-.44+.10*sin(v*PI*.5);return [x+nx*o,.04+v*(h-.02),z+nz*o]}
 k.skin(mortar,k.low?26:90,k.low?6:15,(u,v)=>front(u,v),{t:.002,back:false,scale:[13,2]});
 aged(k,()=>k.skin(brick,k.low?20:70,k.low?2:5,(u,v)=>rear(1-u,v),{t:.002,back:false,scale:[13,1.6]}),weathered({moss:.4,soot:.4,foot:1}))
 // Blue flows along the seat, white lies on the back, ochre and green come up in it like weed. Sat bare in the middle, fallen off at the end.
 const flow=(u:number,v:number,i:number):T.Color|undefined=>{const h=gone(u,v*2);if(h>.62&&v>.1||(u<.04&&dice(i,3)>.4)||(v<.12&&gone(u*1.7,1)>.50))return undefined;const w=.5+.5*sin(u*41+4*v+2.4*noise(u*9,v*3,1)),y=.5+.5*sin(u*23-7*v+3*noise(u*6,v*2,7));if(v>.86)return pick(y>.5?greens:blues,i);if(v>.20&&v<.42)return dice(i,2)<.14?pick(ochres,i):pick(w>.32?blues:whites,i);if(v<.20)return pick(whites,i);return w*y>.52?pick(ochres,i):y<.16?pick(greens,i):dice(i,4)<.10?pick(blues,i):pick(whites,i)}
 shards(k,k.low?90:150,k.low?12:13,front,flow,3)
 if(!k.low)shards(k,70,5,(u,v)=>rear(1-u,.45+.5*v),(u,v,i)=>gone(1-u,v+3)>.47?undefined:pick(dice(i,1)<.18?blues:whites,i),5)
 // ---- the tower: rubble below, a waist, a belly with eyes, the neck of the chimney
 const ry=(y:number)=>y<2.4?1.62-.34*step(0,2.4,y):y<4.6?1.28+.24*sin((y-2.4)/2.2*PI)-.30*step(3.4,4.6,y):.98-.42*step(4.6,6.3,y)+.04*sin(y*5),body=(y:number,a:number,o=0):P3=>{const lean=.10*y*sin(y*.55),q=(ry(y)+o)*(1+.05*sin(a*3+y*1.3));return [TX+lean*.6+q*sin(a),y,TZ+q*cos(a)]},H=6.5
 aged(k,()=>k.skin(brick,k.low?14:44,k.low?6:22,(u,v)=>body(H*v,2*PI*u),{t:.001,back:false,scale:[8,H]}),weathered({moss:.35,soot:.5,foot:1.2}))
 // Rough stones up to the hip, laid by hand.
 {const rows=k.low?4:9;for(let j=0;j<rows;j++){const y=(j+.5)*2.15/rows,n=round((k.low?9:19)*ry(y)/1.6);for(let i=0;i<n;i++){const a=2*PI*(i+(j%2)*.5+.3*(dice(i,j)-.5))/n,p=body(y,a,.02);stone(k,field,p[0],y,p[2],2*PI*ry(y)/n*(.90+.16*dice(i,j+4)),2.15/rows*(.88+.2*dice(j,i)),.26+.12*dice(i,j+2),{ry:a,rz:.12*(dice(i,j+6)-.5),b:.045,j:.04})}}}
 shards(k,42,26,(u,v)=>body(2.15+(H-2.15)*v,2*PI*u),(u,v,i)=>{const y=2.15+(H-2.15)*v,h=noise(sin(2*PI*u)*2.2,y*.8,cos(2*PI*u)*2.2+3)*.75+.25*dice(i,3);if(h>.615)return undefined;const s=y+.42*sin(2*PI*u*2+1)+.25*noise(u*9,y,2);return s<3.05?pick(dice(i,2)<.2?blues:whites,i):s<3.55?pick(blues,i):s<4.75?pick(dice(i,5)<.14?ochres:whites,i):s<5.25?pick(greens,i):pick(dice(i,7)<.12?blues:whites,i)},9)
 // Windows like eyes: a lid of tile, black behind, iron that somebody bent over his knee.
 for(const [a,y,s] of [[.25,3.55,1],[-1.35,3.35,.85],[1.75,4.05,.8],[3.3,3.6,.95],[-.45,5.35,.6]] as const){const p=body(y,a,.0);k.in(p[0],y,p[2],()=>{k.ball(night,0,0,-.05,[.30*s,.40*s,.12],k.low?7:14);for(let j=0,n=k.low?6:16;j<n;j++){const t=j/n*2*PI,u=(j+1)/n*2*PI;k.rod(M('glaze',j%5===2?0xc98f34:j%2?0x2c5f93:0x83aec2,{rough:.2,wear:.1}),[.35*s*cos(t),.46*s*sin(t),.05],[.35*s*cos(u),.46*s*sin(u),.05],.065*s,.065*s,k.low?4:6)}if(!k.low){k.bar(black,arc(0,-.05,.22*s,.28*s,.3,2.8,8),.06,.016,.016);k.rod(black,[0,-.38*s,.06],[.03,.36*s,.06],.012,.012,4);k.rod(black,[-.27*s,-.08,.06],[.27*s,.02,.06],.012,.012,4)}},{ry:a})}
 // The low door: one has to bow.
 k.in(TX,0,TZ,()=>{const R=ry(.8)+.16;k.cut(night,[[-.42,0],[.42,0],...arc(0,1.02,.42,.62,0,PI,k.low?5:10)],R+.02,.04,{b:0});for(let j=0,n=k.low?5:9;j<n;j++){const t=PI*(j+.5)/n;stone(k,field,.55*cos(t),1.02+.76*sin(t),R+.02,.26,.28,.30,{rz:t,b:.04,j:.03})}for(const s of [-1,1])for(const y of [.25,.72])stone(k,field,s*.57,y,R+.02,.27,.46,.32,{b:.04,j:.03});k.in(.40,.02,R+.05,()=>{for(let i=0;i<3;i++)k.box(M('wood',0x3f6b57,{rough:.9,wear:.9}),-.14-.27*i,.72+.07*(i===1?1:0),0,.26,1.40,.045,{b:.005});k.box(black,-.4,1.05,.03,.74,.05,.014)},{ry:1.05})},{ry:.55})
 // Neck and cap of the chimney: twisted, scaled in green, with holes for the smoke.
 const cap=(v:number,u:number):P3=>{const y=H-.12+2.7*v,q=v<.55?.56-.16*v+.05*sin(v*26):v<.72?.47+.62*(v-.55):.58*sqrt(max(.0001,1-((v-.72)/.28)**2)),b=2*PI*u+2.2*v,c=body(H,0,-ry(H));return [c[0]+.30*v*v+q*(1+.10*sin(3*b))*sin(2*PI*u),y,c[2]+q*(1+.10*sin(3*b))*cos(2*PI*u)]}
 k.skin(mortar,k.low?9:22,k.low?7:18,(u,v)=>cap(v*.995,u),{t:.001,back:false,scale:[3,2.7]});shards(k,k.low?34:24,k.low?30:18,(u,v)=>cap(v*.995,u),(u,v,i)=>dice(i,3)<.05?undefined:v>.70?pick(dice(i,2)<.3?ochres:whites,i):(.5+.5*sin(3*(2*PI*u+2.2*v)))>.5?pick(greens,i):pick(blues,i),14)
 if(!k.low)for(let i=0;i<5;i++){const a=i*2*PI/5+.3,p=cap(.63,a/2/PI);k.in(p[0],p[1],p[2],()=>k.ball(night,0,0,0,[.075,.13,.06],7),{ry:a})}{const p=cap(.995,0),q=cap(.995,.5),X=(p[0]+q[0])/2,Z=(p[2]+q[2])/2;k.rod(black,[X,p[1]-.05,Z],[X,p[1]+.48,Z],.018,.012,5);k.ball(M('brass',0xc39a4e,{metal:.9,rough:.4,wear:.4}),X,p[1]+.30,Z,.085,k.low?5:9)}
 // Steps of brick that climb the back of the wall to the belly of the tower.
 aged(k,()=>{for(let i=0;i<(k.low?5:10);i++){const j=k.low?i*2:i,a=-2.15-j*.115,y=.20*(j+1);k.in(TX,0,TZ,()=>stone(k,field,0,y/2,1.98,.36*(k.low?1.9:1),y,.74,{b:.03,j:.03}),{ry:a})}},weathered({moss:.5,soot:.3,foot:.8}))
 // What fell lies below, swept into a heap; the mender's bucket, his board of tiles sorted by colour, his cushion.
 for(let i=0;i<(k.low?10:58);i++){const a=i*2.4,q=.44*sqrt((i+.5)/58)*(1+.5*dice(i,4)),c=pick([whites,blues,whites,ochres,greens][i%5],i);k.box(M('glaze',c.getHex(),{rough:.2,wear:.1}),-4.05+q*cos(a),.09+.14*(1-q/.6)*dice(i,6),1.75+q*.7*sin(a),.07+.07*dice(i,1),.012,.06+.05*dice(i,2),{ry:a,rx:.5*(dice(i,7)-.5),rz:.6*(dice(i,8)-.5),b:0})}
 k.in(-2.85,.07,1.95,()=>{k.box(M('wood',0x9a7f5a,{wear:.9}),0,.03,0,1.05,.03,.62,{ry:.1});for(let i=0;i<(k.low?4:16);i++)k.box(M('glaze',pick([whites,blues,ochres,greens][floor(i/4)],i).getHex(),{rough:.2,wear:.1}),-.38+.25*floor(i/4)+.04*dice(i,1),.055+.013*(i%4),.05*(dice(i,2)-.5),.15,.012,.15,{ry:dice(i,3),b:0})},{ry:-.2});k.turn(painted(0x4a5c5f,{wear:.9}),[[.11,.06],[.15,.34],[.16,.34],[.13,.30],[.12,.18]],-2.05,0,1.85,{n:k.low?7:14});if(!k.low){k.bar(black,arc(-2.05,.34,.155,.13,.25,PI-.25,8),1.85,.012,.012);gull(k,-1.2,tall(.42)+.10,-.25,1.2,.95)}
 // Plants of the coast at the foot; the wall was drawn round the agave, not the other way.
 century(k,-.25,.08,-1.15,1.0,3,{n:24,mast:4.4,c:0x7f9a88});century(k,.95,.08,-1.65,.66,6,{n:15});thicket(g,0,0,[[-4.4,.34,-1.35,.72,.40,.50],[-3.4,.26,-1.75,.52,.32,.38],[1.0,.28,1.85,.42,.30,.34]],'lavender','lavenders',[0x7d68ad,0x8f7cba],{leaf:26,bloom:5,size:.20,head:.18,stems:0,shade:.4,tint:0xb9c2a6})
 tuftsAlong(g,'dune',k.low?10:44,t=>{const a=t*2*PI;return [6.75*cos(a),2.75*sin(a)]},.28,.28,{gap:.5,tint:C(0xaeab8c)});fallen(g,'oldleaf',26,()=>[-5+10*r(),.08,-2+4*r()],.11,[C(0xa8803f),C(0x8a5f34)])
}
// ---- the walk under the leaning pillars
const pergola=(g:G)=>{
 const {k,l,r}=g;fine(g);const stoneOf=M('sandstone',0x93774f,{rough:1,wear:.5}),R=3.05,n=9,old=weathered({moss:.45,soot:.7,ochre:.4,foot:.9}),top=3.75
 aged(k,()=>k.skin(M('soil',0xa88c66,{rough:1,wear:0}),k.low?20:60,k.low?3:6,(u,v)=>{const a=2*PI*u,q=(1-v)*4.75;return [q*sin(a),.015+.10*step(0,.22,v)+.22*step(2.1,.9,q),q*cos(a)]},{t:.001,back:false,scale:[22,4]}),([x,,z])=>{const q=hypot(x,z),t=.70+.5*rough(x*1.4,2,z*1.4),w=step(.9,.2,abs(q-2.9));return blend([t,t*.97,t*.92],[.40,.37,.34],.72*w)})
 // Nine pillars, each heaped from what the hill gave, leaning in as people do who listen. One is propped.
 aged(k,()=>{for(let i=0;i<n;i++){const a=i*2*PI/n+.10*(dice(i,2)-.5),lean=.95+.22*dice(i,5),m=k.low?4:11;for(let j=0;j<m;j++){const t=(j+.5)/m,q=3.95-lean*t,y=top*t,w=.62-.22*sin(PI*min(1,t*1.15))+.26*step(.72,1,t),c=k.low?1:3;for(let e=0;e<c;e++){const b=a+(c>1?(e-1)*.30*w/q*1.05:0)+.03*(dice(i*7+j,e)-.5);if(c>1&&e===1){k.in(q*sin(a),y,q*cos(a),()=>stone(k,stoneOf,0,0,0,w*.86,top/m*1.10,w*.94,{b:.05,j:.05,seed:i*9+j}),{ry:a+.5*(dice(i,j)-.5),rx:-.24});continue}k.in(q*sin(b),y+(c>1?.10*(dice(j,e+i)-.5):0),q*cos(b),()=>stone(k,stoneOf,0,0,0,(c>1?.46:1)*w,top/m*(c>1?.92:1.02),w*(c>1?.86:1),{b:.05,j:.05,seed:i*5+j+e}),{ry:a+.6*(dice(i+e,j+3)-.5),rx:-.24})}}}},old)
 // A ring of the same stone on top, thick as a man is tall, planted; below it a rough vault, nearly black.
 aged(k,()=>{const N_=k.low?18:60;k.skin(stoneOf,N_,k.low?4:9,(u,v)=>{const a=2*PI*u,b=2*PI*v,q=R+.02+(.98+.10*noise(u*40,v*4,1))*cos(b),y=top+.34+(.44+.07*noise(u*33,v*5,8))*sin(b);return [q*sin(a),y,q*cos(a)]},{t:.001,back:false,scale:[16,2.6]});if(!k.low)for(let i=0;i<64;i++){const a=i*2*PI/64+.04*dice(i,1),o=i%2;for(const q of [R+.95,R-.93])stone(k,stoneOf,q*sin(a),top+.16+.36*o+.06*dice(i,3),q*cos(a),.36+.1*dice(i,2),.30,.26,{ry:a,rz:.3*(dice(i,4)-.5),b:.05,j:.05})}},([x,y,z],m)=>{const t=old([x,y,z],m);return blend(t,[.20,.18,.16],.85*max(0,-m[1]))})
 if(!k.low)for(let i=0;i<70;i++){const a=i*2.39996,q=R-.7+1.4*dice(i,2);k.turn(stoneOf,[[.03+.05*dice(i,3),0],[.01,-.10-.22*dice(i,4)],[0,-.12-.26*dice(i,4)]],q*sin(a),top-.02,q*cos(a),{n:5})}
 k.box(M('oak',0x8a7358,{wear:.8}),4.12*sin(4.32),1.55,4.12*cos(4.32),.14,3.2,.14,{ry:4.32,rx:-.33});
 // Agaves and hanging green on the ring; doves sit there and look down.
 for(const [i,a] of [.3,1.5,2.35,3.6,4.7,5.6].entries())if(!k.low||i%2===0)century(k,(R+.15)*sin(a),top+.70,(R+.15)*cos(a),.62+.25*dice(i,2),i+2,{n:13+i%3*2,c:[0x7f9a88,0x8a9a6a][i%2]})
 for(let i=0;i<(k.low?20:92);i++){const a=i*2.39996,e=dice(i,2);if(noise(sin(a)*2,cos(a)*2,3)<.42)continue;const q=e<.4?R+1.0:e<.65?R-.95:R+.6*(e-.8)*4;l.tuft(i%3?'trail':'ivy',q*sin(a),top+(e<.65?.12-.35*dice(i,3):.72),q*cos(a),.46*(k.low?1.5:1),.60*(k.low?1.5:1),3,{ao:.7,sway:.35,tint:C(i%5?0xaebd84:0xc9b878)})}
 const dove=(x:number,y:number,z:number,ry:number,c=0xb9b4ae)=>k.in(x,y,z,()=>{const b=M('canvas',c,{rough:.9,wear:.05});k.ball(b,0,.10,0,[.065,.065,.13],k.low?5:9);k.ball(b,0,.20,.11,[.038,.042,.045],k.low?4:8);k.ball(b,0,.15,.08,[.045,.06,.05],k.low?4:7);k.box(b,0,.085,-.17,.06,.015,.15,{rx:.2,b:0});if(!k.low){k.ball(M('canvas',0x6d6a70),0,.13,-.02,[.075,.045,.10],7);k.rod(M('clay',0x3a3530),[0,.195,.15],[0,.185,.18],.008,.003,4);for(const s of [-1,1])k.rod(M('clay',0xb5524a),[s*.02,.05,0],[s*.02,0,.01],.006,.006,3)}},{ry})
 for(const [a,q,y,t,c] of [[.75,R+.55,top+.76,1.2,0xb9b4ae],[.88,R+.62,top+.75,2.6,0xd9d4ca],[5.9,R+.4,top+.77,.3,0x9a958f],[2.9,R+.8,top+.70,3,0xb9b4ae]] as const)dove(q*sin(a),y,q*cos(a),t,c);if(!k.low)for(const [x,z,t,c] of [[1.1,4.15,.4,0xb9b4ae],[1.45,3.95,-1.2,0xe6e1d6],[.75,3.85,2.2,0x9a958f],[-1.7,3.75,1,0xb9b4ae]] as const)dove(x,.09,z,t,c)
 // A bench round the bed of the palm, in white and blue shards; the bed is raised and always damp.
 const ringOf=(u:number,v:number):P3=>{const a=2*PI*u,[q,y]=v<.45?[1.62-.06*v,.12+.42*v/.45]:v<.85?[1.60-.42*(v-.45)/.40,.54+.02*sin((v-.45)*8)]:[1.18,.54+.16*(v-.85)/.15];return [q*sin(a)*(1+.05*sin(a*4)),y,q*cos(a)*(1+.05*sin(a*4))]};k.skin(mortar,k.low?14:44,k.low?3:8,ringOf,{t:.001,back:false,scale:[10,1.2]});shards(k,k.low?70:62,k.low?9:7,ringOf,(u,v,i)=>noise(u*17,v*2,6)>.66?undefined:pick(.5+.5*sin(u*2*PI*6+v*4)>.62?blues:dice(i,3)<.12?ochres:dice(i,4)<.1?greens:whites,i),21)
 aged(k,()=>k.skin(M('soil',0x4a3b2c,{rough:1,wear:0}),k.low?12:28,2,(u,v)=>{const a=2*PI*u,q=1.20*(1-v);return [q*sin(a),.60+.16*v,q*cos(a)]},{t:.001,back:false}),()=>[.8,.8,.8]);thicket(g,0,0,[[.55,.92,.50,.46,.30,.40],[-.55,.88,.40,.42,.28,.36],[-.1,.90,-.70,.52,.30,.40]],'bigleaf',undefined,[],{leaf:18,size:.34,stems:0,shade:.45,tint:0xaebf86});for(let i=0;i<(k.low?5:16);i++){const a=i*2.4;l.tuft('fern',.95*sin(a),.80,.95*cos(a),.46,.40,4,{ao:.7,sway:.3,tint:C(0xb5c98a)})}
 // Somebody comes here to play: a chair of iron, a guitar against it, a cloth with a few coins. Dates on the ground.
 k.in(2.35,.12,1.35,()=>{for(const s of [-1,1]){strap(k,black,[[s*.20,.0,.20],[s*.20,.44,.18],[s*.20,.44,-.20],[s*.19,.92,-.26]],.013,k.low?3:5);k.rod(black,[s*.20,0,-.24],[s*.20,.44,-.20],.013,.013,4)}k.box(M('oak',0x8a6a48,{wear:.7}),0,.455,0,.42,.025,.42);k.box(M('oak',0x8a6a48,{wear:.7}),0,.80,-.25,.40,.16,.02,{rx:-.1});k.in(-.36,.06,.05,()=>{const w=M('oak',0xb9813f,{rough:.35,wear:.3}),o=(q:number,x:number,y:number)=>arc(x,y,q,q,0,2*PI,k.low?8:16).slice(0,-1);k.cut(w,o(.19,0,.20),0,.09,{b:.01});k.cut(w,o(.145,0,.43),0,.09,{b:.01});k.cut(night,o(.045,0,.36),.047,.004,{b:0});k.box(M('wood',0x3a2a1e),0,.80,.03,.055,.56,.03);k.box(M('wood',0x3a2a1e),0,1.12,.03,.08,.15,.025)},{rz:-.20,rx:-.16})},{ry:.9});k.box(M('canvas',0x8f3a34,{wear:.3}),1.75,.115,2.35,.62,.012,.42,{ry:.5})
 fallen(g,'oldleaf',k.low?12:44,()=>{const a=r()*6.3,q=1.8+2.6*r();return [q*sin(a),.13,q*cos(a)]},.12,[C(0xa8803f),C(0x7d5f38)]);tuftsAlong(g,'dune',k.low?10:46,t=>{const a=t*2*PI;return [4.62*cos(a),4.62*sin(a)]},.26,.26,{gap:.5,tint:C(0xaeab8c)});for(let i=0;i<(k.low?5:22);i++){const a=i*2.4,q=4.25+.35*r();stone(k,stoneOf,q*sin(a),.06,q*cos(a),.14+.2*r(),.12+.12*r(),.14+.2*r(),{ry:r()*6,b:.03,j:.04})}
}
export const barcelona:readonly Isle[]=[
 {name:'The bench that climbs',feet:[[-4.55,0,2.65,1.8],[-.3,0,2.75,5.6],[3.55,-.1,2.85,9.8]],build:manned(bench,[-3.35,.62,.3,6,.46],[-1.6,2.35,-.7,13])},
 {name:'The leaning pillars',feet:[[0,0,4.85,5.6]],build:manned(pergola,[1.0,1.42,.6,9,.55]),grown:[[0,0,11.6,7.6,'palm2']]}
]
