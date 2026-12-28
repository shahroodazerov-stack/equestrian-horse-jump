// What a rider sees on turning round: the side behind the gate. Over the tents
// of the show stands one large thing that belongs to the place, and behind it a
// far line of hills or towers. A model is one draw call, a line of hills another.
import * as T from 'three'
import type {Building} from '../estate'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {Face,courses,hip,membrane,plan,towers,type Tier} from './joinery'
import {aired,ease,massif,range,ripple,sandstone,skins,wilds} from './sward'
import {washed} from './lived'
import {arches,statue} from './masonry'
import {paint,settle} from './surfaces'
import {vista} from './vista'

const {sin,cos,PI,abs,floor,max,sqrt}=Math
const dice=(n:number)=>()=>(n=n*16807%2147483647)/2147483647
// Nothing here is drawn while the rider looks the other way.
const seen=(o:T.Object3D)=>o.traverse(q=>{q.frustumCulled=true})
// One mesh, seen through k times the air of its distance.
export function stand(root:T.Object3D,b:Body,name:string,murk=1,k=1){const g=group(root);b.into(g);settle(g,{cast:false});aired(g,murk,k);seen(g);g.name=name}
// Hills across the whole back, h metres at the most: farmland and woods, in the south pines and
// pale ledges. cloth is the colour of the ground there, wave says which part of them one sees.
type Ridge={name:string,h:number,z?:number,k?:number,murk?:number,low:boolean,wave?:number,seed?:number,cloth:string[],dry?:boolean}
const mean=(l:string[])=>l.reduce((a,c)=>a.add(new T.Color(c)),new T.Color(0)).multiplyScalar(1/l.length).toArray()
export function ridge(root:T.Object3D,o:Ridge){
 const z=o.z??560,south=!!o.dry,up=o.h/(z+150),flat=!south&&up<.065,c=mean(o.cloth),b=south?[.17,.18,.07]:[.13,.17,.055],tint=[0,1,2].map(i=>max(.8,Math.min(1.45,.45+.55*c[i]/b[i]))) as [number,number,number]
 // Low land is the front row of the farmland alone.
 const away=flat?z/330:max(1,z/560),rise=flat?max(.7,up/.034):max(.55,up/(south?.17:.150))
 vista(root,south?'maquis':'weald',{name:o.name,low:o.low,murk:o.murk??2,k:(o.k??5)*.8/away,mist:.7,damp:30,turn:180+14*sin((o.wave??0)*2.1),mirror:(o.seed??0)%4<2,rise,away,tint,only:flat?[1]:undefined,behind:true})
}
// A window in a stone surround with its bars.
function light(f:Face,u:number,v:number,w:number,h:number,o:number,trim:T.Material,glass:T.Material,low:boolean){
 f.box(trim,u-w/2-.24,u+w/2+.24,v-.26,v+h+.34,o,o+.12,'k');f.box(glass,u-w/2,u+w/2,v,v+h,o+.12,o+.15,'k')
 if(!low){f.box(trim,u-.05,u+.05,v,v+h,o+.15,o+.19,'ktb');for(const t of [.33,.66])f.box(trim,u-w/2,u+w/2,v+h*t-.045,v+h*t+.045,o+.15,o+.19,'klr')}
}

// ---------------------------------------------------------------- boxes of a far town
export const box=(x:number,z:number,w:number,d:number,h:number,c:string,b=0,r=0,rc='#6f9a86'):Building=>({k:2,h,b,y:0,r,c,rc:r?rc:'#8b8983',m:'',n:'',p:[x-w/2,z-d/2,x+w/2,z-d/2,x+w/2,z+d/2,x-w/2,z+d/2]})
const spread=(n:number)=>abs(sin(n*12.9898)*43758.5453)%1
const plain=(deg:number,d:number,w:number,h:number,c:string)=>box(d*sin(deg*PI/180),-d*cos(deg*PI/180),w,w*.85,h,c)

