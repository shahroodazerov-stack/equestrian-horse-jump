// What stands round Piazza di Siena for the week of the show: pavilions of glued timber with a white
// awning, cabins behind dark boards and thin battens, the box of the judges, the screen and the sails.
// Drawn after the photographs of its architects and of the last shows. All of it is taken down in June.
import * as T from 'three'
import {pane} from '../glazing'
import {Body,type P3} from './body'
import {Face,membrane} from './joinery'
import type {Leaves} from './planters-leaves'
import {paint} from './surfaces'

const {round,max,floor,PI,sin,cos}=Math
const beam=()=>paint('timber',0x7d4f30),ceiling=()=>paint('timber',0xa57c50),board=()=>paint('timber',0x532a1e),batten=()=>paint('timber',0x8a4b34),deck=()=>paint('timber',0x7c5a3f),iron=()=>paint('steel',0x26292b),cloth=()=>paint('canvas',0xf3f0e8),roofing=()=>paint('fibre',0x7c5746),linen=()=>paint('canvas',0xf5f3ee),wicker=()=>paint('timber',0x4d3b31),grey=()=>paint('canvas',0xc9c6bf)
export type Kit={b:Body,l:Leaves,glass:T.Object3D,low:boolean,r:()=>number,person:(x:number,y:number,z:number,sit:boolean,yaw:number)=>void}
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
const yellow=C(1.25,.92,.10),gold=C(1.20,.70,.06),white=C(1.12,1.10,1.02),violet=C(.42,.34,.85),leaf=C(.86,1.0,.62)
// Boards with a batten every hand's breadth, and the battens run on past the top.
export function slats(f:Face,u0:number,u1:number,v0:number,v1:number,o:number,low:boolean,over=.14){
 f.box(board(),u0,u1,v0,v1,o-.05,o,'k');const step=low?.62:.17,n=max(1,round((u1-u0)/step)),m=batten()
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,k=.84+.32*((i*.618)%1);f.b.hue=[k,k,k];f.box(m,u-.022,u+.022,v0,v1+over,o,o+.055,low?'ktb':'kb')}
 f.b.hue=undefined
}
export function cabin(f:Face,w:number,d:number,h:number,low:boolean){
 slats(f,-w/2,w/2,0,h,0,low);for(const [g,l] of [[f.turned(w/2,0,-d/2,PI/2),d],[f.turned(-w/2,0,-d/2,-PI/2),d]] as const)slats(g,-l/2,l/2,0,h,0,low)
 f.box(board(),-w/2,w/2,0,h,-d,-d+.05,'f');f.box(roofing(),-w/2,w/2,h-.08,h,-d,-.05,'b')
}
// Flowers of the show: yellow daisies and marigolds over green, now and then something white or violet.
export function flowers(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number){
 const {l,r,low}=k;l.dome('geranium',[x,y-.02,z],[w,h*.8,d],low?3:9,.30,{from:-.1,tint:leaf,shade:.42})
 const v=r();l.dome(v<.72?'marigolds':v<.86?'daisies':'lavenders',[x,y+.02,z],[w*1.02,h,d*1.03],low?3:9,.24,{from:.02,bloom:true,tints:v<.72?[yellow,gold,yellow]:v<.86?[white,white,yellow]:[violet,violet,white],shade:.66})
 if(!low&&r()<.45)l.tuft('fern',x+(r()-.5)*w,y,z,.42,.55+.3*r(),3,{tint:leaf})
}
// A table with a cloth to the ground and four chairs of dark wicker, some taken.
function table(k:Kit,f:Face,u:number,v:number,o:number,full:number){
 const {b,r,low}=k,[x,y,z]=f.at(u,v,o),R=.44
 b.turn(linen(),x,z,[[R*1.12,y+.02],[R*1.02,y+.5],[R,y+.74],[0,y+.75]],low?6:12)
 for(let i=0;i<4;i++){const a=i*PI/2+.5+.5*r(),p=f.at(u+.78*sin(a),v,o+.78*cos(a)),turn=f.yaw+a+PI,q=new Face(b,p[0],p[1],p[2],turn);q.box(wicker(),-.25,.25,.36,.44,-.24,.24);q.box(wicker(),-.26,.26,.44,.84,-.28,-.22);if(!low)for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.box(wicker(),s*.22-.02,s*.22+.02,0,.36,t*.21-.02,t*.21+.02,'tb')
  if(r()<full)k.person(p[0],p[1],p[2],true,turn+(r()-.5)*.5)}
 if(!low){for(let i=0;i<3;i++){const q=f.at(u+.2*sin(i*2.1),v+.75,o+.2*cos(i*2.1));b.turn(paint('glass',0xbfd0cc),q[0],q[2],[[.03,q[1]],[.035,q[1]+.13]],5)}}
}
// One pavilion. The front line of its floor lies on the face, u runs along it, the ring is in front.
export function pavilion(k:Kit,f:Face,long:number,o:{deep?:number,floor?:number,bay?:number,full?:number,awning?:number,back?:'boards'|'open',skirt?:number}={}){
 const {b,low,r}=k,D=o.deep??6.4,V=o.floor??.35,n=max(1,round(long/(o.bay??4.1))),w=long/n,H=2.95,B=beam(),full=o.full??.7,L=long/2
 f.box(deck(),-L,L,V-.12,V,-D,.05,'b');slats(f,-L,L,-(o.skirt??.3),V-.02,.06,low,0)
 for(let i=0;i<=n;i++){const u=-L+i*w;for(const z of [-.18,-D+.15])f.box(B,u-.10,u+.10,V,V+H,z-.10,z+.10,'tb');f.box(B,u-.07,u+.07,V+H-.04,V+H+.24,-D-.2,.42,'b')}
 for(const z of [-.18,-D+.15])f.box(B,-L-.15,L+.15,V+H-.12,V+H+.16,z-.07,z+.07)
 // Ceiling of pale plywood, sheet in the red of old tiles above, a gutter along the front.
 f.box(ceiling(),-L-.3,L+.3,V+H+.18,V+H+.22,-D-.35,.5,'t');f.b.quad(roofing(),f.at(-L-.35,V+H+.34,.55),f.at(L+.35,V+H+.34,.55),f.at(L+.35,V+H+.62,-D-.4),f.at(-L-.35,V+H+.62,-D-.4));f.box(B,-L-.35,L+.35,V+H+.14,V+H+.36,.5,.57);for(const s of [-1,1])f.box(B,s*(L+.33)-.02,s*(L+.33)+.02,V+H+.14,V+H+.5,-D-.4,.55)
 // The awning: a white sheet for each bay on arms that lean out, its edge cut in shallow bows.
 const A=o.awning??2.1;if(A)for(let i=0;i<n;i++){
  const u=-L+i*w+.04,c=cloth(),drop=.62+.05*r();b.hue=[1-.05*r(),1-.05*r(),1-.07*r()]
  membrane(b,c,(s,t)=>f.at(u+(w-.08)*s,V+H+.16-drop*(1-t)-.05*sin(PI*t)-(t<.02?.06*sin(PI*s):0),.5+A*(1-t)),low?2:6,low?1:4,true,'v');b.hue=undefined
  const e=low?3:7;for(let j=0;j<e;j++){const p=(q:number):P3=>f.at(u+(w-.08)*q,V+H+.16-drop,.5+A),q0=j/e,q1=(j+1)/e,a=p(q0),d=p(q1),h=(q:number)=>.11+.10*sin(PI*((q*3)%1));b.leaf(c,[a[0],a[1]-h(q0+.001),a[2]],[d[0],d[1]-h(q1-.001),d[2]],d,a)}
  for(const s of [0,1])b.bar(iron(),f.at(u+(w-.08)*s,V+H-.35,.0),f.at(u+(w-.08)*s,V+H+.16-drop,.48+A),.04,.04,false)
 }
 // Along the front the flower boxes, boarded like the cabins, and the rail inside them.
 for(let i=0;i<n;i++){const u=-L+i*w;slats(f,u+.12,u+w-.12,V-.05,V+.62,.36,low,.03);f.box(paint('timber',0x2c211a),u+.14,u+w-.14,V+.45,V+.52,.02,.34);const m=max(1,round((w-.3)/(low?1.3:.72)));for(let j=0;j<m;j++){const [x,y,z]=f.at(u+.15+(w-.3)*(j+.5)/m,V+.60,.19);flowers(k,x,y,z,.42,.24+.1*r(),.24)}
  if(!low){f.box(iron(),u,u+w,V+1.02,V+1.05,-.32,-.28);for(let q=1;q<4;q++)f.box(iron(),u,u+w,V+.2*q+.2,V+.2*q+.215,-.31,-.295,'lr')}}
 // At the back boards with a way through, or the park.
 if(o.back!=='open')for(let i=0;i<n;i++)if(i%4!==2){const g=f.turned(-L+(i+.5)*w,0,-D+.08,0);slats(g,-w/2+.1,w/2-.1,V,V+2.25,0,low,.02)}
 // Tables in two rows, and people who stand and talk between them.
 for(let i=0,m=floor(long/(low?3.2:2.15));i<m;i++)for(const z of [-1.35,-3.3,-5.0]){if(z<-D+1||r()<.12)continue;table(k,f,-L+(i+.5)*long/m+(r()-.5)*.4,V,z+(r()-.5)*.3,full*(z>-2?1:.7))}
 for(let i=0,m=round(long*.32*full);i<m;i++){const p=f.at(-L+.6+(long-1.2)*r(),V,-.7-(D-1.5)*r());k.person(p[0],p[1],p[2],false,f.yaw+(r()<.7?0:PI*r())+(r()-.5)*.8)}
}
// Two storeys of timber for the judges and the voice of the show: open below, glass above.
export function tower(k:Kit,f:Face){
 const {b,low}=k,B=beam(),W=4.3,D=3.8,V=2.9,H=2.75,top=V+H
 for(const u of [-W+.12,-.1,W-.12])for(const z of [-.12,-D+.12])f.box(B,u-.12,u+.12,0,top,z-.12,z+.12,'tb')
 for(const z of [-.12,-D+.12])for(const y of [V-.18,top-.05])f.box(B,-W,W,y-.14,y+.14,z-.08,z+.08)
 // Struts from the posts up to the floor.
 for(const u of [-W+.12,-.1,W-.12])for(const s of [-1,1]){if(u+s*1.3<-W||u+s*1.3>W)continue;b.bar(B,f.at(u,1.7,-.12),f.at(u+s*1.15,V-.3,-.12),.12,.16)}
 f.box(deck(),-W,W,V-.06,V+.04,-D,0);slats(f,-W+.2,W-.2,V,V+.95,.0,low,0)
 for(const [g,l] of [[f.turned(W,0,-D/2,PI/2),D],[f.turned(-W,0,-D/2,-PI/2),D]] as const)slats(g,-l/2,l/2,V-.3,top+.1,.0,low,.05)
 slats(f.turned(0,0,-D,PI),-W,W,0,top,0,low,.05)
 // Glass between black frames, desks behind it, and the roof with its open battens in front.
 for(let i=0;i<4;i++){const u=-W+.25+(i+.5)*(2*W-.5)/4,w=(2*W-.5)/4,g=new T.Group();g.position.set(...f.at(u,V+1.72,-.05));g.rotation.y=f.yaw;k.glass.add(g);pane(g,0x5d747c,0,0,0,w-.08,1.45,.015);f.box(iron(),u-w/2-.03,u-w/2+.03,V+.95,top-.15,-.09,.0,'k')}
 f.box(iron(),-W+.2,W-.2,V+.93,V+1.0,-.09,.02);f.box(ceiling(),-W,W,top+.08,top+.13,-D-.2,.35);f.box(roofing(),-W-.15,W+.15,top+.2,top+.3,-D-.3,.4)
 for(let i=0,n=low?14:40;i<=n;i++)f.box(batten(),-W-.1+(2*W+.2)*i/n-.03,-W-.1+(2*W+.2)*i/n+.03,top+.14,top+.22,-.2,1.45);for(const u of [-W,0,W])f.box(B,u-.06,u+.06,top+.0,top+.14,-.3,1.4)
 f.box(paint('timber',0xb58350),-W+.4,W-.4,V+.72,V+.77,-1.0,-.35);f.box(paint('timber',0x3b2b22),-W+.2,W-.2,V+.05,top-.2,-D+.2,-D+.24)
 for(let i=0;i<6;i++){const p=f.at(-W+1+i*1.32,V+.04,-1.25-.1*(i%2));k.person(p[0],p[1],p[2],true,f.yaw+(i-2.5)*-.05)}
 // A stair up the side that no camera of the class looks at.
 const s=f.turned(-W-.9,0,-D+.4,0);for(let i=0,n=low?7:15;i<n;i++)s.box(deck(),-.75,.45,V*(i+1)/n-.05,V*(i+1)/n,-1.2+3.2*i/n,-.9+3.2*i/n);b.bar(B,s.at(.45,.1,-1.2),s.at(.45,V,2.0),.06,.24);b.bar(iron(),s.at(.45,1.0,-1.2),s.at(.45,V+1,2.0),.04,.04)
}
// The screen hangs in a frame boarded like everything else.
export function screen(k:Kit,f:Face,w:number,h:number){
 const {low}=k,F=.95,y=1.35,W=w/2+F,t=y+h+.7;slats(f,-W,-w/2,0,t,.1,low);slats(f,w/2,W,0,t,.1,low);slats(f,-w/2,w/2,0,y,.1,low,0);slats(f,-w/2,w/2,y+h,t,.1,low)
 f.box(board(),-W,W,0,t,-.9,-.05,'f');f.box(paint('steel',0x101213),-w/2,w/2,y,y+h,-.1,.02,'k')
 const [x,Y,z]=f.at(0,y+h/2,.06);return {x,y:Y,z,yaw:f.yaw,w,h}
}
// A sail with four corners, two of them held high by masts that lean away and are tied to the ground.
export function sail(k:Kit,c:readonly [P3,P3,P3,P3],ground:(x:number,z:number)=>number){
 const {b,low}=k,S=paint('canvas',0xf6f4ee),mid=c.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4,a[2]+p[2]/4],[0,0,0]) as unknown as P3
 membrane(b,S,(u,v)=>{const q=(i:number)=>(1-u)*(1-v)*c[0][i]+u*(1-v)*c[1][i]+u*v*c[2][i]+(1-u)*v*c[3][i],e=.16*(sin(PI*u)*(1-4*v*(1-v))+sin(PI*v)*(1-4*u*(1-u)));return [q(0)+(mid[0]-q(0))*e,q(1),q(2)+(mid[2]-q(2))*e]},low?5:12,low?5:12,true)
 for(const p of c){const dx=p[0]-mid[0],dz=p[2]-mid[2],l=Math.hypot(dx,dz),x=p[0]+dx/l*.5,z=p[2]+dz/l*.5,y=ground(x,z),fx=p[0]-dx/l*.2,fz=p[2]-dz/l*.2;b.pipe(paint('steel',0xe9e8e4),[[fx,ground(fx,fz)-.05,fz],[x,p[1]+.15,z]],.055,low?4:8,.045,true);b.pipe(paint('steel',0xb9bcbc),[[x,p[1]+.1,z],[p[0]+dx/l*2.6,y,p[2]+dz/l*2.6]],.008,3);b.pipe(paint('steel',0xb9bcbc),[p,[x,p[1]+.1,z]],.012,3)}
}
// Low sofas and armchairs of woven cord on the deck in front of the lounge.
export function sofa(b:Body,x:number,y:number,z:number,yaw:number,w:number){
 const f=new Face(b,x,y,z,yaw),m=wicker(),c=grey();f.box(m,-w/2,w/2,.10,.24,-.42,.40);f.box(c,-w/2+.09,w/2-.09,.24,.42,-.32,.40);f.box(m,-w/2,w/2,.24,.74,-.44,-.38);f.box(c,-w/2+.1,w/2-.1,.42,.78,-.38,-.20);for(const s of [-1,1])f.box(m,s*(w/2-.04)-.04,s*(w/2-.04)+.04,.24,.60,-.42,.38)
}
// A green gazebo with a pointed roof, as every club brings one.
export function gazebo(k:Kit,x:number,y:number,z:number,s:number,yaw:number,colour=0x1f4a36){
 const {b,low}=k,f=new Face(b,x,y,z,yaw),m=paint('canvas',colour),h=s/2,e=2.35,t=3.55,q=paint('steel',0xdfe1de)
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])f.box(q,i*h-.03,i*h+.03,0,e,j*h-.03,j*h+.03,'tb')
 for(const [a,d] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const){const n=low?1:4;for(let i=0;i<n;i++){const P=(u:number,g:number):P3=>{const X=(a[0]+(d[0]-a[0])*u)*h*(1-g),Z=(a[1]+(d[1]-a[1])*u)*h*(1-g);return f.at(X,e+(t-e)*g**1.25,Z)},g0=i/n,g1=(i+1)/n;b.leaf(m,P(0,g0),P(1,g0),P(1,g1),P(0,g1))}const u0=f.at(a[0]*h,e,a[1]*h),u1=f.at(d[0]*h,e,d[1]*h);b.leaf(m,[u0[0],e+y-.26,u0[2]],[u1[0],e+y-.26,u1[2]],u1,u0)}
}
