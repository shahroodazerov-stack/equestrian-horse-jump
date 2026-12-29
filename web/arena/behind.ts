// What a rider sees on turning round: the side behind the gate. Over the tents
// of the show stands one large thing that belongs to the place, and behind it a
// far line of hills or towers. A model is one draw call, a line of hills another.
import * as T from 'three'
import type {Building} from '../estate'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {Face,courses,hip,membrane} from './joinery'
import {aired,ease,massif,range,ripple,sandstone,skins} from './sward'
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