// ---------------------------------------------------------------- Attica
// A white town climbs the first slope. Behind it the marble mountain.
const slope=(u:number,v:number)=>47*ease(0,.16,u)*ease(1,.84,u)*(.8+.2*sin(u*11+.6))*(1-(1-v)**1.5)
export function attica(root:T.Object3D,low:boolean){
 seen(range(root,{from:[420,196],to:[-420,206],deep:170,h:slope,foot:-3,murk:1.2,k:1.6,low,name:'Town slope',size:low?[1024,128]:[2048,256],paint(c,W,H){const r=dice(23);c.fillStyle='#a8925e';c.fillRect(0,0,W,H);for(let i=0;i<300;i++){c.fillStyle=['#b9a26c','#97854f','#c7b484','#8c8450'][floor(4*r())];c.fillRect(r()*W,r()*H,20+70*r(),3+9*r())}for(let i=0;i<2300;i++){c.fillStyle=['#5c6b45','#6f7d56','#475636'][floor(3*r())];c.beginPath();c.ellipse(r()*W,r()*H,1.5+3*r(),2+3.4*r(),0,0,7);c.fill()}}}))
 ridge(root,{name:'Marble mountain',dry:true,h:150,z:640,k:5,murk:1.7,low,wave:4.1,seed:31,cloth:['#7d7557','#8f8566','#6e6a4c','#9a8e70']})
}
export const town:Building[]=Array.from({length:120},(_,i)=>{
 const v=.04+.8*spread(i+4)**.9,x=-190+390*spread(i+77),u=(420-x)/840,z=196+10*u+170*v,w=8+7*spread(i+2),d=8+5*spread(i+8),h=5.5+3.2*floor(2.6*spread(i+15)),a=(spread(i+6)-.5)*.7,c=cos(a),s=sin(a)
 return {k:1,h,b:0,y:-4.2+slope(u,v),r:i%4?0:2,c:['#f7f3e9','#efe6d3','#f9f7f0','#e9d3b2','#f3ede0'][i%5],rc:i%4?'#d9d0bf':'#b5694a',m:'',n:'',p:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].flatMap(([p,q])=>[x+c*p+s*q,z-s*p+c*q])}
})

// ---------------------------------------------------------------- Rio
// Two peaks that lean on each other over the beach, and the white flats along it.
export function brothers(root:T.Object3D,low:boolean){
 const h=(x:number,z:number)=>{const a=ripple(x*.014,z*.014+3),c=ripple(x*.045+7,z*.045),p=(cx:number,cz:number,l:number,r:number,d:number,H:number,q:number)=>H*Math.exp(-Math.pow(Math.hypot((x-cx)/(x<cx?l:r),(z-cz)/d),q));return Math.max(p(-150,640,150,62,80,218,1.9),p(-262,650,80,70,70,166,2.2),p(60,690,260,240,90,74,2))*(.86+.28*a+.1*(c-.5))-3}
 seen(massif(root,wilds(2,2.6,{rock:0xa49784,wood:0x20401f,wood2:0x4d6d2e,steep:.56,crown:11}),{x0:-460,x1:420,z0:520,z1:800,nx:low?70:180,nz:low?24:60,h,name:'Two brothers'}))
}

