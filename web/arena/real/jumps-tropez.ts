// What stands in the ring behind Pampelonne beach and nowhere else, after photographs of its Grand Prix weeks: the white
// ovals of the show on their curved feet, small lighthouses with a blue lantern, palms with a sun and a wave sawn from
// board, a blue block one could walk through, ribbed crates stacked in lime green, square posts with an agate printed on
// them. The scrolls of the tour come in orange here.
import {M,painted,type Mat,type P2} from '../fences-craft'
import {arc,cos,PI,sin} from '../fences-parts'
import {crook,harbour,saw,swags} from './jumps-monaco'
import {faces,look,print,rubber,sole,W,white,type Look,type Wing} from './jump-kit'

const {min,max}=Math
const foot=(k:Parameters<typeof sole>[0],x:number,m:Mat=white,w=.08,l=.74)=>{k.box(m,x,.035,0,w,.06,l,{b:.010});for(const e of [-1,1])k.box(rubber,x,.006,e*(l/2-.06),w+.01,.012,.09,{b:0})}

// A drum of white board, oval, as deep as a hand is long; its foot sweeps out like the wash of a boat.
const ovals:Wing=({k,H},mir,site)=>{
 const cx=.665,rx=.375,ry=.505,cy=H+.03-ry,navy=painted(0x1f2d4d,{rough:.36,wear:.3}),grey=painted(0xc9ccd0,{rough:.4,wear:.3}),n=k.low?20:44,egg=(a:number,b:number):P2[]=>Array.from({length:n},(_,i)=>{const t=2*PI*i/n;return [cx+a*cos(t)*(1+.05*sin(t)),cy+b*sin(t)] as P2})
 k.cut(white,egg(rx,ry),0,.135,{b:.006,holes:[egg(rx-.028,ry-.028).reverse()]});k.cut(white,egg(rx-.026,ry-.026),0,.108,{b:0});faces(k,print(site,'oval',mir,[.06,.06,.94,.94]),cx,cy+.005,.50,.66,.109)
 k.cut(white,[[.500,.055],[.800,.055],[.775,.24],[.800,.44],[.850,cy-ry*.86],[.480,cy-ry*.86],[.520,.44],[.525,.24]],0,.105,{b:.005})
 for(const [z,s] of [[.060,1],[-.060,-1]] as const){const p:P2[]=Array.from({length:k.low?7:15},(_,i)=>{const t=i/(k.low?6:14);return [.29+.95*t,.47-.40*t**.62+.075*sin(t*PI*1.15)*(1-t)] as P2});saw(k,white,p,.150,.040,z,.030);saw(k,grey,p.map(([x,y]):P2=>[x+.01,y-.008]),.070,.022,z+s*.017,.010);saw(k,navy,p.map(([x,y]):P2=>[x+.004,y+.052*(1-(x-.29)/1.05)]),.034,.012,z+s*.017,.012)}
 for(const x of [.36,.98])foot(k,x);k.box(white,.67,.045,0,.62,.045,.06,{b:.006})
}
// The light at the end of the mole, as tall as the uprights, a small one beside it.
const lights:Wing=({k,H},mir)=>{
 const sky=painted(0x4d9fd3,{rough:.34,wear:.35}),pale=painted(0xa9d3ea,{rough:.38,wear:.3}),dark=M('glaze',0x24384a,{rough:.15,wear:0}),n=k.low?10:22
 const tower=(x:number,h:number,q:number,z:number)=>{const s=h/1.70,b=.135*q
  k.box(white,x,.115*q,z,.30*q,.23*q,.30*q,{b:.008});for(const e of [0,PI])k.in(x,.10*q,z,()=>{k.box(sky,0,0,.151*q,.072*q,.10*q,.006,{b:0});k.ball(M('zinc',0xa9afb2,{metal:.6}),.022*q,0,.157*q,.007,6)},{ry:e})
  k.turn(white,[[b,.225*q],[b*.93,.50*s],[b*.72,1.08*s],[b*.66,1.22*s]],x,0,z,{n});for(const v of [.62,.92])k.turn(sky,[[b*(1.02-.29*v),v*s-.030],[b*(1.02-.29*v),v*s+.030]],x,0,z,{n})
  k.turn(sky,[[b*.66,1.20*s],[b*.98,1.245*s],[b*1.06,1.25*s],[b*1.06,1.285*s],[b*.62,1.29*s]],x,0,z,{n});k.turn(white,[[b*.60,1.285*s],[b*.60,1.34*s]],x,0,z,{n});k.turn(dark,[[b*.55,1.34*s],[b*.55,1.44*s]],x,0,z,{n});for(let i=0;i<(k.low?4:8);i++){const a=i*2*PI/(k.low?4:8);k.rod(white,[x+b*.57*cos(a),1.33*s,z+b*.57*sin(a)],[x+b*.57*cos(a),1.45*s,z+b*.57*sin(a)],.007,.007,4)}
  k.turn(pale,[[b*.64,1.44*s],[b*.66,1.465*s],[b*.60,1.47*s]],x,0,z,{n});k.turn(sky,[[b*.62,1.465*s],[b*.58,1.52*s],[b*.42,1.575*s],[b*.20,1.605*s],[b*.13,1.615*s],[b*.13,1.65*s],[b*.16,1.66*s],[b*.10,1.70*s],[0,1.71*s]],x,0,z,{n})
  // The rail of its gallery.
  if(!k.low){const r=b*1.0,y=1.285*s;k.turn(white,[[r,.052*s],[r+.006,.056*s],[r,.060*s]],x,y,z,{n});for(let i=0;i<10;i++){const a=i*PI/5;k.rod(white,[x+r*cos(a),y,z+r*sin(a)],[x+r*cos(a),y+.056*s,z+r*sin(a)],.004,.004,4)}}
 }
 tower(.50,H+.06,1.10,0);tower(mir?.93:.90,.98,.86,mir?.03:-.04)
}
// Sawn and painted for children: a sun, a palm, the sea in three colours.
const shore:Wing=({k,H},mir)=>{
 const f=H/1.70,sea=painted(0x2fb1cc,{rough:.4,wear:.4}),shoal=painted(0x8fd29a,{rough:.4,wear:.4}),bark=painted(0x7a4a28,{rough:.55,wear:.4}),leaf=painted(0x2f9e4f,{rough:.42,wear:.35}),rib=painted(0x1f7038,{rough:.45,wear:.2}),sun=painted(0xf08a24,{rough:.38,wear:.35}),n=k.low?8:18,cx=.74
 const bowl=(r:number,q:number,y:number,m:Mat,z:number)=>{const o:P2[]=[];for(let i=0;i<=n;i++){const t=PI+PI*i/n;o.push([cx+r*cos(t),y+r*.92*sin(t)])}for(let i=n;i>=0;i--){const t=i/n;o.push([cx-r+2*r*t,y+q*sin(t*PI*2.3+.5)*(1-.4*t)-.02])}k.cut(m,o.map(([x,v]):P2=>[x,max(.05,v)]),z,.030,{b:.003})}
 bowl(.50,.055,.555*f,white,-.016);bowl(.465,.050,.520*f,sea,.004);bowl(.36,.045,.425*f,shoal,.024);bowl(.25,.035,.325*f,white,.040)
 // The board that leans on the upright is as long as a man.
 {const o:P2[]=Array.from({length:k.low?14:30},(_,i)=>{const t=2*PI*i/(k.low?14:30);return [.375+.112*cos(t),.90*f+.80*f*sin(t)*(1-.0*cos(t))] as P2});k.cut(sun,o,-.045,.034,{b:.006});k.bar(white,[[.375,.16*f],[.375,1.64*f]],-.027,.014,.004)}
 k.cut(painted(0xf6c23a,{rough:.4,wear:.35}),arc(1.03,1.14*f,.155,.155,0,2*PI,k.low?12:26).slice(0,-1),-.040,.026,{b:.004})
 const top:P2=[mir?.80:.77,1.33*f],trunk:P2[]=Array.from({length:8},(_,i)=>{const t=i/7;return [cx-.02+(top[0]-cx+.02)*t+.055*sin(PI*t),.20+(top[1]-.20)*t] as P2});saw(k,white,trunk,.110,.075,.052,.012);saw(k,bark,trunk,.082,.048,.058,.022)
 if(!k.low)for(let i=1;i<9;i++){const t=i/9,j=min(6,Math.floor(t*7)),q=t*7-j,x=trunk[j][0]+(trunk[j+1][0]-trunk[j][0])*q,y=trunk[j][1]+(trunk[j+1][1]-trunk[j][1])*q;k.box(rib,x,y,.0700,.060-.022*t,.008,.002,{b:0,rz:.12})}
 for(const [a,l] of [[.10,.40],[.72,.38],[1.36,.33],[1.92,.33],[2.52,.38],[3.10,.41],[-.46,.36],[3.70,.36]] as const){
  const s=cos(a)<0?-1:1,at=(t:number,o:number):P2=>[top[0]+l*t*cos(a)-o*sin(a)*s*.9,top[1]+l*t*sin(a)-.24*l*t*t*Math.abs(cos(a))+o*Math.abs(cos(a))+o*.4],w=(t:number)=>.058*sin(PI*min(1,.12+.88*t))**.8,m=k.low?4:7,up=Array.from({length:m+1},(_,i)=>at(i/m,w(i/m)-(i%2&&i<m?.012:0))),dn=Array.from({length:m+1},(_,i)=>at(i/m,-w(i/m)*.85+(i%2&&i<m?.014:0))).reverse(),o=[...up,...dn.slice(1,-1)]
  k.cut(leaf,s>0?[...o].reverse():o,.066+.004*sin(a*3),.020,{b:0});k.bar(rib,[at(.05,0),at(.35,0),at(.65,0),at(.95,0)],.0785+.004*sin(a*3),.010,.006)
 }
 k.ball(bark,top[0],top[1]-.01,.078,[.036,.036,.014],k.low?6:10);for(const x of [.40,1.06])foot(k,x);k.box(white,.73,.085,0,.92,.07,.05,{b:.006})
}
// A block of board, deep enough to sit in, a round arch right through it.
const gateway:Wing=({k,H},mir,site)=>{
 const m=painted(0x1f4fa3,{rough:.36,wear:.35}),in_=painted(0x173c80,{rough:.5,wear:.3}),x0=.27,x1=1.06,h=H-.02,cx=(x0+x1)/2,r=.265,y=h-.62,d=.34,o:P2[]=[[x0,.02],[cx-r,.02],[cx-r,y],...arc(cx,y,r,r,PI,0,k.low?8:18).slice(1,-1),[cx+r,y],[cx+r,.02],[x1,.02],[x1,h],[x0,h]]
 k.cut(m,o,0,d,{b:.005});faces(k,print(site,'cross',mir,[.03,.030,.97,.188]),cx,h-.165,x1-x0-.06,.232,d);k.box(white,cx,h+.008,0,x1-x0+.02,.016,d+.02,{b:.003});for(const x of [(x0+cx-r)/2,(x1+cx+r)/2])k.box(in_,x,.035,0,(x1-x0)/2-r+.02,.07,d+.03,{b:.006})
}
// Crates of the vegetable market, ribbed, one in the other, in the green of the league.
const crates:Wing=({k,H},mir)=>{
 const a=painted(0x63d22b,{rough:.34,wear:.30}),b=painted(0x4db41e,{rough:.40,wear:.30}),pile=(x:number,z:number,n:number,w:number,s:number)=>{for(let i=0;i<n;i++){const y=.012+i*.0925,t=.030*sin(i*2.7+s*3),q=.004*sin(i*4.1+s);k.in(x+q,y,z-q,()=>{k.box(a,0,.075,0,w,.030,w,{b:k.low?0:.005});k.box(b,0,.030,0,w-.05,.062,w-.05,{b:0});if(!k.low)k.box(a,0,.034,0,w-.022,.014,w-.022,{b:0})},{ry:t})}}
 pile(.485,0,Math.floor((H-.02)/.0925),.39,1);pile(mir?.955:.985,mir?-.07:.05,mir?6:9,.39,2)
}
// Square posts with the picture of a cut stone all round, blue iron at the corners.
const agate:Wing=({k,H},mir,site)=>{
 void mir;const b=painted(0x2f74b8,{rough:.34,wear:.45}),h=H+.02,w=.27,x=.415;k.box(b,x,(h+.06)/2,0,w,h-.06,w,{b:.004});for(let i=0;i<4;i++)k.in(x,(h+.06)/2,0,()=>k.face(print(site,'agate',i%2===1),0,0,w/2+.0016,w-.030,h-.11),{ry:i*PI/2})
 k.box(b,x,h+.006,0,w+.02,.022,w+.02,{b:.004});for(const e of [-1,1]){k.box(b,x+e*.10,.035,0,.055,.06,.80,{b:.010});for(const s of [-1,1])k.box(rubber,x+e*.10,.006,s*.34,.06,.012,.08,{b:0})}
}
const own=(l:Look,band:readonly number[]):Look=>({...l,band})
const stone=[0x2a66b0,0xdfe9f3,0x7fb0dc,0xe9eef4,0x2f74b8,0xc8a560,0xdfe9f3,0x3b7fc2,0x9cc3e4]
export const beach={
 ovals:look(ovals,'wnwwwwwnw',[W,0x1f2d4d,W]),lights:look(lights,'wtwwtwwtw',[W,0x4d9fd3,W]),shore:look(shore,'wmwtwgwmw',[W,0xf08a24,0x2fb1cc]),gateway:look(gateway,'bwbwbwbwb',[0x1f4fa3,W,W]),
 crates:own(look(crates,'ggwgggwgg',[0x4db41e,W,W]),[0x63d22b,0x63d22b,W,0x63d22b,0x4db41e,0x63d22b,W,0x63d22b,0x63d22b]),
 crook:look(crook(0xe5661f),'mwwmwmwwm',[0xe5661f,W,W],swags(0xe5661f)),agate:own(look(agate,'bwbwbwbwb',[0x2f74b8,0xc8a560,W]),stone),
 pierced:own({...harbour.pierced},[0xf0b51d,W,0x6b3f8f,W,0xf0b51d,W,0x6b3f8f,W,0xf0b51d])
}
