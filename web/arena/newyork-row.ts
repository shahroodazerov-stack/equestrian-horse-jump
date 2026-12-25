// The two houses right behind the gate in New York. The army left the island long ago: a brick
// house for two officers with a porch on both floors, and the storehouse of the quartermaster with
// its gable to the ring, three doors one over the other and a beam to hoist by.
import {Face,bracket,courses,gable,hip} from './joinery'
import {downpipe,lot,washed} from './lived'
import type {Work} from './parts'
import {paint} from './surfaces'
import type {P3} from './body'

const {round,abs,PI,min}=Math
const slate=[0x4d5458,0x565b5c,0x444b52,0x5d5a58]
// Sashes with six panes, a lintel of stone that has kept some soot, shutters where they still hang.
function sash(k:Work,f:Face,u:number,v:number,w:number,h:number,stone:number,shut:number|undefined,low:boolean){
 const S=paint('stone',stone);f.window(k,u,v,w,h,{frame:paint('timber',0xe9e4d6),bars:low?[2,2]:[2,4],out:.02,wide:.08,sill:false});f.box(S,u-w/2-.22,u+w/2+.22,v+h+.08,v+h+.46,0,.07,'k');f.box(S,u-w/2-.18,u+w/2+.18,v-.28,v-.08,0,.16,'k')
 if(shut===undefined)return
 for(const e of [-1,1]){const r=lot([u,v,e]);if(r<.12)continue;const a=u+e*(w/2+.12),c=a+e*w*.48,m=paint('timber',shut);f.box(m,min(a,c),Math.max(a,c),v-.04,v+h+.04,.03,.09,'k');if(!low)for(let i=1;i<8;i++)f.box(m,min(a,c)+.05,Math.max(a,c)-.05,v+i*h/8-.03,v+i*h/8+.02,.09,.115,'klr')}
}
export function officers(k:Work,x:number,z:number,yaw:number,low:boolean){
 const {b}=k,W=25,D=15.5,f=new Face(b,x,0,z,yaw),B=paint('brick',0x7a4030),S=paint('stone',0xb9ab92),T=paint('timber',0xe6e0d0),L=paint('zinc',0x6f7a78),tiles=slate.map(c=>paint('stone',c)),e=9.4,a=W/2,deep=0x2e4038
 f.box(paint('stone',0x8b8375),-a-.12,a+.12,0,1,-D-.1,.12,'b');f.box(B,-a,a,1,e,-D,0,'bt');f.box(S,-a-.06,a+.06,1,1.16,-D-.06,.1);f.box(S,-a-.05,a+.05,5.05,5.28,-D-.05,.08)
 // A cornice of painted wood on blocks, and the slates above it.
 f.box(T,-a-.2,a+.2,e-.5,e-.12,-D-.2,.22);f.box(T,-a-.72,a+.72,e-.12,e+.16,-D-.72,.72);if(!low)for(let i=0,n=round(W/.75);i<=n;i++)f.box(T,-a-.1+i*(W+.0)/n,-a+.12+i*W/n,e-.36,e-.12,.2,.6,'k')
 hip(f,{u0:-a-.75,u1:a+.75,o0:-D-.75,o1:.75,v:e+.16,rise:4.9,tiles,trim:T,step:low?.9:.42,flat:.22})
 // The party wall is off the middle: the colonel had one bay more than the captain.
 const bays=[-10.7,-7.5,-4.3,-.9,3.1,6.3,10.1],door=[-4.3,6.3];for(const u of bays)for(const v of [1.75,5.95]){if(v<2&&door.includes(u))continue;sash(k,f,u,v,1.15,v<2?2.45:2.1,0xb9ab92,v>2||abs(u)>9?deep:undefined,low)}
 for(const u of door){f.box(paint('timber',0x27332d),u-.55,u+.55,1.1,3.4,.02,.08,'k');f.box(T,u-1,u-.6,1.1,3.5,0,.14,'k');f.box(T,u+.6,u+1,1.1,3.5,0,.14,'k');f.window(k,u,3.55,1.4,.5,{frame:T,bars:[4,1],out:.02,sill:false})}
 for(const [s,yaw_] of [[-1,-PI/2],[1,PI/2]]){const q=f.turned(s*a,0,-D/2,yaw_);for(const u of [-5,-1.2,4.4])for(const v of [1.75,5.95])sash(k,q,u,v,1.1,2.2,0xb9ab92,undefined,low);downpipe(q,s*D*.48,0,e-.5,.02)}
 // The porch: ten pairs of posts are never plumb after a century. Its roof is painted tin.
 const o=3.1,p0=-a+1.3,p1=a-3.4,n=8;f.box(paint('timber',0x7d8580),p0-.2,p1+.2,.86,1.02,0,o+.15);f.box(paint('brick',0x5e352a),p0,p1,0,.86,o-.35,o-.05,'k');f.box(T,p0-.15,p1+.15,5.0,5.3,.05,o+.12);f.box(T,p0-.15,p1+.15,8.2,8.5,.05,o+.12)
 for(let i=0;i<=n;i++){const u=p0+.18+i*(p1-p0-.36)/n,q=.03*(lot([u,i,2])-.5);b.bar(T,f.at(u,1,o-.1),f.at(u+q,5,o-.1),.2,.2);b.bar(T,f.at(u+q,5.3,o-.1),f.at(u-q,8.2,o-.1),.17,.17);if(!low)for(const v of [5,8.2])for(const s of [-1,1])if(i+s>=0&&i+s<=n)bracket(b,T,f.at(u,v-.75,o-.1),f.at(u+s*.7,v-.05,o-.1),.06,3)}
 f.balustrade(T,p0+.1,p1-.1,5.3,o-.1,.92,low,.14,(p1-p0)/n);for(let i=0;i<n;i++){const u0=p0+.28+i*(p1-p0-.36)/n,u1=u0+(p1-p0-.36)/n-.2;if(door.some(d=>d>u0-.4&&d<u1+.4))continue;f.balustrade(T,u0,u1,1.02,o-.1,.88,low,.14,3)}
 courses(b,L,f.at(p0-.5,8.5,o+.5),f.at(p1+.5,8.5,o+.5),f.at(p1+.2,9.1,.05),f.at(p0-.2,9.1,.05),1.1);for(const [i,u] of door.entries()){for(let j=0;j<5;j++)f.box(i?S:paint('timber',0x8b8a7e),u-1.5+i*.2,u+1.5-i*.2,0,.86-j*.17,o+.1+j*.32,o+.42+j*.32,'kb');for(const s of [-1.45,1.45])b.bar(T,f.at(u+s,1.9,o+.1),f.at(u+s,1,o+1.7),.07,.07)}
 // Dormers that look out of the slates, two with a light, and four stacks with their pots.
 for(const [u,w] of [[-7.4,1.5],[-1.6,2.2],[5.6,1.5]] as const){const v=e+1.05;f.box(T,u-w/2-.18,u+w/2+.18,v,v+1.75,-3.6,-.9,'kb');f.window(k,u,v+.3,w-.3,1.25,{frame:T,bars:[w>2?4:2,2],out:-.87,sill:false});const g=new Face(b,...f.at(u,0,-.9),yaw);gable(g,{u0:-w/2-.2,u1:w/2+.2,v:v+1.75,rise:.85,deep:3.2,over:.18,tiles,trim:T,wall:T,step:low?.9:.42})}
 for(const [i,[u,q]] of ([[-a+1.7,-4.2],[-a+1.7,-11.4],[2.0,-7.6],[a-1.5,-5]] as const).entries()){const h=e+6.3+.5*lot([u,q,4]);f.box(B,u-.55,u+.55,e-.2,h,q-.95,q+.95,'b');f.box(S,u-.7,u+.7,h-.5,h-.3,q-1.1,q+1.1);f.box(S,u-.66,u+.66,h,h+.14,q-1.06,q+1.06);for(let j=0;j<(low?1:3);j++){if(i===2&&j===1)continue;const p=f.at(u,0,q-.6+j*.6);b.turn(paint('brick',0xa8683f),p[0],p[2],[[.17,h+.1],[.14,h+.8],[.18,h+.85]],low?5:8)}}
 // Creeper on the captain's end: it has reached the gutter, and nobody cuts it.
 if(!low)for(let i=0;i<220;i++){const r=lot([i,1,8]),t=lot([i,2,8]),v=.3+8.8*t,w=(1.6+1.5*Math.sin(v*1.1+1))*(1-.45*t),u=a-.35-w*r*r;if(u<p1+.4&&v>4.6&&v<5.6)continue;const s=.26+.3*lot([i,3,8]),c=[0x3f5a2b,0x4d6a30,0x35502a,0x7a4a2a][Math.floor(4*lot([i,4,8])**1.4)],q=.08+.12*lot([i,5,8]);washed(b,[1,1,1],()=>b.leaf(paint('canvas',c),f.at(u-s,v-s*.8,q),f.at(u+s,v-s*.6,q+.03),f.at(u+s*.8,v+s,q+.02),f.at(u-s*.7,v+s*.9,q)))}
 // Somebody lives here in summer: chairs, a line of flags of the show, a bench.
 for(const [u,v] of [[-9,1.02],[-6.1,1.02],[-1.9,1.02],[1.6,1.02],[-8.2,5.3],[-5.6,5.3],[.6,5.3],[4.4,5.3],[8,5.3]] as const)if(!low||u>0)k.person(...f.at(u,v,1.7),false,yaw)
}
export function storehouse(k:Work,x:number,z:number,yaw:number,low:boolean){
 const {b}=k,W=17.4,D=24,f=new Face(b,x,0,z,yaw),B=paint('brick',0x93705a),dark=paint('brick',0x7c5b48),S=paint('stone',0xa79c88),I=paint('steel',0x2f3a3a),R=paint('sheet',0x767b78),a=W/2,e=8.6,rise=4.6,top=e+rise,P=(u:number,v:number,o:number):P3=>f.at(u,v,o)
 f.box(paint('stone',0x857c6e),-a-.1,a+.1,0,.9,-D-.1,.1,'b');f.box(B,-a,a,.9,e,-D,0,'bt')
 // The gable is one wall with the front and rises in three steps over the roof.
 b.tri(B,P(-a,e,0),P(a,e,0),P(0,top,0));b.tri(B,P(a,e,-D),P(-a,e,-D),P(0,top,-D));for(const s of [-1,1])for(let i=0;i<4;i++){const u=a-(i+.0)*a/4,c=u-a/4,v=e+rise*(i+1)/4+.35;f.box(B,min(s*u,s*c),Math.max(s*u,s*c),e-.2+rise*i/4,v,-.45,.0,'');f.box(S,min(s*u,s*c)-.1,Math.max(s*u,s*c)+.1,v,v+.18,-.55,.12)}
 courses(b,R,P(-a-.5,e-.15,-D-.3),P(-a-.5,e-.15,-.4),P(0,top,-.4),P(0,top,-D-.3),2.2);courses(b,R,P(a+.5,e-.15,-.4),P(a+.5,e-.15,-D-.3),P(0,top,-D-.3),P(0,top,-.4),2.2);if(!low)for(const s of [-1,1])for(let i=0;i<=26;i++){const q=-.6-i*(D-.6)/26;b.bar(R,P(s*(a+.48),e-.06,q),P(0,top+.08,q),.05,.07,false)}
 // Piers of brick, and between them the doors: the lowest was widened for lorries.
 for(const u of [-a+.4,-3.1,3.1,a-.4])f.box(B,u-.4,u+.4,.9,abs(u)>5?e-.3:e+1.6,0,.24,'kb');f.box(dark,-a,a,4.55,4.8,0,.12,'k');f.box(S,-a,a,.9,1.04,0,.1,'k')
 for(const [v,w,h,open] of [[.1,3.9,3.6,1],[5.0,2.5,2.3,0],[9.25,2.0,1.9,0]] as const){const g=paint('timber',v<1?0x355047:0x3d5a4e);f.box(paint('render',0x1b1a18),-w/2,w/2,v,v+h,-.02,.03,'k');for(const s of [-1,1]){const q=open?s*(w/2+w/4+.1):s*w/4;f.box(g,q-w/4+.02,q+w/4-.02,v+.05,v+h-.05,.05,.13,'k');for(const t of [.2,.78])f.box(I,q-w/4+.05,q+w/4-.05,v+h*t-.05,v+h*t+.05,.13,.16,'k');if(!low)b.bar(paint('timber',0x2c4238),f.at(q-w/4+.1,v+h*.22,.14),f.at(q+w/4-.1,v+h*.76,.14),.12,.04,false)}
  const n=low?5:9,r=w/2+.1;for(let i=0;i<n;i++){const t0=-1+2*i/n,t1=-1+2*(i+1)/n,q=(t:number,d:number)=>P(t*(r+d*.4),v+h+.42*(1-t*t)+d,.09);b.quad(dark,q(t0,0),q(t1,0),q(t1,.42),q(t0,.42));b.quad(dark,P(t0*r,v+h-.02,.06),P(t1*r,v+h-.02,.06),q(t1,0),q(t0,0))}if(v>1){f.box(S,-w/2-.2,w/2+.2,v-.2,v,0,.2,'k');for(let i=0;i<3;i++)f.box(I,-w/2,w/2,v+.35+i*.35,v+.39+i*.35,.17,.2,'klr')}}
 // Inside the open door stands what the show keeps there.
 for(const [u,h,c] of [[-1.3,1.5,0x9c7a4c],[-.2,1.1,0x7d6a50],[1.1,1.9,0x8d3b2c]] as const)f.box(paint('timber',c),u-.5,u+.5,.1,.1+h,.04,.3,'k')
 // Windows with iron shutters, most of them open, two rusted shut in 1966.
 for(const u of [-5.7,5.7])for(const [v,h] of [[1.9,2],[5.5,1.9]] as const){const w=1.5;f.window(k,u,v,w,h,{frame:I,bars:[3,4],out:.02,wide:.07,sill:false});f.box(dark,u-w/2-.25,u+w/2+.25,v+h+.05,v+h+.42,0,.08,'k');f.box(S,u-w/2-.2,u+w/2+.2,v-.24,v-.06,0,.15,'k');const shut=lot([u,v,6])<.3;for(const s of [-1,1]){const M=paint('steel',shut?0x6a4533:0x3f4d49),q=u+s*(shut?w/4:w*.79);f.box(M,q-w/4+.02,q+w/4-.02,v-.02,v+h+.02,.08,.13,'k');for(const t of [.2,.8])f.box(M,q-w/4,q+w/4,v+h*t-.05,v+h*t+.05,.13,.17,'k')}}
 for(const [s,y] of [[-1,-PI/2],[1,PI/2]]){const q=f.turned(s*a,0,-D/2,y);for(let i=0;i<5;i++){const u=-D/2+2.6+i*4.7;q.box(B,u-2.35-.3,u-2.35+.3,.9,e-.3,0,.2,'kb');for(const v of [1.9,5.5])q.window(k,u,v,1.4,1.9,{frame:I,bars:[3,4],out:.02,wide:.07,sill:false})}q.box(paint('steel',0x3b4042),-D/2,D/2,e-.35,e-.12,.15,.42);downpipe(q,s*(D/2-.5),0,e-.3,.02)}
 // The beam and its hook, an iron lamp, plates where the tie rods come through.
 b.bar(I,P(0,12.15,-.4),P(0,12.15,2.1),.2,.32);b.pipe(I,[P(0,12,1.8),P(0,9.9,1.8)],.025,4);b.slab(I,...P(0,9.75,1.8),.2,.3,.2);bracket(b,I,P(0,11.2,0),P(0,12,1.2),.08,4);if(!low)for(const u of [-6.9,-2.4,2.4,6.9])for(const v of [4.68,8.2]){const p=(t:number):P3=>P(u+.24*Math.cos(t),v+.24*Math.sin(t),.27);for(let i=0;i<8;i++)b.tri(I,P(u,v,.3),p(i*PI/4),p((i+1)*PI/4))}
 // The number of the store, in white oil paint, and most of the words under it.
 const face=k.print.face('stores',760,96,(c,w,h)=>{c.fillStyle='#8a6750';c.fillRect(0,0,w,h);c.globalAlpha=.82;c.fillStyle='#ddd2ba';c.textAlign='center';c.textBaseline='middle';c.font='800 78px "Barlow Condensed",sans-serif';c.fillText('STOREHOUSE 9   Q.M. FORAGE',w/2,52,w-24);c.globalAlpha=1;for(let i=0;i<2200;i++){const x=lot([i,1,5])*w,y=lot([i,2,5])*h;c.fillStyle=`rgba(138,103,80,${.25+.6*lot([i,3,5])})`;c.fillRect(x,y,2+9*lot([i,4,5]),1+3*lot([i,5,5]))}for(let y=0;y<h;y+=5){c.fillStyle='rgba(60,38,28,.18)';c.fillRect(0,y,w,1.2)}})
 k.print.quad(P(-2.72,8.24,.02),P(2.72,8.24,.02),P(2.72,8.93,.02),P(-2.72,8.93,.02),face)
 for(const [u,v,o] of [[-4.6,0,2.2],[-3.4,0,3],[2.6,0,2.4],[4.9,0,3.4]] as const)k.person(...f.at(u,v,o),false,yaw+u*.3)
}
