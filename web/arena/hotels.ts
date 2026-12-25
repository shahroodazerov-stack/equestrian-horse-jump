// The hotels of Ocean Drive, invented. Four houses of the thirties by four hands: one with balconies like
// half drums, one with decks like a liner, one all fins, one where every guest hangs out a towel. The sea
// has had ninety years at the stucco: bleached on top, brown under the sills, patched where it fell.
import * as T from 'three'
import type {P3} from './body'
import {Face,limb,type Tube} from './joinery'
import {aerial,cooler,lot,washed} from './lived'
import {P,type Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,min,max,round,floor}=Math
type M=T.Material
export type Hotel={x:number,w:number,d:number,floors:number,wall:number,band:number,stem:number,trim:number,glow:number,glow2:number,name:string,tower:number,fins:number,way:0|1|2|3}
export const storey=3.35,base=5.2
const white=()=>paint('render',0xf6f1e4),towels=[0xf4efe2,0xe8634f,0x3f9db0,0xf2c14e,0xe7a3b4,0x2f5f8c,0xf4efe2],grey=(t:number,w=1):P3=>[t,t*(.985+.015*w),t*(.955+.045*w)]
const shift=(c:number,k:number)=>new T.Color(c).multiplyScalar(k).getHex()

// How the wall has aged at a spot. r is the height over the floor of its storey, brows at 2.92.
type Skin=(u:number,v:number)=>P3
const skin=(seed:number,top:number,brow:boolean,fresh?:(u:number,v:number)=>boolean):Skin=>(u,v)=>{
 const r=((v-base)%storey+storey)%storey,n=.5+.27*sin(u*.61+seed+1.4*sin(v*.23+seed*2))+.23*sin(v*.47-u*.29+seed*3),up=(v-base)/(top-base),new_=fresh?.(u,v)
 let t=new_?1.03:.80+.17*n+.08*up*up;if(!new_)t*=1-.16*max(0,1-up*6);if(brow&&r>1.7&&r<3)t*=1-.36*((r-1.7)/1.22)**1.3;if(!new_&&r<.8)t*=.93+.09*r
 const w=new_?1:.35+.65*n*(1-.4*max(0,1-up*4));return [t,t*(.975+.025*w),t*(.925+.075*w)]
}
const rows=(v0:number,v1:number,low:boolean)=>{const q=[v0];for(let j=0;base+j*storey<v1;j++)for(const r of low?[0,1.7,2.9]:[0,.75,1.7,2.4,2.92,3.12]){const v=base+j*storey+r;if(v>v0+.05&&v<v1-.05)q.push(v)}return [...q,v1]}
function sheet(f:Face,m:M,u0:number,u1:number,v0:number,v1:number,tone:Skin,low:boolean,o=0,step=low?4.4:1.5){
 const {b}=f,V=rows(v0,v1,low),n=max(1,round((u1-u0)/step)),U=(i:number)=>u0+(u1-u0)*i/n,l=f.way(0,1),z=f.way(0,0,1);b.wall(m,f.yaw,f.at(u0,v0,o),f.at(u1,v0,o),f.y+v0,f.y+v1,l)
 for(let i=0;i<n;i++)for(let j=1;j<V.length;j++){const p=[[U(i),V[j-1]],[U(i+1),V[j-1]],[U(i+1),V[j]],[U(i),V[j]]],[a,c,d,e]=p.map(([u,v])=>f.at(u,v,o)),[A,C,D,E]=p.map(([u,v])=>tone(u,v));b.tri(m,a,c,d,l,z,z,z,[A,C,D]);b.tri(m,a,d,e,l,z,z,z,[A,D,E])}
}
// Where the coat has come off: the lime under it, with an edge like a map, and the run of rust from the mesh.
function bare(f:Face,u:number,v:number,r:number,s:number,o=.012){
 const {b}=f,n=9,q=(i:number,k:number)=>{const a=2*PI*i/n,R=r*k*(.55+.6*lot([i%n,s,7]));return f.at(u+R*1.25*cos(a),v+R*sin(a),o)},z=f.way(0,0,1),l=f.way(1,0),m=paint('render',s*13%1<.5?0xcfc6b4:0xb9ab97),c:P3=[1,1,1],e:P3=[.8,.77,.72]
 for(let i=0;i<n;i++)b.tri(m,f.at(u,v,o),q(i,1),q(i+1,1),l,z,z,z,[c,e,e]);if(s*7%1<.55)b.drip(f.yaw,f.at(u+r*.3,v-r*.5,0),.2+.3*r,1.2+1.6*(s*3%1),.5)
}
// A towel over a rail: one end longer than the other, stripes if it is the hotel's.
function towel(f:Face,u:number,v:number,o:number,s:number){
 const {b}=f,w=.62+.3*(s*5%1),h=.62+.45*(s*3%1),c=towels[floor(s*towels.length)],n=s<.4?5:2;for(let i=0;i<n;i++){const a=u-w/2+w*i/n,e=u-w/2+w*(i+1)/n,t=1-.13*(i%2);washed(b,[t,t,t],()=>{const m=paint('canvas',n>2&&i%2?0xf4efe2:c);b.leaf(m,f.at(a+.02,v-h+.03*sin(i*2),o+.05),f.at(e+.02,v-h+.03*sin(i*2+2),o+.05),f.at(e,v+.03,o+.03),f.at(a,v+.03,o+.03),f.way(0,1))})}
}
// Rails like those of a ship, or a parapet of stucco. Behind them whatever the guests of the day have left.
function balcony(k:Work,f:Face,u:number,v:number,w:number,d:number,S:M,W:M,solid:boolean,s:number,low:boolean){
 const {b}=f,h=1.02;washed(b,grey(.93),()=>f.box(S,u-w/2,u+w/2,v-.2,v,0,d,'k'));if(!low)washed(b,grey(.55),()=>b.quad(S,f.at(u-w/2,v-.205,0),f.at(u+w/2,v-.205,0),f.at(u+w/2,v-.205,d),f.at(u-w/2,v-.205,d)))
 if(solid){f.box(W,u-w/2,u+w/2,v,v+h*.72,d-.12,d);for(const e of [-1,1])f.box(W,e<0?u-w/2:u+w/2-.12,e<0?u-w/2+.12:u+w/2,v,v+h*.72,0,d,'k');b.pipe(P.white(),[f.at(u-w/2+.06,v+h,.05),f.at(u-w/2+.06,v+h,d-.06),f.at(u+w/2-.06,v+h,d-.06),f.at(u+w/2-.06,v+h,.05)],.028,low?3:5)}
 else for(const y of low?[.5,1]:[.28,.52,.76,1])b.pipe(P.white(),[f.at(u-w/2+.05,v+h*y,.05),f.at(u-w/2+.05,v+h*y,d-.06),f.at(u+w/2-.05,v+h*y,d-.06),f.at(u+w/2-.05,v+h*y,.05)],y===1?.03:.018,low?3:4)
 if(!solid)for(let i=0,n=low?2:max(2,round(w/1.3));i<=n;i++)f.box(P.white(),u-w/2+.03+(w-.06)*i/n-.02,u-w/2+.03+(w-.06)*i/n+.02,v,v+h,d-.08,d-.04,'tb')
 if(low){if(s<.4)towel(f,u+w*(s-.2),v+h,d-.04,s*2.4%1);return}
 if(s<.62)towel(f,u-w*.3+w*.5*(s*7%1),v+h,d-.04,s*11%1);if(s<.22)towel(f,u+w*.32,v+h,d-.04,s*17%1)
 if(s>.3&&s<.8){const c=towels[floor(s*31%1*7)],x=u+w*.2*(s*9%1-.5);for(const e of [-.45,.5]){b.bar(P.white(),f.at(x+e,v,.35),f.at(x+e,v+.85,.2),.04,.04);b.leaf(paint('canvas',c),f.at(x+e-.25,v+.38,.95),f.at(x+e+.25,v+.38,.95),f.at(x+e+.25,v+.9,.3),f.at(x+e-.25,v+.9,.3))}}
 if(s>.86||s<.05){const p=f.at(u+w*.25,v,d*.55);k.person(p[0],p[1],p[2],false,s*6-3)}
 if(s*23%1<.3)b.turn(paint('brick',0xb9704e),...((p:P3)=>[p[0],p[2]] as [number,number])(f.at(u-w*.38,0,d*.4)),[[.14,v],[.2,v+.35],[.16,v+.36],[.42,v+.75],[.3,v+1.15],[.05,v+1.35]],6)
}
export const front=(d:number,z:number)=>z-(d>18?2:0)
export function hotel(k:Work,g:Hotel,z0:number,tubes:Tube[],low:boolean){
 const {b}=k,f=new Face(b,g.x,0,front(g.d,z0),0),W=paint('render',g.wall),S=paint('render',g.trim),B=paint('render',g.band),X=paint('render',g.stem),G=paint('glass',0x3f6d76),h=g.w/2,R=4.6,top=base+g.floors*storey,q=low?5:10,seed=g.x*.13+g.floors,t0=g.tower*g.w,tw=2.7+g.fins*.35
 // The pink one is being painted this month: the right wing is done down to the fifth floor.
 const fresh=g.way===0?(u:number,v:number)=>u>t0+tw+1&&v>base+4*storey+.9+(u>h-R-2?storey:0):undefined,tone=skin(seed,top,true,fresh),plain=skin(seed+5,top,false)
 const arc=(m:M,r:number,V:number[],t?:Skin)=>{for(const s of [-1,1]){const c=f.at(s*(h-R),0,-R),K=(m as T.MeshStandardMaterial).color;b.turn(m,c[0],c[2],V.map(v=>[r,v]),q,[0,1,0],t?(a,y)=>{const w=t(s*(h-R+R*abs(a)),y);return [K.r*w[0],K.g*w[1],K.b*w[2]]}:undefined,s>0?0:-PI/2,s>0?PI/2:0)}}
 const cap=(m:M,r:number,v0:number,v1:number,w:number)=>{for(const s of [-1,1]){const c=f.at(s*(h-R),0,-R);b.turn(m,c[0],c[2],[[r-w,v0],[r,v0],[r,v1],[r-w,v1]],q,[0,1,0],undefined,s>0?0:-PI/2,s>0?PI/2:0)}}
 const belt=(m:M,o:number,v0:number,v1:number)=>{f.box(m,-h+R,h-R,v0,v1,-.1,o,'klr');for(const s of [-1,1]){const e=f.turned(s*h,0,-R,s*PI/2);e.box(m,s>0?0:-(g.d-R),s>0?g.d-R:0,v0,v1,-.1,o,'klr')}cap(m,R+o,v0,v1,o+.1)}
 const V=rows(base,top+1.1,low);sheet(f,W,-h+R,h-R,base,top+1.1,tone,low);arc(W,R,V,tone);for(const s of [-1,1])sheet(f.turned(s*h,0,-R,s*PI/2),W,s>0?0:-(g.d-R),s>0?g.d-R:0,base,top+1.1,tone,low,0,low?6:2.4)
 f.box(W,-h+.2,h-.2,0,top,-g.d-.4,-g.d,'b');b.quad(paint('stone',0xc9c2b2),f.at(-h+1,top,-1),f.at(h-1,top,-1),f.at(h-1,top,-g.d),f.at(-h+1,top,-g.d))
 const n=round((g.w-2*R)/3.3),U=(i:number)=>-h+R+(i+.5)*(g.w-2*R)/n,free=(u:number,w:number)=>abs(u-t0)>=tw+w,H=1.65,brow=(v:number)=>v+H+.22
 // Colour runs between the windows of a floor, one shade each, and each floor has faded by itself.
 for(let j=0;j<g.floors;j++){const v=base+j*storey+1.05,e=lot([g.x,j,3]),deep=.92+.16*e,c=grey(.82+.2*e,.5)
  arc(G,R+.03,[v,v+H]);for(const s of [-1,1]){const p=f.at(s*(h-R),0,-R);for(let i=1;i<4;i++){const a=(s>0?0:-PI/2)+i*PI/8;b.slab(S,p[0]+(R+.06)*sin(a),v+H/2,p[2]+(R+.06)*cos(a),.12,H,.12,'tb')}
   const E=f.turned(s*h,0,-R,s*PI/2);for(let i=0;i<3;i++){const u=s*(2.6+i*3.7);E.box(G,u-1.1,u+1.1,v,v+H,0,.05,'k');E.box(S,u-.05,u+.05,v,v+H,.05,.12,'ktb');E.box(S,u-1.2,u+1.2,v-.12,v,0,.16,'k');if(!low&&lot([g.x+s,j,i],2)<.3)cooler(E,u+.3,v-.8,0)}}
  if(g.way===1||g.way===3)washed(b,c,()=>{f.box(B,-h+R,h-R,v,v+H,0,.03,'ktb');for(const y of [v-.09,v+H])f.box(S,-h+R,h-R,y,y+.09,0,.09,'k')})
  // Eyebrows: all the way round on three of them. The one with the fins has a hood over every window.
  if(g.way!==2){washed(b,grey(.9+.12*e),()=>belt(S,deep,brow(v),brow(v)+.17));if(!low)washed(b,grey(.62),()=>f.box(S,-h+R,h-R,brow(v)-.03,brow(v),-.05,deep-.1,'kt'))}else{cap(S,R+.6,brow(v),brow(v)+.17,.7);if(j===0||j===g.floors-1)belt(S,.5,brow(v),brow(v)+.17)}
  for(let i=0;i<n;i++){const u=U(i);if(!free(u,.9))continue;const w=1.12,s=lot([g.x+i,j,9]),p=lot([j,g.x,i],4),deck=g.way===0?i===n-1:g.way===1?u>t0&&j%2===1||u<t0&&j===3:g.way===3?p<.42:j%3===1&&p<.5
   if(deck){f.window(k,u,v-.95,2*w-.2,H+.95,{frame:S,bars:[2,1],out:.02,wide:.09,sill:false})}else f.window(k,u,v,2*w,H,{frame:S,bars:g.way===2?[2,3]:g.way===1?[4,1]:[3,2],out:.02,wide:.09,sill:!low})
   if(g.way===2){washed(b,grey(.92+.1*s),()=>f.box(S,u-w-.3,u+w+.3,brow(v),brow(v)+.16,0,.95,'k'));washed(b,grey(.78+.2*s,.3),()=>f.box(B,u-w,u+w,v-1.3,v-.18,0,.06,'k'))}
   // The first air conditioners came in the fifties, one window at a time.
   if(!deck&&p<(g.way===1?.2:.34)){if(low)f.box(paint('steel',0xcfcdc2),u-.1,u+.62,v-.62,v-.14,0,.34,'k');else cooler(f,u+(s-.4)*.8,v-.8,0)}
   if(!deck&&!low)for(const e of [-1,1])if(lot([u,j,e],6)<.55)b.drip(f.yaw,f.at(u+e*(w-.1),v-.17,0),.22,.7+1.4*lot([u,j,e],7),.5)
   if(deck&&g.way!==0){const wide=g.way===1?(g.w-2*R)/n-.12:2.9;balcony(k,f,u,v-1.05,wide,g.way===1?1.75:1.35,S,g.way===2?B:W,g.way===2||g.way===3&&s<.3,lot([g.x,j,i],5),low);if(g.way===1)f.box(W,u+wide/2-.02,u+wide/2+.12,v-1.05,v+1.35,0,1.5,'k')}
   // Half drums, one over the other to the roof.
   if(deck&&g.way===0){const c=f.at(u+.4,0,.1),r=1.75,y=v-1.05,A=low?8:16,s2=lot([j,3,g.x],8);washed(b,j>3?undefined:grey(.86+.1*s2,.4),()=>b.turn(W,c[0],c[2],[[.1,y-.18],[r,y-.18],[r,y+.62],[r-.12,y+.62],[r-.12,y],[0,y]],A,[0,1,0],undefined,-PI/2,PI/2));b.turn(S,c[0],c[2],[[r+.03,y+.3],[r+.05,y+.36],[r+.03,y+.42]],A,[0,1,0],undefined,-PI/2,PI/2);b.pipe(P.white(),Array.from({length:A+1},(_,a)=>f.at(u+.4+(r-.06)*sin(-PI/2+PI*a/A),y+1.0,.1+(r-.06)*cos(-PI/2+PI*a/A))),.028,low?3:4);if(s2<.6)towel(f,u+.4+(s2-.3)*.8,y+1.02,r+.06,s2*1.6%1);if(s2>.8&&!low){const p=f.at(u+.6,y,.9);k.person(p[0],p[1],p[2],false,s2-.9)}}
  }
  // A colour has gone chalky or come off, always where the water gets behind it: under the brows and at the corners.
  if(!low)for(let i=0;i<3;i++){const r=lot([g.x,j,i],11);if(r>.6)continue;const u=(lot([g.x,j,i],12)-.5)*(g.w-2*R-1),y=v+(r<.3?-1.0:H-.1)+.3*lot([g.x,j,i],13);if(!free(u,1.2)||fresh?.(u,y))continue;bare(f,u,y,.18+.42*r*1.6,lot([g.x,j,i],14))}
 }
 washed(b,grey(.95),()=>belt(S,.35,top+.8,top+1.25));washed(b,grey(.85,.4),()=>belt(B,.12,top+.2,top+.55));if(!low)for(let i=0;i<g.w-2*R;i+=1.1)if(lot([i,g.x,2])<.6&&free(-h+R+i,.4))b.drip(0,f.at(-h+R+i,top+.18,0),.25+.3*lot([i,g.x,3]),.8+2*lot([i,g.x,4]),.42)
 // The stem of the house: steps back at the sides, fins that run up past the roof, the name on it.
 const Y=top+7.4;for(const [w,o,v] of [[tw+1.5,.5,top+2.6],[tw+.7,.95,top+4.8],[tw,1.5,Y]]){sheet(f,X,t0-w,t0+w,base-.4,v,plain,low,o,low?5:1.3);f.box(X,t0-w,t0+w,base-.4,v,-2.6,o,'bf')}
 // Behind the shoulders run the stairs: a slit on every landing, one or two of them propped open.
 for(let j=0;j<g.floors;j++)for(const e of [-1,1]){const u=t0+e*(tw+1.1),v=base+j*storey+(e>0?2.2:.7),q_=lot([u,j,g.x],3);if(e<0&&g.way===2)continue;f.box(S,u-.32,u+.32,v-.1,v+1.4,.5,.56,'k');f.box(G,u-.22,u+.22,v,v+1.3,.56,.58,'klrtb');if(!low){f.box(S,u-.22,u+.22,v+.62,v+.68,.58,.61,'k');f.box(S,u-.42,u+.42,v+1.42,v+1.52,.5,.86,'k');if(q_<.4)b.drip(0,f.at(u,v-.12,.5),.3,1+q_*3,.5)}}
 for(let i=0;i<=g.fins;i++){const u=t0-tw*.62+i*tw*1.24/max(1,g.fins),t=.9+.12*lot([i,g.x,1]);washed(b,grey(t,.5),()=>f.box(S,u-.17,u+.17,base+1,Y+1.8+(g.fins>1&&i>0&&i<g.fins?1.6:0),-.8,2.25,'b'))}f.box(S,t0-tw-.25,t0+tw+.25,Y-.05,Y+.45,-2.8,1.8)
 if(!low)for(let i=0;i<7;i++){const r=(q:number)=>lot([i,g.x,q],15),u=t0+(r(1)-.5)*2*(tw-.4);if(r(2)<.5)b.drip(0,f.at(u,Y-.1,1.5),.3+.4*r(3),2+5*r(4),.4);else bare(f,u,base+2+(top-base)*r(5),.2+.5*r(6),r(7),1.512)}
 {const c=f.at(t0,0,-.6);b.turn(S,c[0],c[2],[[1.4,Y+.4],[1.4,Y+1.5],[1,Y+1.6],[1,Y+2.7],[.55,Y+2.8],[.4,Y+4.4],[.1,Y+5],[.05,Y+9]],low?8:14)}
 // The name stands upright on the stem in letters of glass tube, dull until dusk.
 const L=g.name.length,lh=min(1.75,(top-base-1)/L),p=k.print.face('hotel'+g.name,150,round(150*L*.92),(c,w,H2)=>{c.fillStyle='#'+new T.Color(g.glow).multiplyScalar(.2).getHexString();c.fillRect(0,0,w,H2);const s=c.createLinearGradient(0,0,0,H2);s.addColorStop(0,'#ffffff22');s.addColorStop(1,'#00000033');c.fillStyle=s;c.fillRect(0,0,w,H2);c.fillStyle='#f3e8d4';c.strokeStyle='#'+new T.Color(g.glow).lerp(new T.Color(0xffffff),.35).getHexString();c.lineWidth=6;c.textAlign='center';c.textBaseline='middle';c.font='700 138px "Barlow Condensed",sans-serif';[...g.name].forEach((l,i)=>{const y=(i+.54)*H2/L;c.fillText(l,w/2,y);c.lineWidth=6;c.strokeText(l,w/2,y)})})
 {const u=t0,v1=top+3.4,v0=v1-L*lh;f.box(S,u-.95,u+.95,v0-.3,v1+.3,1.4,2.5,'k');k.print.quad(f.at(u-.8,v0,2.56),f.at(u+.8,v0,2.56),f.at(u+.8,v1,2.56),f.at(u-.8,v1,2.56),p);tubes.push({r:.07,c:g.glow,pts:[f.at(u-.92,v0-.2,2.62),f.at(u-.92,v1+.2,2.62),f.at(u+.92,v1+.2,2.62),f.at(u+.92,v0-.2,2.62),f.at(u-.92,v0-.2,2.62)]});if(!low)for(let i=0;i<5;i++)b.bar(P.zinc(),f.at(u+.95,v0+(v1-v0)*(i+.5)/5,1.9),f.at(u+tw*.8,v0+(v1-v0)*(i+.5)/5+.7,1.5),.05,.05)}
 // Tubes along the brows of the first and the last floor and up the edges of the stem.
 for(const [v,c,o] of [[top+1.36,g.glow,.4],[top+.66,g.glow2,.2],[base+1.05+H+.5,g.glow2,g.way===2?.6:1.02]] as [number,number,number][]){const n=low?4:8,pt:P3[]=[f.at(-h-o,v,-g.d*.8)];for(let i=0;i<=n;i++){const a=PI/2*i/n;pt.push(f.at(-h+R-(R+o)*cos(a),v,-R+(R+o)*sin(a)))}for(let i=0;i<=n;i++){const a=PI/2*i/n;pt.push(f.at(h-R+(R+o)*sin(a),v,-R+(R+o)*cos(a)))}pt.push(f.at(h+o,v,-g.d*.8));tubes.push({r:.075,c,pts:pt})}
 for(const s of [-1,1])tubes.push({r:.08,c:g.glow2,pts:[f.at(t0+s*(tw+.02),base+1,1.56),f.at(t0+s*(tw+.02),Y,1.56)]});tubes.push({r:.07,c:g.glow,pts:[f.at(t0,Y+5,-.55),f.at(t0,Y+9.4,-.55)]})
 porch(k,f,g,W,S,B,tubes,low);roof(k,f,g,top,t0,tw,low);if(g.way===0)cradle(k,f,t0+tw+1.2,h-R-3.6,base+4*storey+.35,top+1.2,low)
}
// Ground floor: a porch on round pillars over a terrace, awnings, people at breakfast.
function porch(k:Work,f:Face,g:Hotel,W:M,S:M,B:M,tubes:Tube[],low:boolean){
 const {b}=k,h=g.w/2,n=round(g.w/4),t=(u:number,v:number):P3=>{const s=.72+.2*sin(u*.9+v)+.12*(v/base);return [s,s*.98,s*.94]};sheet(f,B,-h+.6,h-.6,0,base,t,low,-1.2,3);f.box(B,-h+.6,h-.6,0,base,-g.d,-1.2,'bf')
 for(let i=0;i<n;i++){const u=-h+2.2+i*(g.w-4.4)/(n-1),r=lot([g.x,i,1]);f.box(paint('glass',0x34545c),u-1.4,u+1.4,.8,3.9,-1.2,-1.14,'k');for(const e of [-1.4,0,1.4])f.box(S,u+e-.05,u+e+.05,.8,3.9,-1.14,-1.06,'ktb');f.box(S,u-1.45,u+1.45,3,3.1,-1.14,-1.06,'k')
  // Lamps are on in the lobby at any hour.
  if(r<.5)f.box(paint('glass',0xffd49a),u-.5,u+.5,2.2,2.7,-1.14,-1.12,'k')}
 washed(b,[.94,.92,.88],()=>f.box(S,-h-1.4,h+1.4,base-.75,base-.1,-1.2,5.6,'k'));f.box(W,-h-1.5,h+1.5,base-.5,base-.32,-1,5.75,'k');for(let i=0;i<=5;i++){const p=f.at(-h+i*g.w/5,0,4.7);b.turn(S,p[0],p[2],[[.5,.7],[.36,1],[.36,base-1.1],[.52,base-.75]],low?8:14)}f.box(paint('stone',0xefe2cc),-h-2,h+2,0,.7,-1.2,6.6,'bk');tubes.push({r:.07,c:g.glow,pts:[f.at(-h-1.5,base-.05,5.7),f.at(h+1.5,base-.05,5.7)]})
 if(!low)for(let u=-h;u<h;u+=1.3)if(lot([u,g.x,1])<.6)b.drip(0,f.at(u,base-.78,5.6),.3,.5,.3)
 // Two of the four let down cloth against the morning sun.
 if(g.way===1||g.way===2){const a=g.way===1?-h+1:-1,c=g.way===1?h*.2:h-1,m=round((c-a)/.55);for(let i=0;i<m;i++){const u=a+(c-a)*i/m,e=a+(c-a)*(i+1)/m,C=paint('canvas',i%2?0xf4efe2:g.way===1?0x3f8f8c:0xd07a3a),t=.9+.12*lot([i,g.x,6]);washed(b,[t,t,t],()=>{b.leaf(C,f.at(u,base-2.0,8.3),f.at(e,base-2.0,8.3),f.at(e,base-.2,5.8),f.at(u,base-.2,5.8),f.way(0,1));b.leaf(C,f.at(u,base-2.32-.08*(i%2),8.32),f.at(e,base-2.32-.08*(i%2),8.32),f.at(e,base-2.0,8.3),f.at(u,base-2.0,8.3),f.way(0,1))})}for(let i=0;i<=4;i++)b.pipe(P.white(),[f.at(a+(c-a)*i/4,0,8.25),f.at(a+(c-a)*i/4,base-2,8.25)],.05,low?4:6)}
 for(let i=0,c=low?4:13;i<c;i++){const p=f.at(-h+2+k.r()*(g.w-4),0,2+3.4*k.r());k.person(p[0],.7,p[2],k.r()<.3,k.r()*6)}
}
// What stands up there: a pool behind glass on one, tanks and machines on the others.
function roof(k:Work,f:Face,g:Hotel,top:number,t0:number,tw:number,low:boolean){
 const {b}=k,h=g.w/2,free=(u:number,w:number)=>abs(u-t0)>tw+w,y=top+1.25,K=paint('steel',0xc9c6ba),D=paint('steel',0x7b7a72),shade=(u:number,o:number,r:number,c:number,c2:number,t:number)=>{const p=f.at(u,0,o),H=y+2.2+t*.4;b.pipe(P.white(),[[p[0],top,p[2]],[p[0]+.1*t,H+.75,p[2]]],.045,4);const n=low?6:10;b.turn(paint('canvas',c),p[0]+.08*t,p[2],[[r,H],[r*.96,H+.12],[.06,H+.75]],n,[0,1,0],(a)=>{const s=floor((a+PI*4)/(PI/5))%2,q=new T.Color(s?c:c2);return [q.r,q.g,q.b]});}
 const small=(u:number,o:number,w:number,h2:number,d:number)=>{const t=.8+.2*lot([u,g.x,o]);washed(b,[t,t*.98,t*.94],()=>f.box(K,u-w/2,u+w/2,top+.4,top+.4+h2,o-d/2,o+d/2,'b'));if(!low)for(let i=1;i<5;i++)f.box(D,u-w/2+.08,u+w/2-.08,top+.4+h2*i/5.5,top+.4+h2*i/5.5+.1,o+d/2,o+d/2+.02,'k')}
 const c1=[0xf28f8a,0x67bfb9,0xf4d27a,0xfaf4e6][g.way]
 if(g.way===1){
  for(let u=-h+4.6;u<h-4.4;u+=1.55){if(!free(u+.7,.8))continue;f.box(paint('glass',0x9fd0cf),u,u+1.45,y,y+.95,-.12,-.09,'k');f.box(P.white(),u-.06,u+.02,y-.1,y+1,-.16,-.06,'b')}
  for(const [u,o,r,t] of [[-10.4,-3.2,1.7,.3],[-6.9,-4.6,1.9,1],[4.6,-3.4,1.7,.1],[7.4,-5,2.1,.8],[10.6,-3.1,1.6,.5]])if(free(u,1))shade(u,o,r,0x3f9d99,0xf6f1e4,t);for(const [u,c] of [[-8.8,.2],[5.9,-.3],[6.5,.4],[9.2,0],[-5.6,.6]])if(free(u,.4)){const p=f.at(u,y-.05,-.9);k.person(p[0],p[1],p[2],false,c)}
  // A palm in a tub at each end, blown the same way.
  if(!low)for(const u of [-11.8,3.2,11.9]){if(!free(u,1))continue;const p=f.at(u,top+.4,-2.4),H=3.6+.8*sin(u);limb(b,paint('timber',0x7d6a50),[p,[p[0]+.3,p[1]+H*.6,p[2]],[p[0]+.7,p[1]+H,p[2]]],[[.17,.17],[.12,.12],[.09,.09]],[0,0,1]);for(let i=0;i<9;i++){const a=i*.7+u,l=1.5+.5*sin(i*5),q=(t:number,w:number):P3=>[p[0]+.7+cos(a)*l*t+.3*t*t-sin(a)*w,p[1]+H+.55*sin(PI*t*.8)-1.05*t*t,p[2]+sin(a)*l*t+cos(a)*w];b.leaf(paint('canvas',i%3?0x4e6f35:0x6b8440),q(0,-.05),q(.5,-.24),q(.5,.24),q(0,.05));b.tri(paint('canvas',0x5b7a3a),q(.5,-.24),q(1,0),q(.5,.24));b.tri(paint('canvas',0x5b7a3a),q(.5,.24),q(1,0),q(.5,-.24))}}
 }else if(g.way===0){small(-9.6,-3.6,2.6,1.9,2);small(-6.4,-3.2,1.4,1.5,1.2);small(8.4,-3.4,3.2,2.3,2);if(!low)for(const [u,s] of [[-4.6,.3],[9.8,1.2],[5.2,2]])aerial(b,f.at(u,top+1.2,-1.4),2.2+.5*s,s);const p=f.at(5.9,0,-3);b.turn(P.zinc(),p[0],p[2],[[.3,top],[.3,top+2.6],[.52,top+2.7],[.52,top+3.1],[.1,top+3.4]],low?6:10)}
 else if(g.way===2){
  // The tank of the fire main on its legs, the older half of its hoops gone to rust.
  const p=f.at(-6.6,0,-4),y0=top+2.4;for(const [x,z] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]])b.bar(D,[p[0]+x*1.15,top,p[2]+z*1.15],[p[0]+x,y0,p[2]+z],.16,.16);for(const s of [-1,1])b.bar(D,[p[0]-1.4*s,top+.6,p[2]+1.45],[p[0]+1.4*s,y0-.1,p[2]+1.35],.07,.07);const m=paint('timber',0x8d7a62);b.turn(m,p[0],p[2],[[2.0,y0],[2.0,y0+3.2],[2.15,y0+3.25],[.1,y0+4.4]],low?9:18,[0,1,0],(a,v)=>{const t=(.8+.35*lot([round(a*9),1,2]))*(v>y0+3.22?.7:1),c=(m as T.MeshStandardMaterial).color;return [c.r*t,c.g*t,c.b*t]});if(!low)for(let i=0;i<6;i++)b.turn(paint('steel',i<3?0x7a4a30:0x5a5852),p[0],p[2],[[2.03,y0+.25+i*.52],[2.05,y0+.28+i*.52],[2.03,y0+.33+i*.52]],18);small(7.6,-3.2,1.8,1.4,1.4);small(-10.4,-3.2,1.5,1.7,1.4)
 }else{for(const [u,o,r,t] of [[-10.6,-2.9,1.6,.4],[4.4,-3.4,1.8,.2],[7.6,-3,1.6,1],[1.2,-3.1,1.7,.7]])if(free(u,1.4))shade(u,o,r,c1,0xe8735f,t);small(10,-3.4,2.2,1.7,1.6);if(!low){aerial(b,f.at(10.8,top+1.6,-2.4),2.6,.6);for(const [u,c] of [[5.6,.2],[2.4,-.2]])if(free(u,.4)){const p=f.at(u,y-.05,-1);k.person(p[0],p[1],p[2],false,c)}}}
}
// Two painters on a cradle, the ropes up to the roof, the buckets of the colour of the year.
function cradle(k:Work,f:Face,u0:number,u1:number,v:number,top:number,low:boolean){
 const {b}=k,K=paint('zinc',0xb9bdbd),d=1.75;if(u1-u0<2)return
 f.box(paint('timber',0xa58a62),u0,u1,v,v+.08,d-.7,d);for(const y of [.5,1])for(const o of [d-.7,d])b.pipe(K,[f.at(u0,v+y,o),f.at(u1,v+y,o)],.03,low?3:5);for(const u of [u0,u1]){for(const o of [d-.7,d])b.pipe(K,[f.at(u,v,o),f.at(u,v+1.05,o)],.03,4);b.pipe(paint('steel',0x3b3d3e),[f.at(u,v+.5,d-.35),f.at(u,top+.6,d-.35)],.02,3);b.bar(K,f.at(u,top+.6,d-.2),f.at(u,top+.5,-1.4),.1,.12)}
 for(const [u,c] of [[u0+.9,PI-.3],[u0+2.5,PI+.4]]){const p=f.at(u,v+.08,d-.35);k.person(p[0],p[1],p[2],false,c)}if(!low)for(const u of [u0+1.6,u1-.5]){const p=f.at(u,0,d-.3);b.turn(paint('fibre',0xe9e4d8),p[0],p[2],[[.14,v+.08],[.17,v+.42],[.15,v+.42]],8)}
}
// Glass that is not lit is milk with a drop of its colour.
export const asleep=(t:Tube[])=>t.map(o=>({...o,c:new T.Color(o.c).lerp(new T.Color(0xf4efe6),.62).getHex()}))
