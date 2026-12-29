// What stands round Piazza di Siena for the week of the show: pavilions of glued timber with a white
// awning, cabins behind dark boards and thin battens, the box of the judges, the screen and the sails.
// Drawn after the photographs of its architects and of the last shows. All of it is taken down in June.
import * as T from 'three'
import {pane} from '../glazing'
import {Body,type P3} from './body'
import {Face,membrane} from './joinery'
import type {Leaves} from './planters-leaves'
import {paint} from './surfaces'

const {round,max,min,floor,PI,sin,cos}=Math
const beam=()=>paint('timber',0x6d4329),ceiling=()=>paint('timber',0xa57c50),board=()=>paint('timber',0x46281d),batten=()=>paint('timber',0xa4683f),post=()=>paint('timber',0xb98652),deck=()=>paint('timber',0x7c5a3f),iron=()=>paint('steel',0x26292b),cloth=()=>paint('canvas',0xf3f0e8),roofing=()=>paint('fibre',0x4b392f),linen=()=>paint('canvas',0xf5f3ee),wicker=()=>paint('timber',0x4d3b31),grey=()=>paint('canvas',0xc9c6bf)
export type Kit={b:Body,l:Leaves,glass:T.Object3D,low:boolean,r:()=>number,person:(x:number,y:number,z:number,sit:boolean,yaw:number)=>void}
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
const yellow=C(1.25,.92,.10),gold=C(1.20,.70,.06),white=C(1.12,1.10,1.02),violet=C(.42,.34,.85),leaf=C(.86,1.0,.62)
// Boards with a batten every hand's breadth, and the battens run on past the top.
export function slats(f:Face,u0:number,u1:number,v0:number,v1:number,o:number,low:boolean,over=.14){
 f.box(board(),u0,u1,v0,v1,o-.05,o,'k');const step=low?.62:.135,n=max(1,round((u1-u0)/step)),m=batten()
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,q=(i*.618)%1,k=.78+.36*q,e=(i*.382)%1;f.b.hue=[k,k*(.97+.05*e),k*(.92+.12*e)];f.box(m,u-.027,u+.027,v0,v1+over*(.9+.2*q),o,o+.065,low?'ktb':'kb')}
 f.b.hue=undefined
}
// A cabin of the show: posts of new, pale larch at the corners that run on past the battens, one of its sides a door between two more of them,
// and on the flat roof what has to stand somewhere: a cooler, a rolled awning, a sheet over something with a brick on it (photographs 0219, 0220).
export function cabin(f:Face,w:number,d:number,h:number,low:boolean){
 const P=post(),q=(k:number)=>((f.x*.731+f.z*.377+k*.618)%1+1)%1
 slats(f,-w/2,w/2,0,h,0,low);const sides=[[f.turned(w/2,0,-d/2,PI/2),d],[f.turned(-w/2,0,-d/2,-PI/2),d]] as const;for(const [g,l] of sides)slats(g,-l/2,l/2,0,h,0,low)
 slats(f.turned(0,0,-d,PI),-w/2,w/2,0,h,0,true);f.box(roofing(),-w/2,w/2,h-.08,h,-d,-.05,'b')
 for(const u of [-w/2,w/2])for(const o of [.0,-d])f.box(P,u-.075,u+.075,0,h+.17,o-.075,o+.075,'b')
 const u0=-w/2+.12+.3*q(1),u1=u0+1.02;for(const u of [u0,u1])f.box(P,u-.05,u+.05,0,h+.15,.0,.10,low?'kb':'b');f.box(P,-w/2,w/2,h-.03,h+.05,.066,.10,'k')
 if(low)return
 f.box(iron(),u1-.16,u1-.12,1.0,1.22,.10,.14,'k');f.box(paint('zinc',0xb9bcbc),u0+.06,u1-.06,0,.10,.066,.09,'k')
 // On the roof.
 const b=f.b,x=-w/2+.55+q(2)*(w-1.6);
 if(w>3.4){f.box(paint('sheet',0xd9dbd8),x,x+.86,h+.04,h+.68,-d*.62,-d*.62+.34);f.box(iron(),x+.12,x+.62,h+.12,h+.60,-d*.62+.34,-d*.62+.352,'k');b.pipe(paint('fibre',0xe4e4df),[f.at(x+.8,h+.3,-d*.62+.1),f.at(x+1.0,h+.06,-d*.5),f.at(x+.9,h+.05,-.1)],.03,5)}
 // The narrow ones carry a pole with a lamp, or two crates somebody put out of the way.
 else if(q(6)<.5){b.pipe(iron(),[f.at(x,h,-.5),f.at(x,h+1.5,-.5)],.022,5);f.box(iron(),x-.16,x+.16,h+1.42,h+1.64,-.46,-.34)}
 else for(const [u,v,c] of [[0,0,0x3f6f4a],[.08,.27,0x2b4f86]] as const)f.box(paint('fibre',c),x+u,x+u+.58,h+.04+v,h+.30+v,-d*.7,-d*.7+.40)
 if(q(3)<.6){const c=paint('canvas',q(4)<.5?0x2f62b0:0xe9e7dc),a=x>0?-w/2+.2:x+1.1,e=min(w/2-.15,a+1.5);membrane(b,c,(u,v)=>{const m=sin(PI*u)**.5*sin(PI*v)**.5,g=.05*sin(u*17+v*9)+.04*sin(v*21-u*6);return f.at(a+(e-a)*u,h+.03+m*(.46+g),-.18-(d*.45)*v)},9,7);f.box(paint('brick',0x9a5a44),a+.3,a+.52,h+.44,h+.51,-d*.3,-d*.3+.11)}
}
// Flowers of the show: yellow daisies and marigolds over green, now and then something white or violet.
export function flowers(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number){
 const {l,r,low}=k;l.dome('geranium',[x,y-.02,z],[w,h*.8,d],low?3:9,.30,{from:-.1,tint:leaf,shade:.42})
 const v=r();l.dome(v<.72?'marigolds':v<.86?'daisies':'lavenders',[x,y+.02,z],[w*1.02,h,d*1.03],low?3:9,.24,{from:.02,bloom:true,tints:v<.72?[yellow,gold,yellow]:v<.86?[white,white,yellow]:[violet,violet,white],shade:.66})
 if(!low&&r()<.45)l.tuft('fern',x+(r()-.5)*w,y,z,.42,.55+.3*r(),3,{tint:leaf})
}
// What stands in the boxes along the terrace grows as it likes: sprays of yellow green, stiff evergreen, grasses, something grey, and over
// the edge what hangs. No two metres of it are of one height.
const lemon=C(1.42,1.30,.40),fresh=C(1.05,1.12,.55),dull=C(.80,.86,.60),silver=C(.92,1.0,.95)
export function wild(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0,much=1){
 const {l,r,low}=k,own=r(),area=w*d,n=max(3,round((low?7:26)*(area+.12)*much)),ux=cos(yaw),uz=-sin(yaw),kind=own<.40?0:own<.62?1:own<.80?2:3,tint=[lemon,fresh,dull,silver][kind]
 for(let i=0;i<n;i++){const u=(r()-.5)*w,v=(r()-.5)*d,g=h*(.45+.85*r()),e=.5+.7*r(),X=x+ux*u-uz*v,Z=z+uz*u+ux*v,t=tint.clone().multiplyScalar(.72+.5*r()),lean=.55*(r()-.5)+u/w*.7,side=.55*(r()-.5)+v/d*.8
  l.twig(kind===2?'bayT':kind===3?'oliveT':'limeT',X,y-.05,Z,[ux*lean-uz*side,1,uz*lean+ux*side],g*e*(low?3.2:2.1),PI*r(),{tint:t,ao:.55+.45*r(),sway:.3})
  if(!low&&kind<2&&r()<.34)l.twig('limeS',X,y+g*.35,Z,[ux*lean*1.8,.7,uz*lean*1.8],g*1.5,PI*r(),{tint:t.multiplyScalar(1.12),ao:.95,sway:.35})}
 if(low)return
 if(kind===0)for(let i=0,m=round(5+22*area);i<m;i++)l.face('floretA',x+ux*(r()-.5)*w*1.1,y+h*(.35+.6*r()),z+uz*(r()-.5)*w+ux*(r()-.5)*d,[r()-.5,.8,r()-.5],.045+.03*r(),6.3*r(),{tint:C(1.3,1.02,.10),bloom:true})
 if(r()<.30)l.tuft('feathergrass',x+(r()-.5)*w*.6,y-.02,z,.55,h*1.5+.25*r(),3,{tint:C(1.02,1.0,.70)})
 if(r()<.35)for(let i=0;i<4;i++){const u=(r()-.5)*w;l.twig('oliveT',x+ux*u+uz*d*.5,y+.02,z+uz*u-ux*d*.5+0,[r()-.5,-.75,r()-.5],.7+.4*r(),PI*r(),{tint:dull,ao:.8,sway:.2})}
}
// A shrub or a small tree that has stood in its tub for years: a mass of twigs round a few stems, open at the edge.
export function shrub(k:Kit,x:number,y:number,z:number,w:number,h:number,tint=dull,foot=.12){
 const {l,b,r,low}=k,n=round((low?10:44)*w*(.6+h*.5))
 for(let i=0;i<(low?1:3);i++)b.pipe(paint('timber',0x5a4633),[[x+(r()-.5)*.1,y-.1,z+(r()-.5)*.1],[x+(r()-.5)*w*.4,y+h*.6,z+(r()-.5)*w*.4]],.022,3)
 for(let i=0;i<n;i++){const v=1-1.7*(i+.5)/n,a=i*2.39996+.6*r(),e=Math.sqrt(max(0,1-v*v)),q=.62+.42*r(),D:P3=[e*sin(a),v,e*cos(a)],t=tint.clone().multiplyScalar(.62+.62*r()*(.7+.3*v))
  l.twig(i%4?'bayT':'limeT',x+D[0]*w*.42*q,y+h*(foot+(1-foot)*(.5+.42*v*q)),z+D[2]*w*.42*q,[D[0]+.5*(r()-.5),D[1]+.55,D[2]+.5*(r()-.5)],(low?2.4:1.15)*(.7+.6*r()),PI*r(),{tint:t,ao:.45+.5*q*(.6+.4*v),sway:.25,n:[D[0]*.8,.4+D[1]*.6,D[2]*.8]})}
}
export {lemon,fresh,dull,silver}
// A table with a cloth to the ground and four chairs of dark wicker, some taken.
function table(k:Kit,f:Face,u:number,v:number,o:number,full:number){
 const {b,r,low}=k,[x,y,z]=f.at(u,v,o),R=.44
 b.turn(linen(),x,z,[[R*1.12,y+.02],[R*1.02,y+.5],[R,y+.74],[0,y+.75]],low?6:12)
 for(let i=0;i<4;i++){const a=i*PI/2+.5+.5*r(),p=f.at(u+.78*sin(a),v,o+.78*cos(a)),turn=f.yaw+a+PI,q=new Face(b,p[0],p[1],p[2],turn);q.box(wicker(),-.25,.25,.36,.44,-.24,.24);q.box(wicker(),-.26,.26,.44,.84,-.28,-.22);if(!low)for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.box(wicker(),s*.22-.02,s*.22+.02,0,.36,t*.21-.02,t*.21+.02,'tb')
  if(r()<full)k.person(p[0],p[1],p[2],true,turn+(r()-.5)*.5)}
 if(!low){for(let i=0;i<3;i++){const q=f.at(u+.2*sin(i*2.1),v+.75,o+.2*cos(i*2.1));b.turn(paint('glass',0xbfd0cc),q[0],q[2],[[.03,q[1]],[.035,q[1]+.13]],5)}}
}
// One pavilion. The front line of its floor lies on the face, u runs along it, the ring is in front.
export function pavilion(k:Kit,f:Face,long:number,o:{deep?:number,floor?:number,bay?:number,full?:number,awning?:number,back?:'boards'|'open'|'glass',skirt?:number,wild?:boolean}={}){
 const {b,low,r}=k,D=o.deep??6.4,V=o.floor??.35,n=max(1,round(long/(o.bay??4.1))),w=long/n,H=2.95,B=beam(),full=o.full??.7,L=long/2
 f.box(deck(),-L,L,V-.12,V,-D,.05,'b');slats(f,-L,L,-(o.skirt??.3),V-.02,.06,low,0)
 for(let i=0;i<=n;i++){const u=-L+i*w;for(const z of [-.18,-D+.15])f.box(B,u-.10,u+.10,V,V+H,z-.10,z+.10,'tb');f.box(B,u-.07,u+.07,V+H-.04,V+H+.24,-D-.2,.42,'b')}
 for(const z of [-.18,-D+.15])f.box(B,-L-.15,L+.15,V+H-.12,V+H+.16,z-.07,z+.07)
 // Ceiling of pale plywood, sheet in the red of old tiles above, a gutter along the front.
 f.box(ceiling(),-L-.3,L+.3,V+H+.18,V+H+.22,-D-.35,.5,'t');f.b.quad(roofing(),f.at(-L-.35,V+H+.34,.55),f.at(L+.35,V+H+.34,.55),f.at(L+.35,V+H+.62,-D-.4),f.at(-L-.35,V+H+.62,-D-.4));f.box(B,-L-.35,L+.35,V+H+.14,V+H+.36,.5,.57);for(const s of [-1,1])f.box(B,s*(L+.33)-.02,s*(L+.33)+.02,V+H+.14,V+H+.5,-D-.4,.55)
 // Over the inner half a second roof lies half a metre higher on a band of glass, and the light of the park comes in through that.
 if(o.wild){const h=V+H+.42,z0=-D-.9,z1=-D*.42;f.box(paint('glass',0x4c6664),-L*.86,L*.86,h,h+.52,z0,z1,'kf');for(let i=0,m=low?4:round(long/1.5);i<=m;i++){const u=-L*.86+L*1.72*i/m;f.box(i%3?iron():B,u-.03,u+.03,h,h+.54,z1-.02,z1+.03,'k')}f.box(B,-L*.92,L*.92,h+.52,h+.66,z0-.3,z1+.42,'k');f.box(roofing(),-L*.92,L*.92,h+.66,h+.68,z0-.3,z1+.42,'b')}
 // The awning: a white sheet for each bay on arms that lean out, its edge cut in shallow bows.
 const A=o.awning??2.1;if(A)for(let i=0;i<n;i++){
  const u=-L+i*w+.04,c=cloth(),drop=.62+.05*r();b.hue=[1-.05*r(),1-.05*r(),1-.07*r()]
  membrane(b,c,(s,t)=>f.at(u+(w-.08)*s,V+H+.16-drop*(1-t)-.05*sin(PI*t)-(t<.02?.06*sin(PI*s):0),.5+A*(1-t)),low?2:6,low?1:4,true,'v');b.hue=undefined
  const e=low?3:7;for(let j=0;j<e;j++){const p=(q:number):P3=>f.at(u+(w-.08)*q,V+H+.16-drop,.5+A),q0=j/e,q1=(j+1)/e,a=p(q0),d=p(q1),h=(q:number)=>o.wild?.14:.11+.10*sin(PI*((q*3)%1));b.leaf(c,[a[0],a[1]-h(q0+.001),a[2]],[d[0],d[1]-h(q1-.001),d[2]],d,a)}
  for(const s of [0,1])b.bar(iron(),f.at(u+(w-.08)*s,V+H-.35,.0),f.at(u+(w-.08)*s,V+H+.16-drop,.48+A),.04,.04,false)
 }
 // Along the front the flower boxes, boarded like the cabins, and the rail inside them.
 // On the terrace of the clock house they run on without a gap, and what grows in them hangs over.
 if(o.wild){const t=V+.52;slats(f,-L-.5,L+.5,V-.42,t,.62,low,.02);for(const s of [-1,1])slats(f.turned(s*(L+.5),0,.33,s*PI/2),-.28,.28,V-.42,t,0,low,.02);f.box(paint('timber',0x2c211a),-L-.46,L+.46,t-.16,t-.09,.06,.60);for(let j=0,m=round((long+.9)/.62);j<m;j++){const [x,y,z]=f.at(-L-.42+(long+.84)*(j+.5)/m,t-.1,.33);wild(k,x,y,z,.66,.24+.30*r()*r()+.06*r(),.44,f.yaw)}
  if(!low)for(let q=0;q<3;q++)f.box(iron(),-L,L,V+.62+.2*q,V+.635+.2*q,-.31,-.295,'lr')
 }else for(let i=0;i<n;i++){const u=-L+i*w;slats(f,u+.12,u+w-.12,V-.05,V+.62,.36,low,.03);f.box(paint('timber',0x2c211a),u+.14,u+w-.14,V+.45,V+.52,.02,.34);const m=max(1,round((w-.3)/(low?1.3:.72)));for(let j=0;j<m;j++){const [x,y,z]=f.at(u+.15+(w-.3)*(j+.5)/m,V+.60,.19);flowers(k,x,y,z,.42,.24+.1*r(),.24)}
  if(!low){f.box(iron(),u,u+w,V+1.02,V+1.05,-.32,-.28);for(let q=1;q<4;q++)f.box(iron(),u,u+w,V+.2*q+.2,V+.2*q+.215,-.31,-.295,'lr')}}
 // At the back boards with a way through, or the park.
 if(o.back==='glass'){for(let i=0;i<n;i++){const g=f.turned(-L+(i+.5)*w,0,-D+.08,0),q=r();if(q<.42){g.box(paint('glass',0x26302f),-w/2+.12,w/2-.12,V+.05,V+H-.2,-.02,.02,'kf');for(const u of [-w/2+.12,-w/6,w/6,w/2-.12])g.box(iron(),u-.025,u+.025,V,V+H-.14,-.03,.04)}else if(q<.8){slats(g,-w/2+.2,w/2-.2,V-.1,V+.55,.1,low,.02);for(let j=0;j<(low?1:3);j++){const [x,y,z]=g.at((j-1)*w*.3,V+.5,-.12);shrub(k,x,y,z,.9+.3*r(),.9+.8*r(),r()<.5?fresh:dull)}}}}
 else if(o.back!=='open')for(let i=0;i<n;i++)if(i%4!==2){const g=f.turned(-L+(i+.5)*w,0,-D+.08,0);slats(g,-w/2+.1,w/2-.1,V,V+2.25,0,low,.02)}
 // Tables in two rows, and people who stand and talk between them.
 for(let i=0,m=floor(long/(low?3.2:2.15));i<m;i++)for(const z of [-1.35,-3.3,-5.0]){if(z<-D+1||r()<.12)continue;table(k,f,-L+(i+.5)*long/m+(r()-.5)*.4,V,z+(r()-.5)*.3,full*(z>-2?1:.7))}
 for(let i=0,m=round(long*.50*full);i<m;i++){const p=f.at(-L+.6+(long-1.2)*r(),V,-.7-(D-1.5)*r()**1.7);k.person(p[0],p[1],p[2],false,f.yaw+(r()<.7?0:PI*r())+(r()-.5)*.8)}
}
// The screen hangs in the front of a house of battens, twice as broad as itself, and on top of that sit those who talk about it: a floor of
// posts and glass under a thin flat roof, open at one end, where the stair comes up (photographs 0115, 0147 and 0868).
export function screen(k:Kit,f:Face,w:number,h:number){
 const {b,low}=k,y=1.25,W=w*1.09,t=y+h+.62,D=3.6,H=1.95,P=post(),B=beam(),top=t+.12+H
 slats(f,-W,-w/2,0,t,.1,low);slats(f,w/2,W,0,t,.1,low);slats(f,-w/2,w/2,0,y,.1,low,0);slats(f,-w/2,w/2,y+h,t,.1,low)
 for(const s of [-1,1]){slats(f.turned(s*W,0,-D/2+.05,s*PI/2),-D/2,D/2,0,t,0,low);f.box(P,s*W-.09,s*W+.09,0,t+.06,.02,.2,'b');f.box(P,s*(w/2+.05)-.05,s*(w/2+.05)+.05,y-.1,y+h+.1,.1,.2,'k')}
 slats(f.turned(0,0,-D+.05,PI),-W,W,0,t,0,true);f.box(paint('steel',0x101213),-w/2,w/2,y,y+h,-.1,.02,'k')
 // A sill of pale wood under the picture, the same over it, and the edge of the floor.
 f.box(P,-w/2-.1,w/2+.1,y-.12,y-.01,.1,.30,'k');f.box(P,-w/2-.1,w/2+.1,y+h+.01,y+h+.09,.1,.24,'k');f.box(P,-W-.12,W+.12,t,t+.12,-D-.05,.34);f.box(deck(),-W,W,t+.12,t+.14,-D,.2,'b')
 // The floor above: six posts, a rail, glass between some of them, a dark back, and the roof with its rafters.
 const n=6,at=(i:number)=>-W+.1+(2*W-.2)*i/n;for(let i=0;i<=n;i++)for(const o of [.12,-D+.12])f.box(B,at(i)-.06,at(i)+.06,t+.1,top,o-.06,o+.06,'tb')
 f.box(P,-W,W,t+1.08,t+1.15,.08,.17);for(let i=0;i<n;i++){
  const u0=at(i)+.06,u1=at(i+1)-.06;if(i!==n-1){const g=new T.Group();g.position.set(...f.at((u0+u1)/2,t+.12+H/2,.1));g.rotation.y=f.yaw;k.glass.add(g);pane(g,0x5d747c,0,0,0,u1-u0,H-.12,.015);f.box(iron(),(u0+u1)/2-.02,(u0+u1)/2+.02,t+.12,top-.05,.07,.12,'k')}
  else for(const v of [.42,.75])f.box(iron(),u0,u1,t+v,t+v+.03,.1,.13)
  if(i<n-1){f.box(paint('timber',0xb58350),u0+.1,u1-.1,t+.83,t+.88,-.75,-.12);if(!low)for(const q of [.3,.7]){const u=u0+(u1-u0)*q;f.box(iron(),u-.23,u+.23,t+.94,t+1.22,-.42,-.39)}}
 }
 f.box(paint('timber',0x33241c),-W+.1,W-1.6,t+.12,top-.05,-D+.2,-D+.26);f.box(ceiling(),-W-.1,W+.1,top-.02,top+.03,-D-.1,.5,'');f.box(roofing(),-W-.2,W+.2,top+.13,top+.2,-D-.2,.62);f.box(P,-W-.22,W+.22,top+.03,top+.17,.56,.64,'k');for(const s of [-1,1])f.box(P,s*(W+.2)-.03,s*(W+.2)+.03,top+.03,top+.17,-D-.2,.6)
 for(let i=0,m=low?5:14;i<=m;i++){const u=-W+2*W*i/m;f.box(B,u-.035,u+.035,top+.03,top+.13,-D,.56,'t')}
 for(let i=0;i<7;i++){const u=-W+1.1+i*1.62+.3*((i*.618)%1),p=f.at(u,t+.14,-1.15-.25*(i%2));k.person(p[0],p[1],p[2],i!==3,f.yaw+(i-3)*-.05)}
 // An aerial, a cooler and a lamp on the roof, and the stair behind the open end.
 if(!low){b.pipe(iron(),[f.at(-W+.8,top+.2,-1),f.at(-W+.8,top+2.0,-1)],.018,5);for(const q of [.9,1.2,1.5])b.bar(iron(),f.at(-W+.45,top+.2+q,-1),f.at(-W+1.15,top+.2+q,-1),.012,.012);f.box(paint('sheet',0xd5d7d4),W-3.2,W-2.2,top+.2,top+.86,-2.4,-2.0)}
 const s=f.turned(W+.75,0,-D+.2,0);for(let i=0,m=low?8:20;i<m;i++)s.box(deck(),-.6,.5,t*(i+1)/m-.05,t*(i+1)/m,-3.6+3.8*i/m,-3.6+3.8*i/m+.28);for(const u of [-.6,.5]){b.bar(B,s.at(u,.1,-3.6),s.at(u,t,.2),.05,.24);b.bar(iron(),s.at(u,1.0,-3.6),s.at(u,t+1,.2),.04,.04)}
 const [x,Y,z]=f.at(0,y+h/2,.06);return {x,y:Y,z,yaw:f.yaw,w,h}
}
// A sail with four corners, two of them held high by masts that lean away and are tied to the ground.
export function sail(k:Kit,c:readonly [P3,P3,P3,P3],ground:(x:number,z:number)=>number){
 const {b,low}=k,S=paint('canvas',0xf6f4ee),mid=c.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4,a[2]+p[2]/4],[0,0,0]) as unknown as P3
 membrane(b,S,(u,v)=>{const q=(i:number)=>(1-u)*(1-v)*c[0][i]+u*(1-v)*c[1][i]+u*v*c[2][i]+(1-u)*v*c[3][i],e=.16*(sin(PI*u)*(1-4*v*(1-v))+sin(PI*v)*(1-4*u*(1-u)));return [q(0)+(mid[0]-q(0))*e,q(1),q(2)+(mid[2]-q(2))*e]},low?5:12,low?5:12,true)
 for(const p of c){const dx=p[0]-mid[0],dz=p[2]-mid[2],l=Math.hypot(dx,dz),x=p[0]+dx/l*.5,z=p[2]+dz/l*.5,y=ground(x,z),fx=p[0]-dx/l*.2,fz=p[2]-dz/l*.2;b.pipe(paint('steel',0xe9e8e4),[[fx,ground(fx,fz)-.05,fz],[x,p[1]+.15,z]],.055,low?4:8,.045,true);b.pipe(paint('steel',0xb9bcbc),[[x,p[1]+.1,z],[p[0]+dx/l*2.6,y,p[2]+dz/l*2.6]],.008,3);b.pipe(paint('steel',0xb9bcbc),[p,[x,p[1]+.1,z]],.012,3)}
}
// The guests' terrace before the house of Raffaello, as it stood in May 2025: one long deck on the slope with a rail of glass, tables with
// white cloths, and over it a row of sails that hang from a tall mast in the middle of each and are tied down between them. Dark green
// boards close it towards the trees. `left` is the end of it that has no house behind.
export function marquee(k:Kit,f:Face,long:number,n:number,skirt:number,left:-1|1,ground:(x:number,z:number)=>number,sign?:(f:Face,u0:number,u1:number,v:number,h:number)=>void){
 const {b,low,r}=k,D=9.2,V=.45,L=long/2,w=long/n,S=paint('canvas',0xeceae4),mast=paint('steel',0xe9e8e4),rope=paint('steel',0xa9adad)
 f.box(deck(),-L,L,V-.14,V,-D,.05,'b');f.box(paint('timber',0x4a2f22),-L,L,V-.34,V-.13,-.03,.07,'b');slats(f,-L,L,-skirt,V-.36,.0,low,0)
 const g=new T.Group();g.position.set(...f.at(0,V+.56,-.12));g.rotation.y=f.yaw;k.glass.add(g);pane(g,0xb9c8c6,0,0,0,long,.94,.012)
 for(let i=0,m=low?14:round(long/1.45);i<=m;i++){const u=-L+long*i/m;f.box(rope,u-.022,u+.022,V-.1,V+1.04,-.15,-.09,'k')}f.box(rope,-L,L,V+1.03,V+1.07,-.15,-.09)
 for(let i=0;i<n;i++){
  const c=-L+(i+.5)*w,up=4.1+.35*r(),lo=2.6+.25*r(),lean=.5*(r()-.5),t=(u:number)=>Math.abs(2*u-1)
  b.hue=[1-.04*r(),1-.04*r(),1-.05*r()]
  membrane(b,S,(u,v)=>{const q=t(u),h=lo+(up-lo)*(1-q)**1.32*(1-.34*sin(PI*v)),e=.9*sin(PI*q);return f.at(c+w*(u-.5)+lean*(1-q),V+h,1.7-e*.8-(D+2.6-1.6*e)*v)},low?8:18,low?3:7,true);b.hue=undefined
  for(const [z,a] of [[1.75,1],[-D-1.0,-1]] as const){
   const top=f.at(c+lean,V+up+.28,z),foot=f.at(c+lean*.4,V,z-a*1.3);b.pipe(mast,[foot,top],.065,low?4:8,.05,true)
   for(const s of [-1,1]){const p=f.at(c+s*w*.30,0,z+a*1.5);b.pipe(rope,[top,[p[0],ground(p[0],p[2]),p[2]]],.011,3)}
   // Between two sails stands a short one that leans out and holds both down.
   for(const s of i?[1]:[-1,1]){const T_=f.at(c+s*(w/2),V+lo+.12,z*.96),q=f.at(c+s*(w/2),0,z+a*1.5);b.pipe(mast,[f.at(c+s*(w/2),V,z-a*.9),T_],.045,low?4:7,.04,true);b.pipe(rope,[T_,[q[0],ground(q[0],q[2]),q[2]]],.011,3)}
  }
 }
 // The boards behind, over a third of its length from the free end and round the corner.
 const G=paint('fibre',0x23463b),u0=left*L,u1=left*(L-13.5),[A,B]=[min(u0,u1),max(u0,u1)];f.box(G,A,B,V-.6,V+2.55,-D-.12,-D-.04,'');for(let i=0,m=low?4:11;i<=m;i++)f.box(paint('fibre',0x1b382f),A+(B-A)*i/m-.012,A+(B-A)*i/m+.012,V,V+2.55,-D-.04,-D-.034,'k')
 sign?.(f,A,B,V,-D-.03);const e=f.turned(left*L,0,-D/2,left*PI/2);e.box(G,-D/2,D/2-3.2,V-.6,V+2.55,-.10,-.02,'')
 for(let i=0,m=floor((long-1)/(low?3.4:2.3));i<m;i++)for(const z of [-1.5,-3.7,-5.9]){if(r()<.13)continue;table(k,f,-L+.6+(i+.5)*(long-1.2)/m+(r()-.5)*.5,V,z+(r()-.5)*.4,z>-2?.95:.72)}
 for(let i=0,m=round(long*(low?.3:.9));i<m;i++){const p=f.at(-L+.6+(long-1.2)*r(),V,-.55-(D-2)*r()**1.9);k.person(p[0],p[1],p[2],false,f.yaw+(r()<.7?0:2*PI*r())+(r()-.5)*.8)}
 for(let i=0;i<(low?3:9);i++){const [x,y,z]=f.at(-L+2+(long-4)*r(),V,-D+.8);shrub(k,x,y,z,.9+.4*r(),1.3+.7*r(),r()<.5?fresh:dull)}
}
// The gate of white stone behind the terraces, as one sees it through the trees from the far corner: square piers with half columns, two round ones
// between them, a plain beam and a gable over the left part.
export function propylaeum(b:Body,x:number,y:number,z:number,yaw:number,low:boolean){
 const f=new Face(b,x,y,z,yaw),m=paint('stone',0xc9bfa8),e=paint('stone',0xb5a98f),H=6.7
 f.box(e,-3.6,3.6,-1.2,.5,-1.6,.7);for(const [u,w] of [[-2.6,1.0],[2.6,1.0]])f.box(m,u-w/2,u+w/2,.5,H,-1.1,.0,'b')
 for(const u of [-3.0,-1.05,.95,2.9]){const [X,Y,Z]=f.at(u,.5,.12);b.turn(m,X,Z,[[.46,Y],[.46,Y+.16],[.36,Y+.26],[.30,Y+H-1.1],[.42,Y+H-.86],[.46,Y+H-.6],[.46,Y+H-.5]],low?7:14)}
 f.box(m,-3.5,3.5,H,H+.72,-1.25,.42);f.box(e,-3.75,3.75,H+.72,H+.94,-1.5,.72);f.b.quad(m,f.at(-3.6,H+.94,.4),f.at(-.8,H+.94,.4),f.at(-2.2,H+1.75,.4),f.at(-2.2,H+1.75,.4));f.box(m,-2.3,-2.1,H+1.6,H+2.0,.1,.4)
}
// The lamps of the park: a cast post in dark green and on it a lantern with four panes.
export function lantern(b:Body,x:number,y:number,z:number,low:boolean){
 const m=paint('steel',0x2a3a33);b.turn(m,x,z,[[.16,y-.1],[.16,y+.35],[.09,y+.5],[.06,y+.9],[.045,y+3.7],[.08,y+3.76],[.05,y+3.9]],low?5:9);b.turn(paint('glass',0xc9cdc4),x,z,[[.10,y+3.9],[.19,y+4.36]],4);b.turn(m,x,z,[[.24,y+4.36],[.12,y+4.52],[.03,y+4.7]],4)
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