// ---------------------------------------------------------------- Mexico City
// A parish church of rose stone: two carved towers, a front like an altar, a
// dome in blue and yellow tiles. Behind it the dark ridge south of the valley.
export function parish(root:T.Object3D,low:boolean){
 const b=new Body(),S=paint('stone',0xb07a68),L=paint('stone',0xe4d2b4),D=paint('render',0x43352d),W=paint('timber',0x4f3120),V=paint('glass',0x33403f),B=paint('zinc',0x6b6a4a),z=196,f=new Face(b,26,0,z,PI-.1),n=low?10:20,tiles=[0x2f6fa3,0xe9b93a,0xf0e8d2].map(c=>paint('brick',c)),tone=(t:number,draw:()=>void)=>washed(b,[t,t*.985,t*.96],draw)
 const hole=(g:Face,u:number,v:number,w:number,h:number)=>{const m=low?4:8,q=(t:number)=>g.at(u-w/2*cos(PI*t),v+h-w/2+w/2*sin(PI*t),.2);b.quad(D,g.at(u-w/2,v,.2),g.at(u+w/2,v,.2),g.at(u+w/2,v+h-w/2,.2),g.at(u-w/2,v+h-w/2,.2));for(let i=1;i<m;i++)b.tri(D,q(0),q((i+1)/m),q(i/m))}
 f.box(S,-9,9,-3,24,-42,-1.5,'bf');f.box(S,-19,-9,-3,15,-40,-6,'b');f.box(S,9,19,-3,15,-40,-6,'b')
 for(const s of [-1,1]){f.box(L,s*14-5.3,s*14+5.3,14.4,15.3,-40,-5.6);const w=f.turned(s*14,0,-6,0);w.box(L,-1.5,1.5,7.4,10.4,0,.16,'k');w.box(V,-1.05,1.05,7.85,9.95,.1,.18,'k');for(const e of [-.35,.35])w.box(L,e-.06,e+.06,7.85,9.95,.18,.24,'k')
  for(let i=0;i<5;i++)b.turn(L,...((p:P3):[number,number]=>[p[0],p[2]])(f.at(s*(10.4+i*1.9),0,-6)),[[.34,15.3],[.4,15.7],[.16,16.2],[.24,16.6],[.03,17.3]],low?4:7)}
 // The front in three storeys between carved pillars, saints in their niches. One of them has been gone since the earthquake.
 const rows=[[-.2,8.6,4.2,4.6],[9.5,17,2.8,13.4],[17.9,23.8,1.9,21]]
 rows.forEach(([v0,v1,w,y],j)=>{
  tone(.97+.05*j,()=>arches(f,S,{u0:-3.5,u1:3.5,n:1,v0,v1,w,spring:y,deep:1.4,trim:L,low}));f.sheet(j?V:W,-w/2,v0,w/2,y+w/2,-1.35);if(j){for(const u of [-w/6,w/6])f.box(L,u-.05,u+.05,v0,y+w*.45,-1.35,-1.22,'k');f.balustrade(L,-w/2-.4,w/2+.4,v0,.95,.35,low,.34,1)}else{f.box(D,-.05,.05,v0,y+w/2,-1.35,-1.28,'k');for(let i=0;i<10;i++)f.box(W,-w/2+.2+(i%5)*.86,-w/2+.7+(i%5)*.86,i<5?.4:2.8,i<5?2.4:4.6,-1.35,-1.22,'k')}
  for(const s of [-1,1]){const u=s*6.25,h=v1-v0,c=v0+h*.2;tone(.9+.16*spread(j*3+s),()=>arches(f,S,{u0:u-2.75,u1:u+2.75,n:1,v0:c,v1,w:1.7,spring:c+h*.42,deep:1.1,trim:L,low}));tone(.86,()=>f.sheet(L,u-.85,c,u+.85,c+h*.42+.85,-1.05));tone(.92,()=>f.sheet(S,u-2.75,v0,u+2.75,c));f.box(L,u-1.15,u+1.15,c-.35,c,-.1,.55,'k')
   if(!(j===1&&s>0)){const p=f.at(u,0,-.4);statue(b,L,p[0],c,p[2],h*.42+.35,low,f.yaw,s)}}
  for(const u of [-8.5,-4.05,4.05,8.5]){const p=f.at(u,0,.62),y=[0,9.5,17.9][j],h=[8.6,7.5,5.9][j];tone(.88+.2*spread(u*3+j),()=>b.turn(L,p[0],p[2],[[.78,y],[.78,y+.35],[.42,y+.6],[.36,y+.9],[.66,y+h*.44],[.7,y+h*.46],[.46,y+h*.5],[.62,y+h*.58],[.6,y+h*.66],[.36,y+h*.7],[.5,y+h*.84],[.74,y+h*.93],[.74,y+h]],low?4:8))}})
 for(const [v0,v1] of [[8.6,9.5],[17,17.9],[23.8,25]]){f.box(L,-9.6,9.6,v0+.35,v1,-.2,1.5);f.box(L,-9.3,9.3,v0,v0+.35,-.2,1.05);if(!low)for(let i=0;i<32;i++)f.box(L,-9.1+i*.58,-8.84+i*.58,v0+.1,v0+.35,1.05,1.32,'k')}
 f.box(L,-9.6,9.6,-3,-.18,-1.6,1.5,'b')
 // The gable swings up in curves to a round window and a cross.
 {const q=(t:number)=>{const a=abs(2*t-1);return 25+(a>.72?1.1*(1-a)/.28:a>.4?1.1+2.5*sqrt((.72-a)/.32):3.6+1.9*sqrt(max(0,1-(a/.4)**2)))},m=low?20:44;for(let i=0;i<m;i++){const u=-9+18*i/m,v=-9+18*(i+1)/m,y=q(i/m+1e-4),w=q((i+1)/m-1e-4);b.quad(S,f.at(u,24.9,.35),f.at(v,24.9,.35),f.at(v,w,.35),f.at(u,y,.35));b.bar(L,f.at(u,y,.1),f.at(v,w,.1),.95,.42)}
  for(let i=0;i<14;i++){const a=i*PI/7,e=a+PI/7,o=(r:number,t:number,d:number)=>f.at(r*cos(t),27.4+r*sin(t),d);b.quad(L,o(1,a,.6),o(1.45,a,.6),o(1.45,e,.6),o(1,e,.6));b.tri(V,o(0,a,.45),o(1,a,.45),o(1,e,.45))}
  for(const u of [-8.6,-5.2,5.2,8.6]){const p=f.at(u,0,.3),y=abs(u)>6?25.4:28;b.turn(L,p[0],p[2],[[.5,y],[.5,y+.5],[.2,y+.8],[.42,y+1.4],[.1,y+2.6],[.02,y+3.1]],low?4:8)}f.box(B,-.1,.1,30.6,33.6,.1,.3);f.box(B,-.85,.85,32.4,32.6,.1,.3)}
 // Two towers of one plan. The money lasted for the left one; the right one got a tiled cap instead of its second belfry.
 for(const s of [-1,1]){const u=s*13.6,c=f.at(u,0,-4.5),e=f.turned(u,0,.4,0);tone(s<0?1:.93,()=>f.box(S,u-4.6,u+4.6,-3,22,-9.4,.4,'b'));for(let i=0;i<22;i++)for(const q of [-1,1])e.box(L,q>0?4.65-(i%2?.6:1):-4.65,q>0?4.65:-4.65+(i%2?.6:1),i+.03,i+.97,-.02,.09,'k')
  for(const v of [5,11.4,17.2]){if(v>17&&s>0)continue;e.box(L,-.95,.95,v-.3,v+2.7,0,.2,'k');e.box(V,-.5,.5,v,v+2.3,.1,.22,'k');e.box(L,-1.2,1.2,v+2.7,v+3,0,.42,'k')}
  if(s>0){e.box(L,-1.6,1.6,16.4,19.6,0,.14,'k');const h=(r:number,t:number,d:number)=>e.at(r*sin(t),18+r*cos(t),d);for(let i=0;i<16;i++)b.tri(paint('render',0xf2ead6),h(0,0,.17),h(1.35,i*PI/8+PI/8,.17),h(1.35,i*PI/8,.17),f.way(1,0));b.bar(D,h(0,0,.24),h(1,2.2,.24),.1,.05);b.bar(D,h(0,0,.24),h(.72,5.1,.24),.14,.05)}
  f.box(L,u-5.05,u+5.05,21.7,22.6,-9.9,.9);f.box(L,u-4.8,u+4.8,21.2,21.7,-9.6,.62);let v=22.6;const levels=s<0?[[3.9,9],[3,7.2]]:[[3.9,8.6]];levels.forEach(([w,h],j)=>{
   for(let a=0;a<4;a++){const y=PI-.1+a*PI/2,g=new Face(b,c[0]+w*sin(y),0,c[2]+w*cos(y),y);tone(.92+.14*spread(a+j*5+s),()=>arches(g,S,{u0:-w,u1:w,n:2,v0:v,v1:v+h,w:w*.58,spring:v+h*.62,deep:.8,trim:L,low}));for(const e of [-.96,0,.96]){const p=g.at(e*w,0,.12);b.turn(L,p[0],p[2],[[.42,v],[.42,v+.5],[.22,v+.8],[.36,v+h*.5],[.22,v+h*.55],[.32,v+h*.8],[.46,v+h]],low?4:7)}g.box(L,-w*.9,w*.9,v+.05,v+.9,-.3,-.05,'b');const p=g.at(-w*.46,0,-1);if(a<2){b.turn(B,p[0],p[2],[[.06,v+h*.72],[.34,v+h*.7],[.42,v+h*.56],[.72,v+h*.42],[.66,v+h*.4]],low?6:10)}}
   b.slab(D,c[0],v+.05,c[2],2*w-.4,.1,2*w-.4,'b',[1,0,0]);f.box(L,u-w-.55,u+w+.55,v+h,v+h+.45,-5.05-w,-3.95+w);f.box(L,u-w-.3,u+w+.3,v+h+.45,v+h+.8,-4.8-w,-4.2+w);for(const q of [-1,1])for(const e of [-1,1]){const p=f.at(u+q*(w+.1),0,-4.5+e*(w+.1));b.turn(L,p[0],p[2],[[.34,v+h+.8],[.34,v+h+1.1],[.14,v+h+1.4],[.28,v+h+1.9],[.03,v+h+2.9]],low?4:7)}v+=h+.8})
  const r=s<0?2.6:3.6;b.turn(tiles[0],c[0],c[2],s<0?[[r,v],[2.7,v+.6],[2.5,v+2.2],[1.5,v+3.8],[.5,v+4.4]]:[[r,v],[3.1,v+1],[1.9,v+1.9],[.5,v+2.3]],s<0?n:8);const y=s<0?v+4.2:v+2.1;b.turn(L,c[0],c[2],[[.55,y],[.55,y+1.8],[.12,y+2.8],[.08,y+5.2]],8);b.bar(B,f.at(u-.6,y+4.5,-4.5),f.at(u+.6,y+4.5,-4.5),.1,.1)}
 // Cut paper from tower to tower for the feast of the saint.
 for(const [v0,v1,o] of [[21,20,1.6],[16.4,19.4,2.2]]){const N=low?22:44,P=(t:number)=>f.at(-13.2+23.6*t,v0+(v1-v0)*t-2.6*4*t*(1-t),o);for(let i=0;i<N;i++){const a=P(i/N),d=P((i+.8)/N),h=.95;b.bar(D,a,P((i+1)/N),.04,.04);b.quad(paint('canvas',[0xe23d80,0xf2b01e,0x1f9e8a,0x6d3fa0,0xe9572b,0xf4eee0][i%6]),[a[0],a[1]-h,a[2]],[d[0],d[1]-h,d[2]],d,a)}}
 // Drum and dome over the crossing: stars of blue and yellow tile.
 {const c=f.at(0,0,-29);b.turn(S,c[0],c[2],[[8,20],[8,30],[8.8,30.4],[8.8,31.2]],8);for(let i=0;i<8;i++)hole(new Face(b,c[0]+7.4*sin(PI/8+i*PI/4),0,c[2]+7.4*cos(PI/8+i*PI/4),PI/8+i*PI/4),0,23,1.8,5.4);const N=low?6:11;for(let j=0;j<N;j++){const t0=j/N*1.42,t1=(j+1)/N*1.42;for(let i=0;i<16;i++){const zig=(i%2?j:j+1)%4;b.turn(tiles[zig<2?0:zig===2?1:2],c[0],c[2],[[8.2*cos(t0),31.2+9.6*sin(t0)],[8.2*cos(t1),31.2+9.6*sin(t1)]],2,[0,1,0],undefined,i*PI/8,(i+1)*PI/8)}}for(let i=0;i<8;i++){const a=i*PI/4;b.pipe(L,Array.from({length:7},(_,j)=>{const t=j/6*1.4;return [c[0]+8.35*cos(t)*sin(a),31.2+9.75*sin(t),c[2]+8.35*cos(t)*cos(a)] as P3}),.26,4)}b.turn(L,c[0],c[2],[[1.6,40.4],[1.5,44],[2,44.3],[1.4,45.6],[.15,46.6],[.1,49.6]],8)}
 stand(root,b,'Parish church',2,1.4)
 ridge(root,{name:'Ridge of the south',dry:true,h:128,z:640,k:7,murk:2.4,low,wave:5.3,seed:83,cloth:['#4c5f3c','#5b6c44','#435536','#6f7450','#7d7a58']})
}

