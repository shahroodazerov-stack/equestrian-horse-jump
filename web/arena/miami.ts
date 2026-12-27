// Miami Beach, with the ring on the sand. Four hotels of the thirties look down
// on it: round corners, eyebrows over the windows, fins, neon that sleeps until
// dusk. A striped awning in eight waves runs over the rows. On the
// other side the ocean, lifeguard towers in ice cream colours and a white ship.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {Body,type P3} from './body'
import {herd,loft,masts,schooling,tables} from './far-end'
import {asleep,hotel,type Hotel} from './hotels'
import {lot,motor,washed} from './lived'
import {plan as city} from '../skyline/miami'
import {Face,limb,membrane,neon,type Tube} from './joinery'
import {pool} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ripple} from './sward'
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
// Built one after another between 1934 and 1941, see hotels.ts.
const row:Hotel[]=[
 {x:-86,w:29,d:19,floors:9,wall:0xeeb3a6,band:0xf6e6d2,stem:0xf3c9b8,trim:0xf8f0df,glow:pink,glow2:aqua,name:'HALF MOON',tower:-.16,fins:3,way:0},
 {x:-52,w:31,d:18,floors:7,wall:0xf6efdf,band:0x5fa9a3,stem:0xf6efdf,trim:0xf3ead6,glow:aqua,glow2:pink,name:'SEAGRAPE',tower:-.12,fins:1,way:1},
 {x:-20.5,w:25,d:18,floors:9,wall:0xf0d9a2,band:0xd98f5c,stem:0xf4e6c4,trim:0xf8f1e0,glow:amber,glow2:pink,name:'CORAL TIDE',tower:.3,fins:3,way:2},
 {x:8,w:26,d:17,floors:6,wall:0xa6cfcd,band:0xe9dfc8,stem:0x86b9ba,trim:0xf8f1e2,glow:violet,glow2:aqua,name:'SALT & SUN',tower:-.3,fins:2,way:3}]
