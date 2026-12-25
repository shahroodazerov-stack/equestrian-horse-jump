// Miami Beach, with the ring on the sand. Four hotels of the thirties look down
// on it: round corners, eyebrows over the windows, fins, neon that is still on
// in the morning. A striped awning in eight waves runs over the rows. On the
// other side the ocean, lifeguard towers in ice cream colours and a white ship.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {crescent} from './behind'
import {Body,type P3} from './body'
import {herd,loft,masts,schooling,tables} from './far-end'
import {motor} from './lived'
import {Face,limb,membrane,neon,plan,towers,type Tier,type Tube} from './joinery'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,round,floor}=Math
const white=()=>paint('render',0xfdfaf2),cream=()=>paint('render',0xf7efdc)
const pink=0xff5f9e,aqua=0x35e0dc,amber=0xffb84a,violet=0xb07bff

// ---------------------------------------------------------------- the awning
const wave=14.4375,nose=-2.4,tail=-19
// Each bay is a vault of cloth that rolls over at the front like a wave about to break.
const cloth=(x:number,t:number):[number,number]=>{const u=((x+57.75)/wave)%1,q=sin(PI*min(1,max(0,u))),y=t<.82?10.2+3.4*sin(PI*.5*t/.82)**.8:13.6-(1.5*((t-.82)/.18)**2),z=tail+(nose-tail)*(t<.82?t/.82*.93:.93+.07*sin(PI/2*(t-.82)/.18));return [y+(.35+1.05*q)*(.35+.65*t),z]}
const shade=(half:number)=>shelter([13.2,nose],[1.6,-3.3],-18.4,half,(x,z)=>cloth(x,min(.82,(z-tail)/(nose-tail)/.93*.82))[0]-.1)
function stand(m:Making,tubes:Tube[]){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),211),{b}=k,A=paint('canvas',0x2fa9a8),B=paint('canvas',0xfffaf0),W=paint('steel',0xf6f3ea),n=14,e=.05
 for(let i=0;i<8;i++){const x0=-half+i*wave,at=(u:number,v:number,o:number):P3=>{const x=x0+.12+(wave-.24)*u,[y,z]=cloth(min(half-.001,x),v);return [x,y+o,z]}
  membrane(b,u=>floor(u*n)%2?B:A,(u,v)=>at(1-u,v,.03),low?n:n*2,low?8:16,false,'v');membrane(b,u=>floor((1-u)*n)%2?B:A,(u,v)=>at(u,v,0),low?n:n*2,low?8:16,false,'v')
  // The front falls in scallops, one to a stripe.
  for(let j=0;j<n;j++){const m1=j%2?A:B,u0=j/n,q=low?3:6;for(let s=0;s<q;s++){const a=u0+s/q/n,c=u0+(s+1)/q/n,h=(t:number)=>.22+.42*sin(PI*t),p=at(a,1,0),r=at(c,1,0);b.leaf(m1,[p[0],p[1]-h(s/q),p[2]+e],[r[0],r[1]-h((s+1)/q),r[2]+e],[r[0],r[1],r[2]],[p[0],p[1],p[2]],[0,1,0])}}
 }
 // White tubes carry it: a bent rib on every seam, and hoops across each vault.
 for(let i=0;i<=8;i++){const x=min(half-.1,max(-half+.1,-half+i*wave)),rib=Array.from({length:low?9:17},(_,j)=>{const [y,z]=cloth(x,j/(low?8:16));return [x,y-.16,z] as P3});b.pipe(W,rib,.13,low?5:9);b.pipe(W,[[x,0,-17.4],[x,8,-17.4],[x,10.3,-16.2],[x,12.4,-12.4]],.2,low?7:12);b.pipe(W,[[x,6.9,-17.4],[x,11.4,-11],[x,13.2,-6]],.1,low?5:8);b.slab(P.concrete(),x,.15,-17.4,1.1,.3,1.1,'b')}
 for(let i=0;i<8;i++)for(const t of low?[.4,.82]:[.12,.34,.58,.82,.97])b.pipe(W,Array.from({length:low?6:11},(_,j)=>{const x=-half+(i+j/(low?5:10))*wave,[y,z]=cloth(min(half-.01,x),t);return [min(half,x),y-.07,z] as P3}),.055,low?4:6)
 // Behind the top row a deco wall: round windows, three racing stripes, a rounded cap.
 const f=new Face(b,0,0,-18.2),T3=paint('render',0xf3a9a0),y0=6.83;f.box(cream(),-half,half,0,9.5,-.35,0,'b');for(const v of [8.75,9.0,9.25])f.box(T3,-half,half,v,v+.12,0,.07,'k');b.pipe(white(),[[-half,9.6,-18.38],[half,9.6,-18.38]],.24,low?6:10)
 for(let i=0;i<32;i++){const u=-half+(i+.5)*2*half/32,q=low?10:18,R=.52,V=7.9;for(let j=0;j<q;j++){const a=2*PI*j/q,c=2*PI*(j+1)/q,p=(r:number,t:number,o:number)=>f.at(u+r*cos(t),V+r*sin(t),o);b.tri(paint('glass',0x5fb4bd),f.at(u,V,.02),p(R,a,.02),p(R,c,.02));b.quad(white(),p(R,a,.09),p(R+.16,a,.09),p(R+.16,c,.09),p(R,c,.09));b.quad(white(),p(R+.16,a,.09),p(R+.16,a,0),p(R+.16,c,0),p(R+.16,c,.09))}}
 b.slab(P.concrete(),0,y0,-16.8,2*half,.26,2.9,'',[1,0,0])
 for(const s of [-1,1]){const x=s*(half+.3),q:P3[]=[[0,0,-3.1],[0,2.2,-3.1],[0,7.9,-15.4],[0,9.6,-16.4],[0,9.6,-18.5],[0,0,-18.5]],g=(p:P3,d:number):P3=>[x+d*.3,p[1],p[2]];for(let i=1;i<5;i++){b.tri(cream(),g(q[0],1),g(q[i+1],1),g(q[i],1));b.tri(cream(),g(q[0],-1),g(q[i],-1),g(q[i+1],-1));b.quad(T3,g(q[i],-1),g(q[i],1),g(q[i+1],1),g(q[i+1],-1))}b.quad(cream(),g(q[0],-1),g(q[0],1),g(q[1],1),g(q[1],-1))}
 for(let i=0;i<8;i++)for(const t of [.3,.6]){const [y,z]=cloth(-half+(i+.5)*wave,t);b.turn(W,-half+(i+.5)*wave,z,[[.03,y-.1],[.03,y-1],[.34,y-1.25],[.38,y-1.32]],low?8:14);lamp(k.glass,-half+(i+.5)*wave,y-1.36,z,.44,.05,.44)}
 // A tube of light follows the edge of the wave the whole length of the ring.
 const X=(x:number,y:number,z:number):P3=>[-45+z,y,-x],line=(d:number,c:number)=>{for(let i=0;i<8;i++)tubes.push({r:.05,c,pts:Array.from({length:low?7:13},(_,j)=>{const x=min(half-.02,-half+.1+(i+j/(low?6:12))*wave),[y,z]=cloth(x,.9);return X(x,y+.12+d,z+.02)})})};line(0,pink);line(.2,aqua)
 for(let i=0,c=low?14:56;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.9-1.4*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- hotels
type Hotel={x:number,w:number,d:number,floors:number,wall:number,trim:number,glow:number,glow2:number,name:string,tower:number,round:number,fins:number}
const storey=3.35,base=5.2
const row:Hotel[]=[
 {x:-86,w:29,d:19,floors:9,wall:0xf6c6bb,trim:0xfffaf0,glow:pink,glow2:aqua,name:'HALF MOON',tower:.28,round:1,fins:3},
 {x:-52,w:31,d:18,floors:7,wall:0xfdf6e6,trim:0x67bfb9,glow:aqua,glow2:pink,name:'SEAGRAPE',tower:-.02,round:1,fins:1},
 {x:-20.5,w:25,d:18,floors:9,wall:0xf8d98c,trim:0xfffaf0,glow:amber,glow2:pink,name:'CORAL TIDE',tower:.3,round:1,fins:3},
 {x:8,w:26,d:17,floors:6,wall:0xaed9d8,trim:0xfffaf0,glow:violet,glow2:aqua,name:'SALT & SUN',tower:-.3,round:1,fins:2}]
const line=-90
function hotel(k:Work,g:Hotel,tubes:Tube[],low:boolean){
 const {b}=k,f=new Face(b,g.x,0,line-(g.d>18?2:0),0),W=paint('render',g.wall),S=paint('render',g.trim),G=paint('glass',0x4b8088),h=g.w/2,R=4.6,top=base+g.floors*storey,q=low?5:10,D=paint('render',new T.Color(g.wall).multiplyScalar(.82).getHex())
 // Round corners in the walls and in everything that runs around them.
 const corner=(m:T.Material,r:number,v0:number,v1:number,cap=0)=>{for(const s of [-1,1]){const c=f.at(s*(h-R),0,-R);b.turn(m,c[0],c[2],cap?[[r,v0],[r,v1],[r-cap,v1]]:[[r,v0],[r,v1]],q,[0,1,0],undefined,s>0?0:-PI/2,s>0?PI/2:0);if(cap)b.turn(m,c[0],c[2],[[r-cap,v0],[r,v0]],q,[0,1,0],undefined,s>0?0:-PI/2,s>0?PI/2:0)}}
 const belt=(m:T.Material,o:number,v0:number,v1:number)=>{f.box(m,-h+R,h-R,v0,v1,-.4,o,'klr');for(const s of [-1,1]){const e=f.turned(s*h,0,-R,s*PI/2);e.box(m,s>0?0:-(g.d-R),s>0?g.d-R:0,v0,v1,-.4,o,'klr')}corner(m,R+o,v0,v1,o+.4)}
 f.sheet(W,-h+R,base,h-R,top+1.1);for(const s of [-1,1]){const e=f.turned(s*h,0,-R,s*PI/2);e.sheet(W,s>0?0:-(g.d-R),base,s>0?g.d-R:0,top+1.1)}corner(W,R,base,top+1.1);f.box(W,-h+.2,h-.2,0,top,-g.d-.4,-g.d,'b');b.quad(paint('stone',0xc9c2b2),f.at(-h+1,top,-1),f.at(h-1,top,-1),f.at(h-1,top,-g.d),f.at(-h+1,top,-g.d))
 // One floor after another: ribbon of glass round the corner, single windows between, an eyebrow above.
 const t0=g.tower*g.w,tw=2.7+g.fins*.35
 for(let j=0;j<g.floors;j++){const v=base+j*storey+1.05,H=1.65;corner(G,R+.03,v,v+H);for(const s of [-1,1]){const c=f.at(s*(h-R),0,-R);for(let i=1;i<4;i++){const a=(s>0?0:-PI/2)+i*PI/8;b.slab(S,c[0]+(R+.06)*sin(a),v+H/2,c[2]+(R+.06)*cos(a),.12,H,.12,'tb')}const e=f.turned(s*h,0,-R,s*PI/2),n=3;for(let i=0;i<n;i++){const u=s*(2.6+i*3.7);e.box(G,u-1.1,u+1.1,v,v+H,0,.05,'k');e.box(S,u-.05,u+.05,v,v+H,.05,.12,'ktb')}}
  const n=round((g.w-2*R)/3.3);for(let i=0;i<n;i++){const u=-h+R+(i+.5)*(g.w-2*R)/n;if(abs(u-t0)<tw+.9)continue;const w=1.12;f.window(k,u,v,2*w,H,{frame:S,bars:[3,2],out:.02,wide:.09,sill:false})}
  belt(S,.78,v+H+.22,v+H+.4);if(j<g.floors-1&&!low)belt(D,.07,v-.5,v-.32)
  // Every other floor has balconies like the rail of a ship.
  if(j%2&&!low)for(const s of [-1,1]){const u=s*(h-R-2.2);if(abs(u-t0)<tw+3)continue;f.box(S,u-2.2,u+2.2,v-1.1,v-.9,0,1.5,'k');for(const y of [.35,.65,.95])b.pipe(P.white(),[f.at(u-2.2,v-.9+y,.1),f.at(u-2.2,v-.9+y,1.4),f.at(u+2.2,v-.9+y,1.4),f.at(u+2.2,v-.9+y,.1)],.03,5)}}
 belt(S,.35,top+.8,top+1.25);belt(D,.12,top+.2,top+.55)
 // The stem of the house: steps back at the sides, fins that run up past the roof, the name on it.
 const H=top+7.4;for(const [w,o,v] of [[tw+1.5,.5,top+2.6],[tw+.7,.95,top+4.8],[tw,1.5,H]])f.box(W,t0-w,t0+w,base-.4,v,-2.6,o,'b');for(let i=0;i<=g.fins;i++){const u=t0-tw*.62+i*tw*1.24/max(1,g.fins);f.box(S,u-.17,u+.17,base+1,H+1.8+(g.fins>1&&i>0&&i<g.fins?1.6:0),-.8,2.25,'b')}f.box(S,t0-tw-.25,t0+tw+.25,H-.05,H+.45,-2.8,1.8)
 {const c=f.at(t0,0,-.6);b.turn(S,c[0],c[2],[[1.4,H+.4],[1.4,H+1.5],[1,H+1.6],[1,H+2.7],[.55,H+2.8],[.4,H+4.4],[.1,H+5],[.05,H+9]],low?8:14)}
 // The name stands upright on the stem in letters of light.
 const L=g.name.length,lh=min(1.75,(top-base-1)/L),p=k.print.face('hotel'+g.name,150,round(150*L*.92),(c,w,H2)=>{c.fillStyle='#'+new T.Color(g.glow).multiplyScalar(.26).getHexString();c.fillRect(0,0,w,H2);c.fillStyle='#fff6ea';c.strokeStyle='#'+new T.Color(g.glow).getHexString();c.lineWidth=7;c.textAlign='center';c.textBaseline='middle';c.font='700 138px "Barlow Condensed",sans-serif';[...g.name].forEach((l,i)=>{const y=(i+.54)*H2/L;c.strokeText(l,w/2,y);c.fillText(l,w/2,y)})})
 {const u=t0+tw*.0,v1=top+3.4,v0=v1-L*lh;f.box(S,u-.95,u+.95,v0-.3,v1+.3,1.4,2.5,'k');k.print.quad(f.at(u-.8,v0,2.56),f.at(u+.8,v0,2.56),f.at(u+.8,v1,2.56),f.at(u-.8,v1,2.56),p)
  tubes.push({r:.07,c:g.glow,pts:[f.at(u-.92,v0-.2,2.62),f.at(u-.92,v1+.2,2.62),f.at(u+.92,v1+.2,2.62),f.at(u+.92,v0-.2,2.62),f.at(u-.92,v0-.2,2.62)]})}
 // Light along the eyebrows of the first and the last floor and up the edges of the stem.
 for(const [v,c,o] of [[top+1.36,g.glow,.4],[top+.66,g.glow2,.2],[base+1.05+1.65+.5,g.glow2,.84]] as [number,number,number][]){const n=low?4:8,pt:P3[]=[];pt.push(f.at(-h-o,v,-g.d*.8));for(let i=0;i<=n;i++){const a=PI/2*i/n;pt.push(f.at(-h+R-(R+o)*cos(a),v,-R+(R+o)*sin(a)))}for(let i=0;i<=n;i++){const a=PI/2*i/n;pt.push(f.at(h-R+(R+o)*sin(a),v,-R+(R+o)*cos(a)))}pt.push(f.at(h+o,v,-g.d*.8));tubes.push({r:.075,c,pts:pt})}
 for(const s of [-1,1])tubes.push({r:.08,c:g.glow2,pts:[f.at(t0+s*(tw+.02),base+1,1.56),f.at(t0+s*(tw+.02),H,1.56)]});tubes.push({r:.07,c:g.glow,pts:[f.at(t0,H+5,-.55),f.at(t0,H+9.4,-.55)]})
 // Ground floor: a porch on round pillars over a terrace, awnings, people at breakfast.
 f.box(D,-h+.6,h-.6,0,base,-g.d,-1.2,'b');for(let i=0;i<round(g.w/4);i++){const u=-h+2.2+i*(g.w-4.4)/(round(g.w/4)-1);f.box(paint('glass',0x3f6a72),u-1.4,u+1.4,.8,3.9,-1.2,-1.14,'k')}
 f.box(S,-h-1.4,h+1.4,base-.75,base-.1,-1.2,5.6,'k');f.box(paint('render',g.wall),-h-1.5,h+1.5,base-.5,base-.32,-1,5.75,'k');for(let i=0;i<=5;i++){const p=f.at(-h+(i+.0)*g.w/5,0,4.7);b.turn(S,p[0],p[2],[[.5,.7],[.36,1],[.36,base-1.1],[.52,base-.75]],low?8:14)}f.box(cream(),-h-2,h+2,0,.7,-1.2,6.6,'bk');tubes.push({r:.07,c:g.glow,pts:[f.at(-h-1.5,base-.05,5.7),f.at(h+1.5,base-.05,5.7)]})
 for(let i=0,c=low?4:13;i<c;i++){const p=f.at(-h+2+k.r()*(g.w-4),0,2+3.4*k.r());k.person(p[0],.7,p[2],k.r()<.3,k.r()*6)}
 // Sun roof with parasols.
 for(let i=0;i<(low?2:5);i++){const u=-h+3+i*(g.w-6)/4;if(abs(u-t0)<tw+3)continue;const p=f.at(u,0,-4.4);b.pipe(P.white(),[[p[0],top,p[2]],[p[0],top+3,p[2]]],.05,4);b.turn(paint('canvas',i%2?0xffffff:g.wall),p[0],p[2],[[1.7,top+2.4],[.05,top+3.1]],8)}
}

// ---------------------------------------------------------------- the beach
// A guard's tower: a cabin with rounded eaves on splayed legs, a ramp, a flag.
function guard(b:Body,x:number,z:number,yaw:number,c:number[],s:number,low:boolean,tubes:Tube[]){
 const f=new Face(b,x,-.05,z,yaw),W=paint('timber',c[0]),V=paint('timber',c[1]),S=paint('timber',0xfffaf0),k=(v:number)=>v*s,box=(m:T.Material,u0:number,u1:number,v0:number,v1:number,o0:number,o1:number,skip='')=>f.box(m,k(u0),k(u1),k(v0),k(v1),k(o0),k(o1),skip),at=(u:number,v:number,o:number)=>f.at(k(u),k(v),k(o))
 for(const i of [-1,1])for(const j of [-1,1])b.bar(S,at(i*2.1,0,j*1.9),at(i*1.6,2.1,j*1.4),k(.22),k(.22));for(const j of [-1,1]){b.bar(S,at(-2,.3,j*1.82),at(1.7,1.9,j*1.5),k(.08),k(.14));b.bar(S,at(2,.3,j*1.82),at(-1.7,1.9,j*1.5),k(.08),k(.14))}
 box(S,-2.7,2.7,2.1,2.28,-2.2,3);const n=low?5:11;for(let i=0;i<n;i++){const u=-1.7+3.4*i/n;box(i%2?S:W,u,u+3.4/n,2.28,4.7,-1.7,1.1,'b')}box(V,-1.05,1.05,3.1,4.2,1.1,1.16,'k');box(paint('glass',0x4f8790),-.95,.95,3.2,4.1,1.16,1.18,'k');box(S,-1.2,1.2,2.95,3.1,1.1,1.4,'k')
 // The roof lifts to the sea like the brim of a hat, with a round fin on it.
 membrane(b,V,(u,v)=>at(-2.5+5*u,4.75+.5*v*v+.18*sin(PI*u),2.6-5*(1-v)*1),low?4:8,low?3:6,true);for(const [v,o] of [[0,-2.4],[1,2.6]])b.pipe(S,Array.from({length:9},(_,i)=>at(-2.5+5*i/8,4.75+.5*v+.18*sin(PI*i/8),o)),k(.09),5)
 for(let i=0;i<(low?4:9);i++){const a=PI*i/(low?4:9),e=PI*(i+1)/(low?4:9);b.leaf(W,at(1.15*-cos(a),4.9+1.15*sin(a),.2),at(1.15*-cos(e),4.9+1.15*sin(e),.2),at(1.15*-cos(e),4.8,.2),at(1.15*-cos(a),4.8,.2))}tubes.push({r:.035*s,c:c[2],pts:Array.from({length:11},(_,i)=>at(-1.2*cos(PI*i/10),4.92+1.2*sin(PI*i/10),.24))})
 for(const [a,c2] of [[[-2.6,0,2.9],[2.6,0,2.9]],[[-2.6,0,-2.1],[-2.6,0,2.9]],[[2.6,0,1],[2.6,0,2.9]]] as [P3,P3][])for(const v of [2.7,3.1])b.bar(S,at(a[0],v,a[2]),at(c2[0],v,c2[2]),k(.07),k(.09));for(const [u,o] of [[-2.6,2.9],[2.6,2.9],[-2.6,-2.1],[-2.6,.4],[2.6,1],[0,2.9]])b.bar(S,at(u,2.2,o),at(u,3.15,o),k(.09),k(.09))
 b.bar(S,at(2.7,2.2,-1),at(7.4,.05,-1),k(1.5),k(.12));for(const o of [-1.75,-.25]){b.bar(S,at(2.7,3.1,o),at(7.2,1,o),k(.07),k(.09));for(let i=0;i<4;i++)b.bar(S,at(3+i*1.3,2.1-i*.59,o),at(3+i*1.3,3-i*.6,o),k(.07),k(.07))}
 b.pipe(P.white(),[at(-2.3,2.2,-1.9),at(-2.3,8.4,-1.9)],k(.05),5);b.leaf(paint('canvas',0x2f9e58),at(-2.3,7.4,-1.9),at(-.7,7.3,-1.7),at(-.7,8.2,-1.8),at(-2.3,8.3,-1.9));b.turn(paint('fibre',0xe9572b),...((p:P3)=>[p[0],p[2]] as [number,number])(at(1.7,0,1.25)),[[k(.12),k(2.5)],[k(.2),k(2.7)],[k(.2),k(3.1)],[k(.05),k(3.3)]],8)
}
// A white ship on her way south, seven decks and a raked funnel.
function ship(root:T.Group,low:boolean){
 const b=new Body(),W=paint('steel',0xfbf9f2),N=paint('steel',0x1f3f63),G=paint('glass',0x35545f),n=low?14:30,L=96,rim=(t:number,q:number):[number,number]=>{const u=-1+2*t;return [u*L*(u>0?1+.07*q:1),13*(1-max(0,u)**2.6)*(1-.22*max(0,-u)**4)]}
 for(let i=0;i<n;i++)for(const e of [-1,1])for(const [m,y0,y1] of [[N,-1,6],[W,6,14]] as [T.Material,number,number][]){const a=rim(i/n,y0/14),c=rim((i+1)/n,y0/14),d=rim((i+1)/n,y1/14),g=rim(i/n,y1/14),p:P3[]=[[a[0],y0,e*a[1]],[c[0],y0,e*c[1]],[d[0],y1,e*d[1]],[g[0],y1,e*g[1]]];b.quad(m,...(e>0?p:[p[1],p[0],p[3],p[2]]) as [P3,P3,P3,P3])}
 b.slab(W,-2,14,0,170,.6,24);for(let j=0;j<7;j++){const x0=-82+j*3.4,x1=64-j*6.4-(j>4?8:0),y=14.3+j*3;b.slab(W,(x0+x1)/2,y+.6,0,x1-x0,1.3,23-j*.8,'b');b.slab(G,(x0+x1)/2,y+1.9,0,x1-x0-1,1.5,22.2-j*.8,'tb');b.slab(W,(x0+x1)/2,y+2.8,0,x1-x0+1.6,.5,24-j*.8);if(!low)for(let x=x0+2;x<x1;x+=3.6)for(const e of [-1,1])b.slab(W,x,y+1.9,e*(11.2-j*.4),.5,1.6,.4,'tb')}
 for(const x of [-34,-22])limb(b,paint('steel',0xf28f79),[[x,34,0],[x-3.4,46,0]],[[7,9],[6,7.6]],[0,0,1]);b.pipe(W,[[18,35,0],[16,48,0]],.7,6,.2)
 const g=group(root,372,-1.1,-560);g.rotation.y=PI-.36;b.into(g);settle(g,{cast:false});aired(g,1.2,1);g.name='White ship'
 const s=new Body();for(const [x,z,h,c] of [[190,-260,11,0xffffff],[262,-330,12,0xf9a08f],[330,-240,11,0xffffff],[236,-470,12,0x54b9b4],[420,-420,12,0xffffff],[176,-420,11,0xffd36a]]){s.bar(W,[x-3.2,-.6,z],[x+3.4,-.6,z],1.6,.8);s.pipe(P.zinc(),[[x+.6,-.8,z],[x+.6,h,z]],.08,4);s.leaf(paint('canvas',c),[x+.5,.6,z],[x-3.4,.7,z+.6],[x-1.8,h*.6,z+.4],[x+.5,h-.3,z]);s.leaf(paint('canvas',c),[x+3.4,.2,z],[x+.9,.6,z+.4],[x+.85,h*.7,z+.1],[x+.8,h*.74,z])}
 const o=group(root);s.into(o);settle(o,{cast:false});o.name='Sails'
}
const back=():Tier[]=>{const T:Tier[]=[],at=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
 // The avenue runs north: slab after slab with round ends, paler with every one.
 const add=(deg:number,d:number,rx:number,rz:number,h:number,wall:number,way:0|1|2|3,glass=0x5c97a3)=>{const [x,z]=at(deg,d),N=20,p=Array.from({length:N},(_,i)=>{const a=2*PI*(i+.5)/N,c=cos(a),s=sin(a),e=.42;return [x+rx*Math.sign(s)*abs(s)**e,z+rz*Math.sign(c)*abs(c)**e]}).flat();T.push({p,b:0,h,glass,wall,way,round:true,storey:3.4},{p:plan(x,z,rx*.4,rz*.6,12),b:h,h:h+7,glass,wall,way:4,round:true})}
 add(-19,330,22,12,74,0xfaf4e6,1);add(-10.6,420,16,14,88,0xf6e3d3,1);add(-4.2,360,20,11,62,0xffffff,1);add(1.4,470,15,15,98,0xf7f1e4,1,0x4b8da0);add(5.8,430,19,11,66,0xf3d3c6,1);add(9.4,540,14,14,104,0xeef3ee,0,0x7fb7bf);add(12.4,520,18,10,72,0xfbf6ea,1);add(15.2,640,15,13,96,0xf6e6cf,1);add(17.4,760,18,12,84,0xffffff,1);add(-24.5,300,16,12,58,0xd9ebe6,1);add(-15,560,20,14,116,0xeef2ee,0,0x6fa9b4)
 return T}
// The pavement of the drive: cars older than their drivers along the kerb, breakfast under parasols
// before every hotel. On the sand a ring for the riders and a deck of theirs under a sail.
function drive(k:Work,land:T.Object3D,low:boolean){
 const {b}=k;b.slab(paint('concrete',0x8f8d88),-37,.02,-85.4,122,.1,3.6,'b',[1,0,0]);for(const [x,c,t,y] of [[-78,0x6fb9b4,.2,0],[-69.6,0xf0a79c,.1,.04],[-58,0xf3eddc,.3,0],[-43.4,0x3f5f7a,.1,-.03],[-30.4,0xd9b552,.4,0],[-22.8,0xf6f0e2,.1,.05],[-6.4,0xc85a50,.2,0],[2,0x8fb8a0,.1,-.04],[14.2,0x2c3338,.3,0]] as number[][])motor(b,x,.08,-85.4,y+(c%2?PI:0),c,t)
 const spots:[number,number][]=[];for(let i=0;i<22;i++){const x=-84+i*4.9+1.6*sin(i*2.7);if(sin(i*1.7)>-.55)spots.push([x,-82-1.3*sin(i*3.1)])}tables(k,spots,.1,[0xfaf4e6,0xf28f8a,0x67bfb9,0xf4d27a],201,true)
 const ride=schooling(k,{x0:29,x1:60,z0:-101,z1:-82,y:.02,sand:0xeadcc0,edge:'white',poles:[[0x67bfb9,0xfaf4e6],[0xf28f8a,0xfaf4e6]],gate:36,seed:20});loft(k,{x:35.5,y:0,z:-73.4,yaw:-.06,w:11.5,d:5.6,h:3.2,floor:paint('timber',0xc6a77c),post:white(),front:[0xfaf4e6,0x67bfb9],shade:{c1:0xfaf4e6,c2:0xfaf4e6,rise:1.0,wave:.25},seed:202,full:.75})
 masts(b,([[23.4,-83],[29,-79.6],[42.8,-80.4],[61.6,-80]] as number[][]).map(([x,z])=>[x,0,z] as P3),12,i=>[[0xf28f8a],[0x67bfb9,0xfaf4e6],[0xf4d27a],[0xfaf4e6]][i],low,20);herd(land,[...ride,{x:26.6,y:0,z:-79.6,yaw:1.1,coat:.7,gait:'stand'}]);k.person(27.8,0,-78.8,false,-1.9)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1201),{b}=k,low=m.low,land=group(m.sc),tubes:Tube[]=[];land.name='Ocean Drive'
 for(const g of row)hotel(k,g,tubes,low);drive(k,land,low)
 guard(b,25,-75,-.32,[0xf7a6a0,0x4fc0ba,aqua],1.9,low,tubes);guard(b,66,-34,-1.25,[0xffd36a,0xf28fb0,pink],1.75,low,tubes);guard(b,68,26,-1.5,[0x9fd8e6,0xf7a27a,amber],1.6,low,tubes)
 // A walk of pink and cream terrazzo before the hotels, low walls with sea oats behind them.
 b.slab(paint('stone',0xf2dccb),-37,.03,-76.5,120,.1,14,'b',[1,0,0]);for(let i=0;i<15;i++)b.slab(paint('stone',i%2?0xe8a99c:0xfaf2e2),-93+i*8,.085,-76.5,1.2,.03,14,'b');b.slab(white(),-37,.5,-69.2,118,1,.6,'b',[1,0,0]);b.slab(paint('render',0x67bfb9),-37,1.05,-69.2,118.4,.14,.8,'',[1,0,0])
 for(let i=0,c=low?16:64;i<c;i++)k.person(-90+110*k.r(),.1,-71-10*k.r(),false,(k.r()-.5)*2+(k.r()<.4?PI:0));for(let i=0,c=low?8:34;i<c;i++)k.person(22+54*k.r(),-.05,-66-24*k.r(),k.r()<.3,k.r()*6)
 towers(land,back(),{murk:1.6,k:2.4,name:'Collins Avenue'});ship(land,low);crescent(land,low)
 stand({...m,at:side1(),side:1},tubes);neon(land,tubes,m.night?3.4:1.7);const root=end();root.name='Deco hotels';return root
}
const side1=()=>{const o=new T.Object3D();o.position.set(-45,0,0);o.rotation.y=PI/2;return o}
const palm=(x:number,z:number,h:number,i:number)=>({kind:'palm' as const,x,z,h,w:h*.34,yaw:i*2.4,tint:.92+.2*abs(sin(i*7))})
export const miami:Setting={
 roofs:{1:{build:()=>undefined,way:'cast',open:shade,full:.82}},build,
 fair:{open:[false,false,true,false],clear:[70,32,30,30],halls:0,shops:1,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(h>24)&&!(h&&z<-40&&z>-560&&x>-190)&&!(z<-60&&z>-112&&x>-110&&x<60)&&!(x>46&&z>-120&&z<80)&&!(x<-44&&x>-78&&abs(z)<66),
  plants:[...[-101,-70,-68.5,-36,-34.6,-6.6,-5,22.4,25,43].map((x,i)=>palm(x,-79.5-1.6*(i%2),9.5+3.4*abs(sin(i*3.3)),i)),...[[56,-70],[72,-58],[60,-16],[74,-8],[61,8],[76,44],[63,48],[86,-84],[70,-92]].map(([x,z],i)=>palm(x,z,8.5+3.6*abs(sin(i*2.1)),i+20))]}
}