// ---------------------------------------------------------------- Shanghai
// Nine floors of red timber on a white stone foot, each under its own swept
// roof with eight flying corners, a gilded mast of rings above.
export function pagoda(root:T.Object3D,low:boolean){
 const b=new Body(),x=18,z=176,G=paint('stone',0x4a5153),R=paint('timber',0x93301f),W=paint('render',0xf1ead9),D=paint('render',0x3b2a22),A=paint('zinc',0xd3a243),L=paint('stone',0xd9d3c4)
 b.turn(L,x,z,[[17,-2],[17,2.6],[17.4,2.8],[17.4,3.2],[11,3.2]],8);let y=3.2;const corner=(a:number)=>{const t=((a/(PI/4))%1+1)%1;return abs(t-.5)*2}
 for(let i=0;i<9;i++){const r=9.4-.66*i,h=6-.27*i,s=r+3.3-.12*i,m=low?16:32
  b.turn(W,x,z,[[r,y],[r,y+h]],8);for(let a=0;a<8;a++){const c=a*PI/4,p=[x+r*1.01*sin(c),z+r*1.01*cos(c)];b.pipe(R,[[p[0],y,p[1]],[p[0],y+h,p[1]]],.34,low?5:8);const f=new Face(b,x+r*cos(PI/8)*sin(c+PI/8),y,z+r*cos(PI/8)*cos(c+PI/8),c+PI/8),w=r*.3;f.box(D,-w,w,.4,h*.72,.1,.16,'k');for(const e of [-1,-.33,.33,1])f.box(R,e*w-.09,e*w+.09,.4,h*.72,.16,.3,'k');f.box(R,-r*.39,r*.39,h*.74,h*.82,.05,.35,'k');f.balustrade(R,-r*.46,r*.46,0,1.5,1,true,.5,3)}
  // The eave: low between the corners, swept up at each of them.
  const P=(u:number,v:number):P3=>{const a=2*PI*u,k=corner(a),q=1/Math.cos((((a%(PI/4))+PI/4)%(PI/4))-PI/8)*cos(PI/8),e=(r*.96+(s-r*.96)*v)*q;return [x+e*sin(a),y+h+1.7*Math.max(0,1-v)**1.6-.25+1.5*k**4*v**1.5,z+e*cos(a)]};membrane(b,G,(u,v)=>P(u,1-v),m,low?2:4,false,'v');membrane(b,R,(u,v)=>{const p=P(1-u,1-v);return [p[0],p[1]-.24,p[2]]},m,2,false,'v')
  for(let j=0;j<m;j++)b.bar(A,P(j/m,1),P((j+1)/m,1),.16,.22,false);if(!low)for(let a=0;a<8;a++)b.pipe(G,[0,.35,.7,1,1.12].map(v=>{const p=P(a/8+1e-5,v);return [p[0],p[1]+.12+(v>1?.35:0),p[2]] as P3}),.22,4)
  y+=h+.9}
 b.turn(A,x,z,[[1.6,y],[1.4,y+1],[.5,y+1.6],[.3,y+11],[.02,y+13]],8);for(let i=0;i<6;i++){const q=1.5-.17*i,v=y+2.4+i*1.25;b.turn(A,x,z,[[q*.7,v-.16],[q,v],[q*.7,v+.16]],low?8:14)}
 // A long hall at its foot.
 {const f=new Face(b,-34,0,z+4,PI);f.box(W,-24,24,-2,7,-14,0,'b');f.box(L,-26,26,-2,1,-16,3,'b');for(let i=0;i<=8;i++){const p=f.at(-23+i*5.75,0,1.6);b.pipe(R,[[p[0],1,p[2]],[p[0],7.4,p[2]]],.36,low?6:9)}const n=low?16:30,H=(u:number,v:number):P3=>f.at(-27+54*u,7.2+5.4*(v**1.6)+2.2*Math.pow(max(0,abs(2*u-1)-.6)/.4,2.2)*(1-v),3.6-10.6*v);membrane(b,G,H,n,low?3:6,false,'v');membrane(b,R,(u,v)=>{const p=H(1-u,v);return [p[0],p[1]-.25,p[2]]},n,3,false,'v');b.bar(G,f.at(-26,13,-7),f.at(26,13,-7),.6,.9)}
 stand(root,b,'Pagoda',2.6,1.4)
}