const line=-90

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
// The sea begins at SHORE and climbs a little with the distance, else no wave of it would show over the boards.
const SHORE=104,tideAt=(x:number)=>.04+22*(1-Math.exp(-max(0,x-SHORE)/420))+6*(1-Math.exp(-max(0,x-190)/160))
function sea(root:T.Object3D,low:boolean){
 const g=group(root),b=new Body(),F=paint('canvas',0xf4f8f4),T_=paint('glass',0x7fcfc0),W=paint('timber',0x6d5f50)
 // Green over the sand bar, blue behind it, dark where it falls away to the stream.
 for(const [x0,x1,c] of [[SHORE,150,0x3d8f82],[150,196,0x1f6f7a],[196,1500,0x0d3f5e]] as const){const m=pool(g,{x0,x1,z0:-1000,z1:760,y:0,colour:c,name:'Atlantic',lift:[2000,3000,1]}),p=m.geometry.getAttribute('position') as T.BufferAttribute;for(let i=0;i<p.count;i++)p.setY(i,tideAt(p.getX(i)));p.needsUpdate=true}
 aired(g,2.2,1.2)
 // Three lines of surf. Each breaks in pieces, stands up as a green lip with white on it and runs out over the sand.
 const step=low?14:5;for(const [o,h] of [[4,.55],[17,.90],[41,.60]] as const)for(let z=-330;z<250;z+=step){const f=ripple(z*.021+o,o)*1.9-.95+.3*(lot([z,o,1])-.5);if(f<.12)continue;const at=(q:number)=>SHORE+o+3.4*sin(q*.031+o)+2*sin(q*.11+o*3),H=(q:number)=>h*max(.15,min(1,ripple(q*.021+o,o)*1.5-.3)),e=z+step*(.9+.2*lot([z,2,o])),x0=at(z),x1=at(e),y0=tideAt(x0),y1=tideAt(x1)
  b.leaf(T_,[x0-.3,y0,z],[x1-.3,y1,e],[x1+.25,y1+H(e)*.7,e],[x0+.25,y0+H(z)*.7,z],[0,0,1]);b.leaf(F,[x0-.15,y0+H(z)*.55,z],[x1-.15,y1+H(e)*.6,e],[x1+.7,y1+H(e),e],[x0+.7,y0+H(z),z],[0,0,1]);b.leaf(F,[x0+.7,y0+H(z),z],[x1+.7,y1+H(e),e],[x1+3.6*f,y1+.10,e],[x0+3.2*f,y0+.10,z],[0,0,1]);if(o<20)b.leaf(F,[x0-1.2-2.2*f,tideAt(x0-2)+.05,z],[x1-1.0-1.6*f,tideAt(x1-2)+.05,e-.6],[x1-.2,y1+.05,e],[x0-.2,y0+.05,z],[0,0,1])}
 // What a storm has left of the fishing pier. The pelicans hold it now.
 for(let i=0;i<13;i++)for(const s of [-1,1]){const q=lot([i,s,4]);if(q<.2)continue;const x=SHORE+2+i*4.6,z=-58+s*2.1+.5*q,y=tideAt(x),t=y+1.5+2.4*q-.05*i;b.pipe(W,[[x+.3*(q-.5),y-1,z],[x,t,z]],.24,low?5:8,.20);if(i<8&&q>.62)b.bar(W,[x,t-.5,z-s*4.4],[x,t-.4,z],.24,.24);if(q>.45&&i%2===0){const C=paint('canvas',0x8d8578),D=paint('canvas',0xeee6d2),Y=paint('timber',0xc99a5a);b.pipe(C,[[x-.5,t+.12,z],[x-.2,t+.3,z],[x+.2,t+.42,z],[x+.35,t+.40,z]],.12,6,.22,true);b.pipe(D,[[x+.3,t+.42,z],[x+.46,t+.75,z],[x+.36,t+1.02,z],[x+.44,t+1.16,z]],.10,6,.085,true);b.pipe(Y,[[x+.46,t+1.14,z],[x+.86,t+.82,z]],.07,5,.02)}}
 const k=group(root);b.into(k);settle(k,{cast:false});aired(k,1,1.1);k.name='Surf and pier'
}
function ship(root:T.Group,low:boolean){
 const b=new Body(),W=paint('steel',0xfbf9f2),N=paint('steel',0x1f3f63),G=paint('glass',0x35545f),n=low?14:30,L=96,rim=(t:number,q:number):[number,number]=>{const u=-1+2*t;return [u*L*(u>0?1+.07*q:1),13*(1-max(0,u)**2.6)*(1-.22*max(0,-u)**4)]}
 for(let i=0;i<n;i++)for(const e of [-1,1])for(const [m,y0,y1] of [[N,-1,6],[W,6,14]] as [T.Material,number,number][]){const a=rim(i/n,y0/14),c=rim((i+1)/n,y0/14),d=rim((i+1)/n,y1/14),g=rim(i/n,y1/14),p:P3[]=[[a[0],y0,e*a[1]],[c[0],y0,e*c[1]],[d[0],y1,e*d[1]],[g[0],y1,e*g[1]]];b.quad(m,...(e>0?p:[p[1],p[0],p[3],p[2]]) as [P3,P3,P3,P3])}
 b.slab(W,-2,14,0,170,.6,24);for(let j=0;j<7;j++){const x0=-82+j*3.4,x1=64-j*6.4-(j>4?8:0),y=14.3+j*3;b.slab(W,(x0+x1)/2,y+.6,0,x1-x0,1.3,23-j*.8,'b');b.slab(G,(x0+x1)/2,y+1.9,0,x1-x0-1,1.5,22.2-j*.8,'tb');b.slab(W,(x0+x1)/2,y+2.8,0,x1-x0+1.6,.5,24-j*.8);if(!low)for(let x=x0+2;x<x1;x+=3.6)for(const e of [-1,1])b.slab(W,x,y+1.9,e*(11.2-j*.4),.5,1.6,.4,'tb')}
 for(const x of [-34,-22])limb(b,paint('steel',0xf28f79),[[x,34,0],[x-3.4,46,0]],[[7,9],[6,7.6]],[0,0,1]);b.pipe(W,[[18,35,0],[16,48,0]],.7,6,.2)
 const g=group(root,372,tideAt(372)-.4,-560);g.rotation.y=PI-.36;b.into(g);settle(g,{cast:false});aired(g,1.2,1);g.name='White ship'
 const s=new Body();for(const [x,z,h,c] of [[190,-260,11,0xffffff],[262,-330,12,0xf9a08f],[330,-240,11,0xffffff],[236,-470,12,0x54b9b4],[420,-420,12,0xffffff],[176,-420,11,0xffd36a]]){const y=tideAt(x)+.75;s.bar(W,[x-3.2,y-.6,z],[x+3.4,y-.6,z],1.6,.8);s.pipe(P.zinc(),[[x+.6,y-.8,z],[x+.6,y+h,z]],.08,4);s.leaf(paint('canvas',c),[x+.5,y+.6,z],[x-3.4,y+.7,z+.6],[x-1.8,y+h*.6,z+.4],[x+.5,y+h-.3,z]);s.leaf(paint('canvas',c),[x+3.4,y+.2,z],[x+.9,y+.6,z+.4],[x+.85,y+h*.7,z+.1],[x+.8,y+h*.74,z])}
 // Two close in, seen from the side as they run along the bar.
 for(const [x,z,h,c] of [[176,34,13,0xf9f4ea],[205,-46,14,0xe8705c],[262,-8,13,0xf4d27a]]){const y=tideAt(x)+.4,q=(u:number,v:number):P3=>[x+.12*v,y+v,z+u];s.bar(paint('steel',0x23435e),q(-4,.3),q(4.2,.45),1.8,.9);s.pipe(P.zinc(),[q(.5,.4),q(.35,h)],.09,4);s.leaf(paint('canvas',c),q(.3,1.4),q(-4.2,1.5),q(-2.1,h*.6),q(.25,h-.2));s.leaf(paint('canvas',c===0xe8705c?0xf9f4ea:c),q(4.2,.9),q(.8,1.3),q(.75,h*.7),q(.7,h*.78))}
 const o=group(root);s.into(o);settle(o,{cast:false});o.name='Sails'
}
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
 for(const g of row)hotel(k,g,line,tubes,low);drive(k,land,low)
 guard(b,25,-75,-.32,[0xf7a6a0,0x4fc0ba,aqua],1.9,low,tubes);guard(b,66,-34,-1.25,[0xffd36a,0xf28fb0,pink],1.75,low,tubes);guard(b,68,26,-1.5,[0x9fd8e6,0xf7a27a,amber],1.6,low,tubes)
 // A walk of pink and cream terrazzo before the hotels, low walls with sea oats behind them.
