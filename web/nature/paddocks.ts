// The horse farm that the way through Kentucky leads across: miles of four-board plank fence, black for the most part,
// on both sides of the ride and over the swells behind it; walls of grey limestone laid without mortar; piers with
// open gates. Beside a fence to jump the boards swing back to where the public stands. All of it is planned from the
// metres of the course, drawn as rows (cells.ts) and bent a little board by board in the shader.
import * as T from 'three'
import {rand} from '../mesh'
import {riverOf} from '../../content/country'
import {noise,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {nearRows} from '../cells'
import {Kit,L,houseMaterial,type C} from '../wild-houses'
import {wayOf} from './progress'
import {blades,fern,stone,tone} from './place-kit'
import {roomsOf} from './rooms'

type Kind='black'|'white'|'wall'
// Metres along the course, side (1 is his right hand), how far from the middle of the ride, what stands there. A second
// row of boards stands `twin` metres behind the first, as between two paddocks whose horses may not touch noses.
type Run={from:number,to:number,side:1|-1,off:number,kind:Kind,twin?:number}
export const runs:readonly Run[]=[
 {from:22,to:47,side:-1,off:6.6,kind:'black',twin:4.6},{from:22,to:47,side:1,off:7.4,kind:'black'},
 {from:114,to:170,side:-1,off:6.6,kind:'black'},{from:112,to:171,side:1,off:6.2,kind:'wall'},
 {from:318,to:330,side:1,off:9,kind:'black'},
 {from:410,to:434,side:-1,off:7.6,kind:'black'},
 {from:676,to:784,side:-1,off:7.0,kind:'black',twin:4.4},{from:640,to:792,side:1,off:6.6,kind:'black'},
 {from:886,to:969,side:-1,off:6.2,kind:'wall'},{from:884,to:970,side:1,off:6.8,kind:'black',twin:4.6},
 {from:1036,to:1104,side:-1,off:6.4,kind:'black'},{from:1038,to:1104,side:1,off:7.0,kind:'black',twin:4.4},
 {from:1384,to:1525,side:-1,off:6.4,kind:'black',twin:4.6},{from:1392,to:1524,side:1,off:6.3,kind:'wall'},
 {from:1592,to:1665,side:-1,off:6.6,kind:'black'},{from:1594,to:1664,side:1,off:7.2,kind:'black'},
 {from:1768,to:1890,side:-1,off:6.5,kind:'black'},{from:1822,to:1889,side:1,off:7.0,kind:'black'},
 {from:1956,to:2101,side:-1,off:6.6,kind:'white',twin:4.6},{from:1958,to:2100,side:1,off:6.4,kind:'white'},
 {from:2170,to:2360,side:-1,off:6.3,kind:'wall'},{from:2168,to:2358,side:1,off:6.8,kind:'black'},
 {from:2648,to:2727,side:-1,off:6.6,kind:'black',twin:4.4},{from:2648,to:2726,side:1,off:6.4,kind:'black'},
 {from:2892,to:3024,side:-1,off:6.6,kind:'white'},{from:2894,to:3024,side:1,off:6.8,kind:'white',twin:4.6}
]
// Where the boards stand behind the public, and how many metres they need to swing from one line to the other.
const back=24,swing=26
// Fences that leave the way and go out over the swells: metre, side, how far they go, how much they bend, and how far
// they run on beside the way after they have turned.
export const across:readonly (readonly [number,1|-1,number,number,number])[]=[
 [34,-1,92,.002,70],[150,1,86,-.002,-60],[260,-1,70,.003,80],[330,1,74,.001,-60],[402,-1,80,0,-70],[620,-1,88,.002,90],[700,-1,78,-.002,70],[792,1,60,.0,-55],[930,-1,96,.002,-70],[948,1,70,0,60],
 [1075,-1,92,.001,80],[1090,1,84,.002,-70],[1410,-1,70,0,80],[1470,1,74,.002,60],[1520,-1,76,0,-50],[1640,-1,90,.002,60],[1655,1,72,-.002,-60],[1800,-1,82,0,90],[1880,-1,84,.002,70],[1990,1,96,-.002,80],
 [2050,-1,90,.002,60],[2090,1,88,0,-70],[2215,-1,80,0,90],[2290,1,92,.002,-80],[2340,-1,84,0,-60],[2690,-1,86,.002,60],[2712,1,78,0,-60],[2930,-1,92,.001,80],[3010,1,74,0,-60]
]
// Piers of limestone with a plank gate laid back on each side: metres along the course.
export const gates:readonly number[]=[122,890,1398,1964,2176,2900]
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
// How far from the ride the first row stands at metre m on one side.
export function lineAt(side:number,m:number){
 let off=back;for(const r of runs)if(r.side===side)off=Math.min(off,back-(back-r.off)*ease((m-r.from+swing)/swing)*ease((r.to+swing-m)/swing))
 return off
}
const kindAt=(side:number,m:number):Kind=>{let kind:Kind='black',best=1e9;for(const r of runs)if(r.side===side){const e=m<r.from?r.from-m:m>r.to?m-r.to:0;if(e<best){best=e;kind=e>4&&r.kind==='wall'?'black':r.kind}}return kind}
const board=2.44,yard=1.2
export type Panel={x:number,y:number,v:number,dx:number,dy:number,dv:number,kind:Kind}
const plans=new WeakMap<Relief,Panel[]>()
// Every panel: where it begins, and the way to its other end.
export function planFarm(r:Relief,keep:readonly {x:number,v:number,r:number}[]):Panel[]{
 const old=plans.get(r);if(old)return old
 const way=wayOf(r),{f,r:river}=riverOf(r.c)!,whole=way.metres[way.metres.length-1],p:[number,number,number]=[0,0,0],out:Panel[]=[],rooms=roomsOf(r.c).filter(o=>o.kind!=='open')
 const dry=(x:number,v:number)=>{const [s,t]=f.local(x,v);return Math.abs(t-river.centre(s))>river.wide(s)+4.5}
 const open=(x:number,v:number,least:number)=>r.near(x,v)>=least&&dry(x,v)&&!keep.some(k=>(k.x-x)**2+(k.v-v)**2<k.r*k.r)
 let last:{x:number,v:number}|undefined,kind:Kind='black'
 const lay=(x:number,v:number,ok:boolean,k:Kind)=>{
  if(!ok||k!==kind&&last&&(k==='wall'||kind==='wall')){last=ok?{x,v}:undefined;kind=k;return}
  kind=k;if(!last){last={x,v};return}
  const long=k==='wall'?yard:board,d=Math.hypot(x-last.x,v-last.v);if(d<long)return
  if(d<long*1.35){const a=r.height(last.x,last.v),b=r.height(x,v);if(Math.abs(b-a)<long*.55)out.push({x:last.x,y:a,v:last.v,dx:x-last.x,dy:b-a,dv:v-last.v,kind:k})}
  last={x,v}
 }
 for(const side of [-1,1] as const){
  last=undefined
  for(let m=10;m<whole-12;m+=.25){const off=lineAt(side,m);way.point(m,off*side,p);lay(p[0],p[1],open(p[0],p[1],Math.min(off-1.2,13))&&!rooms.some(o=>m>o.from-14&&m<o.to+8),kindAt(side,m))}
  for(const o of runs)if(o.side===side&&o.twin){last=undefined;for(let m=o.from-6;m<o.to+6;m+=.25){way.point(m,(o.off+o.twin)*side,p);lay(p[0],p[1],open(p[0],p[1],o.off+1.5),o.kind)}}
 }
 for(const [m,side,long,bend,turn] of across){
  // It starts behind the first row, and behind the second where there are two.
  const twin=runs.find(o=>o.side===side&&m>=o.from-6&&m<=o.to+6)?.twin??0;last=undefined
  way.point(m,(lineAt(side,m)+twin)*side,p);let x=p[0],v=p[1],a=p[2]-side*Math.PI/2,stop=false,white=kindAt(side,m)==='white'
  for(let s=0;s<long+Math.abs(turn);s+=.25){
   if(s>long)a=p[2]-side*Math.PI/2+side*Math.sign(turn)*Math.PI/2*ease((s-long)/7);else a+=bend*.25
   const ok=!stop&&open(x,v,11);if(!ok&&s>3)stop=stop||r.near(x,v)<11;lay(x,v,ok||s<=3&&r.near(x,v)>=5,white?'white':'black');x+=.25*Math.cos(a);v+=.25*Math.sin(a)
  }
 }
 plans.set(r,out);return out
}
// What trees have to leave free: the rows that stand away from the ride or in a room of single trees.
export const farmKeep=(r:Relief,plan:readonly Panel[])=>plan.filter((_,i)=>i%(2)===0).filter(p=>r.near(p.x,p.v)>10).map(p=>({x:p.x,v:p.v,r:1.7,field:true}))

const quad=(g:{p:number[],n:number[],part:number[]},a:number[],b:number[],c:number[],d:number[],n:number[],part:number,over:number)=>{for(const q of [a,b,c,a,c,d]){g.p.push(...q);g.n.push(...n);g.part.push(part,over)}}
// One panel, a metre long, from post to post: the boards are nailed to the side of the ride, z above nought.
function panel(fine:boolean){
 const g={p:[] as number[],n:[] as number[],part:[] as number[]},T_=.026,w=.150,face=fine?.062:.05
 ;[.30,.62,.94,1.26].forEach((y,i)=>{const a=y-w/2,b=y+w/2,z0=face,z1=face+T_
  quad(g,[0,a,z1],[1,a,z1],[1,b,z1],[0,b,z1],[0,0,1],i,0);quad(g,[1,a,z0],[0,a,z0],[0,b,z0],[1,b,z0],[0,0,-1],i,0)
  if(fine){quad(g,[0,b,z1],[1,b,z1],[1,b,z0],[0,b,z0],[0,1,0],i,1);quad(g,[0,a,z0],[1,a,z0],[1,a,z1],[0,a,z1],[0,-1,0],i,0)}})
 // The post is sawn off at a slant so that the rain runs down. A panel is stretched, a post is not much.
 const h=1.43,s=.057,e=s/board,top=h-.045
 quad(g,[-e,-.5,s],[e,-.5,s],[e,top,s],[-e,top,s],[0,0,1],5,0);quad(g,[e,-.5,-s],[-e,-.5,-s],[-e,h,-s],[e,h,-s],[0,0,-1],5,0)
 if(fine){quad(g,[e,-.5,s],[e,-.5,-s],[e,h,-s],[e,top,s],[1,0,0],5,0);quad(g,[-e,-.5,-s],[-e,-.5,s],[-e,top,s],[-e,h,-s],[-1,0,0],5,0);quad(g,[-e,top,s],[e,top,s],[e,h,-s],[-e,h,-s],[0,.92,.39],5,1)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(g.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));o.setAttribute('part',new T.Float32BufferAttribute(g.part,2));return o
}
function planks(){
 const m=new T.MeshStandardMaterial({roughness:.86});m.onBeforeCompile=s=>{
  // No board hangs quite level, none is quite straight, and one in thirty has come loose at one end.
  s.vertexShader='attribute vec2 part;varying vec3 plank_;varying vec2 part_;\nfloat luck(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   part_=part;{vec2 at=floor(instanceMatrix[3].xz*8.);float own=luck(at+part.x*3.7),end=mix(luck(at+part.x*9.1),luck(at+part.x*5.3+2.),position.x)-.5;
   if(part.x<4.5){transformed.y+=.030*end+step(.965,own)*(-.13*position.x);transformed.z+=.012*(own-.5)+.02*(luck(at*1.7)-.5);}else transformed.z+=(.10*(luck(at+7.)-.5))*position.y;}
   vec4 stand_=instanceMatrix*vec4(transformed,1.);plank_=vec3(position.x*length(instanceMatrix[0].xyz)+luck(instanceMatrix[3].xz)*90.,position.y,stand_.x+stand_.z);`)
  s.fragmentShader='varying vec3 plank_;varying vec2 part_;\n'+noiseShader+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {bool post=part_.x>4.5;vec2 q=post?vec2(plank_.y*2.,plank_.x*30.):vec2(plank_.x*2.2,plank_.y*30.);float d=length(vViewPosition),near_=smoothstep(34.,8.,d),grain=noise(q*vec2(1.,3.))*.55+noise(q*vec2(3.1,9.))*.45,worn=noise(vec2(plank_.x*.55,plank_.y*4.+part_.x*7.))*.6+noise(q*vec2(1.7,1.1))*.4;
   float white=step(.2,diffuseColor.r);vec3 bare=vec3(.235,.215,.185)*(.6+.7*grain);
   // Black paint goes grey on the upper edges and flakes at the nails, white paint shows the weather below them.
   float gone=smoothstep(.70,.86,worn+.16*part_.y+.10*(grain-.5))*mix(.30,.30,white);
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.+near_*(grain-.5)*mix(.9,.22,white)),bare,gone);
   float moss=smoothstep(.45,-.02,plank_.y+.25*(worn-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.085,.030),moss*.55);
   if(!post){float n=min(fract(plank_.x/${board.toFixed(2)}),1.);diffuseColor.rgb*=1.-.0*n;}}`)
  // Creosote drinks the light: no sheen of the sky on black boards.
  s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.35;')
 }
 m.customProgramCacheKey=()=>'four-board';return m
}
// A yard of wall: beds of grey limestone, no two stones alike, and a row on edge along the top that leans one way.
function rockFence(fine:boolean,seed:number){
 const k=new Kit(),q=rand(seed),grey=(v:number):C=>[.300*v,.292*v,.268*v],top=.94
 const block=(x0:number,x1:number,y0:number,y1:number,v:number)=>{const a=.29-.10*y0/top,b=.29-.10*y1/top;for(const e of [-1,1]){const j=fine?.030*(q()-.4):0,A=e*(a+j),B=e*(b+j),c=e>0?[[x0,y0,A],[x1,y0,A],[x1,y1,B],[x0,y1,B]]:[[x1,y0,A],[x0,y0,A],[x0,y1,B],[x1,y1,B]];k.face(c[0] as never,c[1] as never,c[2] as never,c[3] as never,L.stucco,grey(v*(.80+.45*q())),1,[q()*9,q()*9])
  // The upper bed of a stone that stands out catches the light.
  if(fine&&j>.004)k.face(...(e>0?[[x0,y1,B],[x1,y1,B],[x1,y1,B-.05],[x0,y1,B-.05]]:[[x1,y1,B],[x0,y1,B],[x0,y1,B+.05],[x1,y1,B+.05]]) as [never,never,never,never],L.stucco,grey(v*1.15))}}
 if(fine){
  // What lies between the stones is dark: a plain core a little behind their faces.
  for(const e of [-1,1]){const c=[[0,-.35,.255],[1,-.35,.255],[1,top,.155],[0,top,.155]].map(([x,y,z])=>e>0?[x,y,z]:[1-x,y,-z]);k.face(c[0] as never,c[1] as never,c[2] as never,c[3] as never,L.stucco,grey(.16))}
  let y=-.06;while(y<top-.03){const h=Math.min(top-y,.075+.085*q());let x=0;while(x<1){let w=(.14+.26*q());if(x+w>.90)w=1-x;block(x+.006,x+w-.006,y+.007,y+h-.004,1);x+=w}y+=h}
 }else{let x=0;for(const w of [.31,.40,.29]){block(x,x+w,-.35,.30,.52+.30*q());block(x,x+w,.30,.62,.62+.36*q());block(x,x+w,.62,top,.50+.40*q());x+=w}}
 const n=fine?11:5;for(let i=0;i<n;i++){const h=(fine?.20:.13)+(fine?.10:.17)*q(),w=.92/n;k.box((i+.5)/n,top+h/2-.02,.02*(q()-.5),w*(fine?.86:.92),h,.36+.09*q(),L.stucco,grey((fine?.72:.50)+.55*q()),fine?.10*(q()-.5):0)}
 return k.geometry()
}
// Where the ground breaks open: beds of grey limestone lie one behind the other like steps, worn round by the rain,
// with fern and moss in the seams and water that comes out under the lowest of them.
function ledges(low:boolean){
 const k=new Kit(),q=rand(6113),grey:C=[.185,.180,.160],moss:C=[.075,.105,.022];k.far=low
 for(let row=0;row<4;row++){const n=[7,8,6,4][row],y=[.05,.50,.98,1.42][row];for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*(5.4-.75*row)+.5*(q()-.5),zz=1.7-1.25*row-.9*u*u+.45*(q()-.5),w=11/n*(.88+.4*q())*(1-.1*row),t=.50+.22*q();if(row&&q()<.13)continue
  stone(k,x,y-.22,zz,w,t+.18,1.7+.7*q(),tone(grey,.74+.42*q()),i*2.7+row*5.1,.22*(q()-.5)-.25*u,0,low?6:11)
  if(!low&&q()<.24)k.tuft(x+.5*(q()-.5),y+t-.10,zz-.2,.20,moss,i*1.7+row,.35)
  if(!low&&q()<.55)fern(k,x+w*.5,y+.06,zz+.75,.36+.26*q(),[.070,.135,.034],q,8)}}
 for(let i=0;i<(low?3:12);i++){const x=(q()-.5)*11,zz=2.9+2.2*q();stone(k,x,-.13,zz,.5+.8*q(),.24+.2*q(),.45+.5*q(),tone(grey,.7+.4*q()),i*3.1,q()*6,0,low?5:8);blades(k,x+.3,-.04,zz+.25,.5,[.09,.16,.045],q,9)}
 for(let i=0;i<(low?0:26);i++){const x=(q()-.5)*11.5,zz=2.4-1.3*Math.abs(x)/6+1.2*q();blades(k,x,-.05,zz,.45+.35*q(),[.075,.145,.045],q,8)}
 return k.geometry()
}
// Metres along the course, side: places where nobody stands and the way is free of jumps.
const breaks:readonly (readonly [number,1|-1])[]=[[256,-1],[336,1],[556,-1],[625,1],[982,-1],[1112,1],[1296,-1],[1300,1],[1536,1],[1684,-1],[1762,1],[1900,1],[2112,-1],[2374,-1],[2590,1],[2738,-1],[2804,1],[3036,1],[3104,-1]]
export function broken(r:Relief,keep:readonly {x:number,v:number,r:number}[]){
 const way=wayOf(r),p:[number,number,number]=[0,0,0],q=rand(977),{f,r:river}=riverOf(r.c)!,out:T.Matrix4[]=[]
 for(const [m,side] of breaks)for(let i=0;i<5;i++){
  const line=lineAt(side,m),off=(line>17.5?11.5:line+5.5)+i*2.2,size=.70+.4*q();way.point(m+(q()-.5)*7,off*side,p);const [x,v,a]=p,[s,t]=f.local(x,v);if(line>17.5&&off>line-5)break
  if(r.near(x,v)<7.6||Math.abs(t-river.centre(s))<river.wide(s)+8||keep.some(k=>Math.hypot(k.x-x,k.v-v)<k.r+3))continue
  // The beds dip with the ground. Their steps look to the ride and a little towards him who comes.
  const e=3,nx=-(r.height(x+e,v)-r.height(x-e,v))/(2*e),nz=(r.height(x,v+e)-r.height(x,v-e))/(2*e),up=new T.Vector3(nx,1,nz).normalize(),b=a+side*(Math.PI/2+.45),z=new T.Vector3(Math.cos(b),0,-Math.sin(b)).projectOnPlane(up).normalize(),X=up.clone().cross(z)
  out.push(new T.Matrix4().makeBasis(X.multiplyScalar(size),up.clone().multiplyScalar(size*.52),z.multiplyScalar(size)).setPosition(x,r.height(x,v)-.20,-v));keep=[...keep,{x,v,r:7}];break
 }
 return out
}
// The pairs of piers, all in one mesh, each where its own ground is.
function piers(r:Relief,low:boolean){
 const k=new Kit(),way=wayOf(r),p:[number,number,number]=[0,0,0],lime:C=[.42,.40,.355],q=rand(771)
 for(const m of gates)for(const side of [-1,1] as const){
  const off=lineAt(side,m)-.05;way.point(m,off*side,p);const [x,v,a]=p,y=r.height(x,v),turn=a,z=-v
  if(r.near(x,v)<5)continue
  k.box(x,y+.15,z,1.10,.9,1.10,L.stucco,lime,turn);const rows=low?1:7,h=1.62;for(let i=0;i<rows;i++)k.box(x+.02*(q()-.5),y+.58+h*(i+.5)/rows,z+.02*(q()-.5),.88+.04*q(),h/rows*.97,.88+.04*q(),low?L.rubble:L.stucco,lime.map(c=>c*(.78+.34*q())) as unknown as C,turn);k.box(x,y+2.27,z,1.14,.15,1.14,L.stucco,lime,turn);k.box(x,y+2.42,z,.86,.16,.86,L.stucco,lime,turn)
  // The gate lies back along the boards on the side of the ride.
  const c=Math.cos(a),s=Math.sin(a),n=side,at=(u:number,h:number):[number,number,number]=>{const X=x+c*u-n*s*.42,V=v+s*u+n*c*.42;return [X,r.height(X,V)+h,-V]},paint:C=[.62,.61,.57]
  for(const h of [.24,.52,.80,1.08,1.34])k.beam(at(.55,h),at(4.0,h),.035,L.boards,paint,.12);for(const u of [.60,2.25,3.95])k.beam(at(u,.16),at(u,1.44),.05,L.boards,paint,.12);k.beam(at(.7,.3),at(2.2,1.28),.04,L.boards,paint,.10);k.beam(at(3.85,.3),at(2.3,1.28),.04,L.boards,paint,.10)
 }
 const o=new T.Mesh(k.geometry(),houseMaterial(0));o.name='Farm gates';o.castShadow=o.receiveShadow=true;return o
}
export function farm(root:T.Object3D,r:Relief,plan:readonly Panel[],beds:T.Matrix4[],low:boolean){
 const planksAt:T.Matrix4[]=[],tones:T.Color[]=[],walls:T.Matrix4[][]=[[],[]],up=new T.Vector3(0,1,0),black=new T.Color(.013,.013,.0145),white=new T.Color(.66,.65,.615),way=wayOf(r)
 plan.forEach((o,i)=>{
  const l=Math.hypot(o.dx,o.dv),x=new T.Vector3(o.dx,o.dy,-o.dv),side=new T.Vector3(-o.dv/l,0,-o.dx/l)
  // The boards are on the side of the ride. Uphill and down the panel shears, its posts stay upright.
  const m=way.nearest(o.x,o.v),p:[number,number,number]=[0,0,0];way.point(m,0,p);const to=(p[0]-o.x)*side.x+(p[1]-o.v)*-side.z;const M=new T.Matrix4()
  if(to<0&&o.kind!=='wall'){x.negate();side.negate();M.makeBasis(x,up,side).setPosition(o.x+o.dx,o.y+o.dy,-(o.v+o.dv))}else M.makeBasis(x,up,side).setPosition(o.x,o.y,-o.v)
  if(o.kind==='wall')walls[i%2].push(M);else{planksAt.push(M);const v=.8+.4*noise(o.x*.13,o.v*.13);tones.push((o.kind==='white'?white:black).clone().multiplyScalar(o.kind==='white'?.92+.10*v:v))}
 })
 nearRows(root,planks(),planksAt,'Plank fence',low?[{g:panel(false),to:190}]:[{g:panel(true),to:42},{g:panel(false),from:42,to:430}],low?undefined:{g:panel(false),to:125,near:46},tones)
 const lime=houseMaterial(0);walls.forEach((at,i)=>nearRows(root,lime,at,'Limestone wall',low?[{g:rockFence(false,5),to:170}]:[{g:rockFence(true,41+i),to:38},{g:rockFence(false,5+i),from:38,to:320}],low?undefined:{g:new T.BoxGeometry(1,1.45,.44).translate(.5,.42,0),to:110,near:44}))
 nearRows(root,lime,beds,'Limestone in the grass',low?[{g:ledges(true),to:120}]:[{g:ledges(false),to:52},{g:ledges(true),from:52,to:260}],low?undefined:{g:ledges(true),to:60,near:36})
 root.add(piers(r,low))
}