// ---------------------------------------------------------------- AlUla
// The rock that the wind made into a beast: a huge body, a head and a trunk
// that reaches the ground, the sky between them. Mesas behind it.
export function elephant(root:T.Object3D,low:boolean){
 const [cx,cz]=[-8,205],body=(u:number,v:number):P3=>{const a=2*PI*u,c=Math.cos(a),s=sin(a),y=40*(v<.72?v/.72*.78:.78+.22*sin((v-.72)/.28*PI/2)),n=ripple(2*c+3,2*s+y*.04),e=ripple(5*c,5*s+y*.2),bed=ripple(1.7,y*.35),r=(17+7*(n-.5)+3*(e-.5)-1.6*bed+2.2*sin(v*2.6))*(v<.72?1:sqrt(Math.max(.0004,1-((v-.72)/.28)**2.3)))+3*Math.exp(-y*.4);return [cx+15+r*1.25*s,y-2,cz+r*.72*c]}
 // Forehead, then the trunk down to the sand.
 const line:[number,number,number][]=[[cx+4,30,9],[cx-8,33,9.4],[cx-18,31,8.8],[cx-25,24.5,7],[cx-28.4,16,5.4],[cx-29.6,8,4.9],[cx-30.6,-2,6.6]],trunk=(u:number,v:number):P3=>{const t=v*(line.length-1),i=Math.min(line.length-2,floor(t)),f=t-i,q=(j:number)=>line[Math.max(0,Math.min(line.length-1,j))],m=(k:number)=>{const [a,b,c,d]=[q(i-1)[k],q(i)[k],q(i+1)[k],q(i+2)[k]];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))},m2=(k:number)=>{const g=.02;return q(i+1)[k]-q(i)[k]+g*0},dx=m2(0),dy=m2(1),l=Math.hypot(dx,dy),a=2*PI*u,n=ripple(v*7,2*Math.cos(a)+4),r=m(2)*(.86+.34*n)*(1-.08*ripple(v*22,1));return [m(0)+(-dy/l)*r*Math.cos(a),m(1)+(dx/l)*r*Math.cos(a),cz+r*.8*sin(a)]}
 // It stands on a table of the same rock, so that the light comes through under the trunk.
 const plinth=(u:number,v:number):P3=>{const a=2*PI*u,c=Math.cos(a),s=sin(a),n=ripple(3*c+3,3*s),y=-11+11.4*Math.min(1,v/.7)+.9*(ripple(v*9,n*4)-.5),r=v<.7?1-.12*v+.05*ripple(1,v*14):.92*(1-(v-.7)/.3);return [cx-4+44*(.85+.3*n)*r*s,y,cz+25*(.85+.3*n)*r*c]}
 const e=skins(root,sandstone(1.5,1.3,{bed:1.8}),[{P:body,nu:low?36:80,nv:low?16:44,loop:true},{P:(u,v)=>trunk(1-u,v),nu:low?14:30,nv:low?20:52,loop:true},{P:plinth,nu:low?32:80,nv:low?6:14,loop:true}],'Elephant of rock'),q=1.45;e.scale.setScalar(q);e.position.set(cx*(1-q),13,cz*(1-q));e.castShadow=false;e.userData.noShadow=true
 const h=(x:number,z:number)=>{const a=ripple(x*.007+9,z*.007+4),b2=ripple(x*.022,z*.022);return (84*ease(.4,.52,a+.1*(b2-.5))+44*ease(.62,.68,a)+12*b2)*ease(560,680,z)*ease(1080,960,z)*ease(-900,-760,x)*ease(900,760,x)-3}
 seen(massif(root,sandstone(1.6,4.4,{bed:9,light:0xc98a62,deep:0x8a4c36}),{x0:-900,x1:900,z0:540,z1:1080,nx:low?80:200,nz:low?18:46,h,name:'Mesas behind'}))
}