// Poured in fields between brass, no two mixed alike, and worn pale where the way to the water runs.
 b.slab(paint('stone',0xd9c4b0),-37,.03,-76.5,120,.1,14,'b',[1,0,0]);for(let x=-97,i=0;x<23;i++){const w=min(23-x,3+5*lot([i,3,7]));for(let j=0;j<(low?2:4);j++){const d=14/(low?2:4),t=.82+.24*lot([i,j,2]),c=i%5===2?0x8fb8ae:i%3===1?0xdf9d90:0xf1e2cd;washed(b,[t,t*.99,t*.97],()=>b.slab(paint('stone',c),x+w/2,.085,-83.5+(j+.5)*d,w-.09,.03,d-.09,'b'))}x+=w}
 b.slab(white(),-37,.5,-69.2,118,1,.6,'b',[1,0,0]);b.slab(paint('render',0x67bfb9),-37,1.05,-69.2,118.4,.14,.8,'',[1,0,0])
 for(let i=0,c=low?16:64;i<c;i++)k.person(-90+110*k.r(),.1,-71-10*k.r(),false,(k.r()-.5)*2+(k.r()<.4?PI:0));for(let i=0,c=low?8:34;i<c;i++)k.person(22+54*k.r(),-.05,-66-24*k.r(),k.r()<.3,k.r()*6)
 sea(land,low);ship(land,low)
 stand({...m,at:side1(),side:1},tubes);{const on=m.night||!!m.evening;neon(land,on?tubes:asleep(tubes),on?3:.62)}const root=end();root.name='Deco hotels';return root
}
const side1=()=>{const o=new T.Object3D();o.position.set(-45,0,0);o.rotation.y=PI/2;return o}
const palm=(x:number,z:number,h:number,i:number)=>({kind:'palm' as const,x,z,h,w:h*.34,yaw:i*2.4,tint:.92+.2*abs(sin(i*7))})
export const miami:Setting={
 roofs:{1:{build:()=>undefined,way:'cast',open:shade,full:.82}},build,
 fair:{open:[false,false,true,false],clear:[70,32,30,30],halls:0,shops:1,rows:[],cameras:[[51.8,68.5,0]]},
 land:{city,keep:(x,z,h)=>!(h>24)&&!(h&&z<-40&&z>-560&&x>-190)&&!(z<-60&&z>-112&&x>-110&&x<60)&&!(x>46&&z>-120&&z<80)&&!(x<-44&&x>-78&&abs(z)<66),
  plants:[...[-101,-70,-68.5,-36,-34.6,-6.6,-5,22.4,25,43].map((x,i)=>palm(x,-79.5-1.6*(i%2),9.5+3.4*abs(sin(i*3.3)),i)),...[[56,-70],[72,-58],[60,-16],[74,-8],[61,8],[76,44],[63,48],[86,-84],[70,-92]].map(([x,z],i)=>palm(x,z,8.5+3.6*abs(sin(i*2.1)),i+20))]}
}
