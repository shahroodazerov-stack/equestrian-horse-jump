// The permanent stands of the first arenas, each after the real one: Aachen,
// Calgary, Dublin, Rome and Doha. Local x runs along the rail and negative z
// away from it. The lower rows belong to venue.ts. Everything behind and
// above them, with the people up there, is built here.
import {lamp} from './bulbs'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,bake,box,group,rand,rod} from './mesh'
import type {Patron} from './terrace'
import {glazing,pane} from './glazing'

const {sin,cos,PI,floor,round,hypot,atan2,max,min,abs}=Math
export type Making={sc:T.Object3D,at:T.Object3D,w:number,side:number,low:boolean,night:boolean,trim:number,gold:number,seat:number,site:number,guests?:Patron[],chairs?:number[][]}
const pale=0xecebe5,steel=0x9ba2a5,concrete=0xb7b2a6,ink=0x222a30
export const crest=6.96,rise=.386,run=.84
// Where the flags of the back row stand on each of these.
export const poles:Record<string,{y:number,z:number}>={markopoulo:{y:17,z:-13},soers:{y:16.3,z:-24.6},spruce:{y:18.2,z:-22},anglesea:{y:22.6,z:-27},iron:{y:14.6,z:-15.62},gradoni:{y:4.1,z:-13.4},shaqab:{y:11.6,z:-17}}

type Kit={root:T.Group,frame:T.Group,half:number,r:()=>number,person:(x:number,y:number,z:number,sit:boolean,turn?:number)=>void,chair:(x:number,y:number,z:number,turn?:number,paint?:number)=>void}
function kit(m:Making):Kit{
 const root=group(m.sc,m.at.position.x,m.at.position.y,m.at.position.z);root.rotation.copy(m.at.rotation);root.name='Grandstand frame'
 const a=m.at.rotation.y,s=sin(a),c=cos(a),r=rand(4409+m.site*131+m.side*17),place=(x:number,z:number)=>[m.at.position.x+c*x+s*z,m.at.position.z-s*x+c*z]
 return {root,frame:group(root),half:floor(m.w/5.25)*5.25,r,
  person(x,y,z,sit,turn=0){const [u,v]=place(x,z);m.guests?.push({x:u,y:m.at.position.y+y,z:v,yaw:a+turn+(r()-.5)*(sit?.3:.9),size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:.98-.26*r(),row:0,seated:sit})},
  chair(x,y,z,turn=0,paint=m.seat){const [u,v]=place(x,z);m.chairs?.push([u,y,v,1,1,1,new T.Color(paint).multiplyScalar(.82+.16*r()).getHex(),a+turn])}}
}
// A surface through a row of profile points, swept along x.
function sweep(points:number[][],faces:number[][],paint:number,rough=.6,metal=0){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(faces.flat())
 const flat=g.toNonIndexed();flat.computeVertexNormals()
 const m=new T.Mesh(flat,new T.MeshStandardMaterial({color:paint,roughness:rough,metalness:metal,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true
 return m
}
function sheet(x0:number,x1:number,line:number[][],paint:number,rough=.55){
 const p:number[][]=[],f:number[][]=[];line.forEach(([y,z],i)=>{p.push([x0,y,z],[x1,y,z]);if(i){const a=2*i;f.push([a-2,a-1,a+1],[a-2,a+1,a])}});return sweep(p,f,paint,rough)
}
// A bar that follows two points of a profile, for the full length.
function bar(g:T.Group,paint:number,x:number,w:number,a:number[],b:number[],t:number){
 const o=box(g,paint,x,(a[0]+b[0])/2,(a[1]+b[1])/2,w,t,hypot(b[0]-a[0],b[1]-a[1])+.02);o.rotation.x=atan2(b[0]-a[0],-(b[1]-a[1]));return o
}
// Steel girder: two chords and the lattice between them, following a line.
function truss(g:T.Group,x:number,line:(t:number)=>number[],depth:(t:number)=>number,n:number,paint=pale,t=.055){
 for(let k=0;k<n;k++){
  const a=line(k/n),b=line((k+1)/n),e=V(x,a[0]-depth(k/n),a[1]),f=V(x,b[0]-depth((k+1)/n),b[1])
  rod(g,paint,V(x,a[0],a[1]),V(x,b[0],b[1]),t,t,6);rod(g,paint,e,f,t,t,6);rod(g,paint,k%2?e:V(x,a[0],a[1]),k%2?V(x,b[0],b[1]):f,t*.6,t*.6,5)
  rod(g,paint,f,V(x,b[0],b[1]),t*.55,t*.55,5)
 }
}
// Raked concrete with chairs and people, in blocks of 10.5 m with stairs.
function tier(m:Making,k:Kit,o:{x0:number,x1:number,y:number,z:number,rows:number,up:number,back?:number,full?:number,paint?:number,wall?:number}){
 const back=o.back??.86,blocks=round((o.x1-o.x0)/10.5),b=(o.x1-o.x0)/blocks,full=o.full??.72
 for(let j=0;j<o.rows;j++){
  const y=o.y+j*o.up,z=o.z-j*back
  box(k.frame,o.paint??concrete,(o.x0+o.x1)/2,y-.24,z-.02,o.x1-o.x0,.48,back+.02);box(k.frame,0x928d81,(o.x0+o.x1)/2,y-.03,z+back/2-.02,o.x1-o.x0,.05,.05)
  for(let i=0;i<blocks;i++){
   const x=o.x0+(i+.5)*b,n=floor((b-1.5)/.64);let near=k.r()<full
   if(!m.low||j%2===0)box(k.frame,0xd9d6cc,x-b/2,y+.1,z+.18,1.05,.2,.42)
   for(let s=0;s<n;s++){const u=x+(s-(n-1)/2)*.64;k.chair(u,y,z);if(k.r()<.4)near=k.r()<full;if(near&&(!m.low||s%2===0))k.person(u,y,z+.05,true)}
  }
 }
 for(let i=1;i<blocks;i++){const x=o.x0+i*b;for(let j=0;j<o.rows;j+=3)rod(k.frame,steel,V(x,o.y+j*o.up,o.z-j*back),V(x,o.y+j*o.up+1,o.z-j*back),.025,.025,5);rod(k.frame,steel,V(x,o.y+1,o.z),V(x,o.y+1+(o.rows-1)*o.up,o.z-(o.rows-1)*back),.028,.028,5)}
 // Front parapet with a rail.
 box(k.frame,o.wall??0xd9d6cc,(o.x0+o.x1)/2,o.y+.12,o.z+back/2+.1,o.x1-o.x0,1.1,.14);for(const h of [.86,1.1])rod(k.frame,steel,V(o.x0,o.y+h,o.z+back/2+.1),V(o.x1,o.y+h,o.z+back/2+.1),.024,.024,5)
}
// Glass front of a lounge: mullions, sills and transoms. The rooms behind the
// panes come from glazing.ts.
function front(m:Making,k:Kit,o:{x0:number,x1:number,y:number,h:number,z:number,bay?:number,frame?:number,deep?:number}){
 const w=o.x1-o.x0,x=(o.x0+o.x1)/2,n=round(w/(o.bay??2.6)),b=w/n,frame=o.frame??0x3b444a,deep=o.deep??5
 box(k.frame,0x5c564c,x,o.y+o.h/2,o.z-deep/2-.12,w,o.h,deep-.1)
 for(let i=0;i<n;i++)pane(k.frame,0x5d747c,o.x0+(i+.5)*b,o.y+o.h/2,o.z-.02,b-.06,o.h-.08,.06)
 for(let i=0;i<=n;i++)box(k.frame,frame,o.x0+i*b,o.y+o.h/2,o.z+.05,.075,o.h,.12)
 for(const h of [.05,o.h*.72,o.h-.05])box(k.frame,frame,x,o.y+h,o.z+.05,w,.07,.11)
}
const rail=(g:T.Group,x0:number,x1:number,y:number,z:number,panel?:number)=>{
 const n=round((x1-x0)/2.1);for(let i=0;i<=n;i++)rod(g,steel,V(x0+i*(x1-x0)/n,y,z),V(x0+i*(x1-x0)/n,y+1.08,z),.022,.022,5)
 rod(g,pale,V(x0,y+1.1,z),V(x1,y+1.1,z),.032,.032,6);if(panel!==undefined)box(g,panel,(x0+x1)/2,y+.55,z,x1-x0,.86,.02);else for(const h of [.35,.6,.85])rod(g,steel,V(x0,y+h,z),V(x1,y+h,z),.011,.011,4)
}
// The end wall follows the rake of the lower rows.
function flank(k:Kit,half:number,back:number,top:number,paint:number,rows=14){
 const lip=1.59+rows*rise,depth=-3.4-rows*run
 for(const s of [-1,1]){const x=s*half,p=[[x,.02,-3.3],[x,1.9,-3.3],[x,lip+.9,depth],[x,top,depth-.1],[x,top,back],[x,.02,back]];k.root.add(sweep(p,[[0,1,2],[0,2,5],[2,3,4],[2,4,5]],paint,.85));rod(k.frame,pale,V(x+s*.03,2.05,-3.3),V(x+s*.03,lip+1.05,depth),.035,.035,6)}
}
// Terraces that carry the rows round a corner of the ring.
export function corner(m:Making,k:Kit,rows:number,o:{cx:number,cz:number,r0:number,from:number,to:number,paint:number,y?:number,up?:number,back?:number,full?:number,grass?:boolean,seats?:boolean}){
 const up=o.up??rise,back=o.back??run,seg=m.low?10:20,p:number[][]=[],f:number[][]=[],y0=o.y??1.59
 for(let j=0;j<rows;j++){
  const r0=o.r0+j*back,y=y0+j*up
  for(let i=0;i<=seg;i++){const a=o.from+(o.to-o.from)*i/seg,ca=sin(a),sa=-cos(a);p.push([o.cx+ca*r0,j?y-up:.02,o.cz+sa*r0],[o.cx+ca*r0,y,o.cz+sa*r0],[o.cx+ca*(r0+back),y,o.cz+sa*(r0+back)])
   if(i){const b=p.length-6;f.push([b,b+3,b+4],[b,b+4,b+1],[b+1,b+4,b+5],[b+1,b+5,b+2])}}
  const rad=r0+back*.5,n=floor(abs(o.to-o.from)*rad/.66);let near=true
  for(let i=1;i<n;i++){
   const a=o.from+(o.to-o.from)*i/n;if(i%16===8)continue
   if(o.seats!==false)k.chair(o.cx+sin(a)*rad,y,o.cz-cos(a)*rad,-a)
   if(k.r()<.35)near=k.r()<(o.full??.7);if(near&&(!m.low||i%2))k.person(o.cx+sin(a)*rad,y,o.cz-cos(a)*rad,o.seats!==false,-a)
  }
 }
 k.root.add(sweep(p,f,o.paint,.92))
}

// Plain sheets of one finish become a single mesh that carries the paint.
function gather(root:T.Group){
 const sets=new Map<string,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]>()
 for(const o of root.children)if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial&&!o.material.map&&!o.material.transparent&&!o.material.emissiveMap&&!o.material.emissive.getHex()&&!o.material.vertexColors&&!Object.hasOwn(o.material,'onBeforeCompile')&&!o.geometry.index&&Object.keys(o.geometry.attributes).sort().join()==='normal,position'){const key=[o.material.roughness,o.material.metalness,o.material.side].join();sets.set(key,[...sets.get(key)??[],o])}
 for(const list of sets.values()){
  if(list.length<2)continue
  const g=mergeGeometries(list.map(o=>{o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),n=g.attributes.position.count,c=new Float32Array(3*n);for(let i=0;i<n;i++)o.material.color.toArray(c,3*i);g.setAttribute('color',new T.BufferAttribute(c,3));return g})),mat=list[0].material.clone()
  mat.color.set(0xffffff);mat.vertexColors=true;const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;root.remove(...list);for(const p of list){p.geometry.dispose();p.material.dispose()}root.add(o)
 }
}
function finish(m:Making,k:Kit){
 gather(k.root)
 glazing(m.sc as T.Scene,k.frame,m.night,false,'Lounge windows')
 bake(k.frame,true,130)
 for(const o of k.frame.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true
 return k.root
}

// ---------------------------------------------------------------- Athens
// The permanent stand of Markopoulo: one long white roof, bent in plan so that
// both ends turn towards the ring, on raking fins. Upper decks lie on either
// side of the two broadcast floors, which architecture.ts builds.
export const attica={half:66,back:-29.5,edge:-8.7,bend:2.7,high:18.7,fall:1.7,rear:16.6}
const canopyAt=(x:number,t:number)=>{const q=(x/attica.half)**2,z=attica.edge+attica.bend*q;return {y:attica.high-attica.fall*q+(attica.rear-attica.high-.2*q)*t+.55*sin(PI*t),z:z+(attica.back-1.6-z)*t}}
function markopoulo(m:Making){
 const k=kit(m),{frame,half}=k,{back}=attica,L=61,white=0xf2f1ea,shade=0xd9d8d0,blue=0x2f7fb4,deck=crest+3
 flank(k,half,back,crest+.25,white)
 box(frame,0xb5b1a5,0,crest-.12,(back-15.2)/2,2*L,.3,-back-15.2);rail(frame,-half,-26,crest,-15.72,0x9cc4d6);rail(frame,32,half,crest,-15.72,0x9cc4d6)
 for(const [x0,x1] of [[-half,-26.2],[32.2,half]]){
  tier(m,k,{x0,x1,y:deck,z:-15.75,rows:8,up:.5,wall:white,full:.7})
  box(frame,blue,(x0+x1)/2,deck+.1,-15.13,x1-x0,.34,.05)
  front(m,k,{x0,x1,y:crest+.05,h:2.3,z:-19.4,bay:2.63,frame:0xe4e4de,deep:7})
  for(const x of [x0,x1])k.root.add(sweep([[x,crest,-15.2],[x,deck+.6,-15.2],[x,deck+4.7,-22.6],[x,deck+4.7,back],[x,crest,back]],[[0,1,2],[0,2,4],[2,3,4]],white,.85))
  // A walkway and a low wall behind the last row.
  box(frame,0xb5b1a5,(x0+x1)/2,deck+3.86,-24.4,x1-x0,.24,4.4);rail(frame,x0,x1,deck+3.98,back+.6)
  for(let i=0,q=m.low?6:22;i<q;i++)k.person(x0+1+(x1-x0-2)*k.r(),i%2?crest+.05:deck+4,i%2?-16.3-2.4*k.r():-23-2.6*k.r(),false)
 }
 // Towards the car parks: pale fins before blue glass, the whole length.
 box(frame,0xcbd3d4,0,8.1,back,2*L,16.2,.4)
 for(let i=0,n=round(2*L/3.5);i<=n;i++)box(frame,white,-L+i*2*L/n,8.3,back-.7,.3,16.6,1.2)
 for(let i=0,n=round(2*L/3.5);i<n;i++)for(const [y,h] of [[2.6,3.6],[8.6,3],[12.7,2.6]])box(frame,0x5b87a0,-L+(i+.5)*2*L/n,y,back-.26,2.9,h,.08)
 // Roof. Two skins with a thin white edge between them.
 const N=m.low?22:44,M=6,skin=(o:number,paint:number,rough:number,wide=attica.half)=>{const p:number[][]=[],f:number[][]=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=-wide+2*wide*i/N,{y,z}=canopyAt(x,j/M);p.push([x,y+o*(.45+.55*sin(PI*min(1,j/M+.12))),z]);if(i&&j){const a=i*(M+1)+j;f.push([a-M-2,a-1,a],[a-M-2,a,a-M-1])}}return sweep(p,f,paint,rough)}
 k.root.add(skin(.34,0xdfe2e0,.45),skin(-.2,0xf1efe6,.8))
 const strip=(at:(q:number)=>number[],n:number,h:number,paint:number,drop=0)=>{const p:number[][]=[],f:number[][]=[];for(let i=0;i<=n;i++){const [x,y,z]=at(i/n);p.push([x,y+h/2-drop,z],[x,y-h/2-drop,z]);if(i){const a=2*i;f.push([a-2,a-1,a+1],[a-2,a+1,a])}}return sweep(p,f,paint,.5)}
 const H=attica.half,edge=(q:number)=>{const x=-H+2*H*q,{y,z}=canopyAt(x,0);return [x,y+.02,z]},tail=(q:number)=>{const x=-H+2*H*q,{y,z}=canopyAt(x,1);return [x,y+.03,z]}
 k.root.add(strip(edge,N,.46,white),strip(q=>{const [x,y,z]=edge(q);return [x,y,z+.02]},N,.09,blue,.1),strip(tail,N,.4,white))
 for(const s of [-1,1])k.root.add(strip(q=>{const {y,z}=canopyAt(s*H,q);return [s*H,y+.04,z]},10,.5,white))
 // Battens under the roof follow the bend.
 for(let j=1;j<(m.low?8:17);j++)k.root.add(strip(q=>{const x=-H+2*H*q,{y,z}=canopyAt(x,j/(m.low?8:17));return [x,y-.31,z]},m.low?12:24,.2,j%4?0xdedbd0:shade))
 // Raking fins, each with its tapering rib and a slim tie at the back.
 for(let i=-7;i<=7;i++){
  const x=i*8.6,top=canopyAt(x,.23),d=.24,q=[[crest-.1,-17.5],[crest-.1,-16.1],[top.y-.4,top.z+.35],[top.y-.4,top.z-1]]
  const p=[-d,d].flatMap(o=>q.map(([y,z])=>[x+o,y,z]));k.root.add(sweep(p,[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]],white,.6))
  const n=8,r:number[][]=[],g:number[][]=[];for(let j=0;j<=n;j++){const t=.015+.97*j/n,{y,z}=canopyAt(x,t),h=.28+.95*Math.exp(-(((t-.3)/.26)**2));for(const o of [-.11,.11])r.push([x+o,y-.2,z],[x+o,y-.2-h,z]);if(j){const a=4*j;g.push([a-4,a-3,a+1],[a-4,a+1,a],[a-2,a+3,a-1],[a-2,a+2,a+3],[a-3,a-1,a+3],[a-3,a+3,a+1])}}
  k.root.add(sweep(r,g,white,.6));const b=canopyAt(x,.93);rod(frame,white,V(x,crest,back+1.6),V(x,b.y-.3,b.z),.13,.11,10)
 }
 for(let i=0;i<(m.low?8:16);i++){const x=-60+i*8,{y,z}=canopyAt(x,.09);lamp(frame,x,y-.36,z,1.9,.07,.24);if(i%3===1)box(frame,ink,x+3.2,y-.75,z-.4,.5,.9,.46)}
 return finish(m,k)
}

// ---------------------------------------------------------------- Aachen
// A long flat steel roof on slim columns, a glazed gallery the whole length
// of the back, and the flags of the nations along the top.
function soers(m:Making){
 const k=kit(m),{frame,half}=k,L=half+3,floorY=crest+.1,white=0xf0efe9,back=-26.5
 flank(k,half,back,crest+.3,0xc9c6bb)
 // Promenade behind the last row, then the lounge.
 box(frame,0xa9a59a,0,crest-.12,-19.4,2*L,.3,8.4);rail(frame,-half,half,crest,-15.7,0xb7c8c6)
 front(m,k,{x0:-half,x1:half,y:floorY,h:3.5,z:-18.8,bay:2.63,frame:0xe6e5de,deep:6})
 box(frame,white,0,floorY+3.72,-20.6,2*L,.44,8.2);box(frame,m.trim,0,floorY+3.72,-16.46,2*L,.5,.08)
 // Rear wall towards the park.
 box(frame,0xd7d3c6,0,crest/2,back,2*L,crest,.3);for(let i=-9;i<=9;i++)box(frame,i%3?0x3c474d:0x55656c,i*6.1,2.2,back-.18,4.6,2.9,.1)
 front(m,k,{x0:-half,x1:half,y:floorY+3.94,h:2.5,z:-19.6,bay:3.5,frame:0xe6e5de,deep:5});rail(frame,-half,half,floorY+3.94,-16.7)
 const nose=[15.35,-2.2],tail=[14.55,back-1.4],line=(t:number)=>[nose[0]+(tail[0]-nose[0])*t,nose[1]+(tail[1]-nose[1])*t]
 k.root.add(sheet(-L,L,[[nose[0]+.62,nose[1]],[tail[0]+.62,tail[1]]],0xdfe0dc),sheet(-L,L,[[nose[0]+.18,nose[1]],[tail[0]+.18,tail[1]]],0xcfd0cb))
 // The deep band along the front edge, in the green of the club.
 box(frame,white,0,nose[0]+.42,nose[1]+.05,2*L+.2,1.3,.16);box(frame,m.trim,0,nose[0]+.44,nose[1]+.15,2*L-.4,.86,.06);box(frame,m.gold,0,nose[0]-.16,nose[1]+.15,2*L-.4,.07,.07)
 for(const s of [-1,1])bar(frame,white,s*(L+.04),.14,[nose[0]+.4,nose[1]],[tail[0]+.4,tail[1]],.86)
 const n=round(2*half/10.5)
 for(let i=0;i<=n;i++){
  const x=-half+i*2*half/n
  truss(frame,x,line,t=>.22+1.05*sin(min(1,t*1.5)*PI/2)*(1-.45*max(0,t-.6)/.4),m.low?7:12,white,.07)
  rod(frame,white,V(x,crest,-15.95),V(x,line(.57)[0]-1,-15.95),.17,.15,12);rod(frame,white,V(x,0,back+.5),V(x,line(.93)[0]-.6,back+.5),.17,.15,10)
  for(const s of [-1,1])rod(frame,white,V(x,12.3,-15.95),V(x+s*2.3,line(.57)[0]-.1,-15.95),.06,.06,6)
 }
 for(let j=1;j<(m.low?6:11);j++){const [y,z]=line(j/(m.low?6:11));box(frame,0xd3d4cf,0,y+.1,z,2*L,.12,.1)}
 // Loudspeakers and lamps under the roof.
 for(let i=0;i<n;i++){const x=-half+(i+.5)*2*half/n;box(frame,ink,x,nose[0]-.45,-3.3,.55,.8,.5);for(const z of [-9,-14.5]){for(const s of [-1,1])lamp(frame,x+s*2.6,line((z+2.2)/(back+.8))[0]-.3,z,1.4,.07,.2)}}
 // Boxes of flowers and the guests on the promenade.
 for(let i=0;i<n*2;i++){const x=-half+(i+.5)*half/n;box(frame,0xe9e6dc,x,crest+.24,-15.95,3.6,.42,.5);for(let q=0;q<(m.low?6:14);q++)box(frame,[0x3f6a2f,0x4f7a36,0xc8333c,0xe8e3d6,0xd9627a][floor(k.r()*5)],x+(k.r()-.5)*3.4,crest+.52+.14*k.r(),-15.95+(k.r()-.5)*.4,.26,.24,.24)}
 for(let i=0,q=m.low?30:110;i<q;i++)k.person((k.r()-.5)*2*(half-1),i%3?crest+.05:floorY+3.98,-16.4-(i%3?1.8:2.2)*k.r(),false)
 return finish(m,k)
}
// The horseshoe: rows round both far corners and a low wall behind.
export function horseshoe(m:Making){
 const k=kit(m),half=k.half
 for(const s of [-1,1])corner(m,k,13,{cx:s*42,cz:2.2,r0:6.4,from:s*.03,to:s*(PI/2-.05),paint:0xb7b2a6,full:.74})
 void half
 return finish(m,k)
}

// ---------------------------------------------------------------- Calgary
// West: skyboxes under a raised roof. East: an upper deck under its own roof.
function spruce(m:Making){
 const k=kit(m),{frame,half}=k,west=m.side===3,cream=0xe9dfc6,oak=0x5a3d28,roofing=0x2f4a3b,back=west?-27:-29,L=half+1.2
 flank(k,half,back,crest+.2,cream)
 box(frame,0x9c978b,0,crest-.12,(back-15.3)/2,2*half,.3,-back-15.3)
 // Rear wall of plaster and timber.
 box(frame,cream,0,crest/2,back,2*half,crest,.3)
 for(let i=0,n=round(2*half/5.25);i<=n;i++)box(frame,oak,-half+i*2*half/n,crest/2,back-.18,.3,crest,.1);for(const y of [.4,3.6,crest-.2])box(frame,oak,0,y,back-.18,2*half,.28,.1)
 rail(frame,-half,half,crest,-15.75)
 const gable=(x:number,w:number,y:number,z:number,h:number,d:number)=>{const p=[[x-w/2-.5,y,z],[x+w/2+.5,y,z],[x,y+h,z],[x-w/2-.5,y,z-d],[x+w/2+.5,y,z-d],[x,y+h,z-d]];k.root.add(sweep(p,[[0,2,5],[0,5,3],[1,4,5],[1,5,2]],roofing,.7),sweep([[x-w/2,y,z-.12],[x+w/2,y,z-.12],[x,y+h-.2,z-.12]],[[0,1,2]],cream,.9))
  for(const s of [-1,1]){const o=box(frame,oak,x+s*(w/4+.25),y+h/2,z+.02,hypot(w/2+.5,h)+.1,.3,.14);o.rotation.z=-s*atan2(h,w/2+.5)}box(frame,oak,x,y+h*.42,z-.02,.22,h*.8,.1);box(frame,oak,x,y+.12,z-.02,w,.24,.1)}
 if(west){
  // Two storeys of boxes, each with its own balcony of flowers.
  for(const [j,y,z] of [[0,crest+.05,-18.4],[1,crest+3.55,-17.4]] as const){
   front(m,k,{x0:-half,x1:half,y,h:3.1,z,bay:2.1,frame:oak,deep:6.4});box(frame,cream,0,y+3.3,z-2.6,2*half,.44,7.8);box(frame,oak,0,y+3.26,z+1.32,2*half,.36,.1)
   if(j){box(frame,0x8b8475,0,y-.08,z+.9,2*half,.16,1.9);rail(frame,-half,half,y,z+1.75)}
   for(let i=0,n=round(2*half/10.5);i<=n;i++)box(frame,cream,-half+i*2*half/n,y+1.55,z+.35,.42,3.1,.8)
   const flowers=round(2*half/5.25);for(let i=0;i<flowers;i++){const x=-half+(i+.5)*2*half/flowers,zf=j?z+1.9:-15.95;box(frame,oak,x,y+(j?.95:.3),zf,3.5,.26,.34);for(let q=0;q<(m.low?5:12);q++)box(frame,[0xc62f36,0xd8474d,0x48702f,0x3c6129][floor(k.r()*4)],x+(k.r()-.5)*3.3,y+(j?1.12:.5)+.14*k.r(),zf+(k.r()-.5)*.34,.26,.22,.24)}
   for(let i=0,q=m.low?20:60;i<q;i++)k.person((k.r()-.5)*2*(half-1),y+.03,z+.4+(j?1:1.8)*k.r(),false)
  }
  const y=crest+7.3
  bar(frame,roofing,0,2*L,[y+1.6,-9.4],[y+.5,back-1.2],.26);bar(frame,0xcdbb98,0,2*L-.4,[y+1.42,-9.5],[y+.32,back-1.1],.08);box(frame,oak,0,y+1.56,-9.36,2*L,.62,.12)
  for(let i=0,n=round(2*half/10.5);i<=n;i++){const x=-half+i*2*half/n;rod(frame,oak,V(x,crest,-15.6),V(x,y+1.05,-15.6),.16,.16,10);for(const s of [-1,1])rod(frame,oak,V(x,y-.9,-15.6),V(x+s*1.9,y+1.05,-15.6),.09,.09,6);rod(frame,oak,V(x,y-1.4,-15.6),V(x,y+1.4,-10.2),.1,.1,6);bar(frame,oak,x,.18,[y+1.3,-9.6],[y+.2,back-1],.3)}
  for(const x of [-half+13,0,half-13])gable(x,12,y+1.4,-12,3.4,12)
 }else{
  // Upper deck of seats on columns, its roof carried by timber trusses.
  tier(m,k,{x0:-half+5.25,x1:half-5.25,y:crest+2.7,z:-14.9,rows:9,up:.47,wall:cream})
  front(m,k,{x0:-half+5.25,x1:half-5.25,y:crest+.05,h:2.2,z:-19,bay:2.63,frame:oak,deep:5})
  for(let i=0,n=round(2*(half-5.25)/10.5);i<=n;i++){const x=-half+5.25+i*2*(half-5.25)/n;box(frame,cream,x,crest+1.2,-15.6,.5,2.5,.5)}
  const y=crest+10.4;bar(frame,roofing,0,2*L-8,[y+1.5,-11.6],[y+.2,back],.26);bar(frame,0xcdbb98,0,2*L-8.4,[y+1.32,-11.7],[y+.02,back+.1],.08);box(frame,oak,0,y+1.46,-11.56,2*L-8,.62,.12)
  for(let i=0,n=round(2*(half-5.25)/10.5);i<=n;i++){const x=-half+5.25+i*2*(half-5.25)/n;rod(frame,oak,V(x,crest+5,-22.6),V(x,y+.7,-22.6),.17,.17,10);rod(frame,oak,V(x,0,back+.2),V(x,y+.2,back+.2),.17,.17,8);truss(frame,x,t=>[y+1.3-1.3*t,-11.8-(-back-11.8)*t],t=>.2+.9*sin(min(1,t*1.4)*PI/2),8,oak,.07)}
  for(const x of [-half+18,half-18])gable(x,12,y+1.3,-13,3.4,11)
 }
 return finish(m,k)
}

// ---------------------------------------------------------------- Dublin
// Three levels and no pillar in front of any seat. The roof is held from behind.
function anglesea(m:Making){
 const k=kit(m),{frame,half}=k,L=half+4,back=-30,panel=0x5b6468,white=0xeeeeea,larch=0xb48a5c
 flank(k,half,-20,crest+.2,0xc4c1b8)
 box(frame,0xa9a69d,0,crest-.12,-19.8,2*L,.3,9);rail(frame,-half,half,crest,-15.75,0xb3c3c4)
 // Middle level: a glass hall the whole length, with a terrace in front.
 front(m,k,{x0:-L,x1:L,y:crest+.05,h:3.3,z:-18.2,bay:2.63,frame:0x3f484c,deep:8})
 // Upper tier, its white parapet the longest line of the building.
 const y=crest+4.5,z=-15.3,rows=11
 tier(m,k,{x0:-half,x1:half,y,z,rows,up:.5,wall:white,full:.78})
 box(frame,white,0,y-.35,z+.62,2*L,1.5,.2);box(frame,m.trim,0,y+.52,z+.75,2*L,.16,.08);box(frame,0xd8d6ce,0,y-1,z-3.6,2*L,.3,8)
 for(let i=0,n=round(2*half/10.5);i<=n;i++){const x=-half+i*2*half/n,p=[[x,crest,-18.6],[x,y-.9,z+.5],[x,y-.4,z+.5],[x,y+rows*.5-.6,z-rows*.86],[x,crest,-27]];k.root.add(sweep(p,[[0,1,2],[0,2,3],[0,3,4]],0xcfccc3,.85));box(frame,0xcfccc3,x,crest/2,-27.6,1,crest,2.4)}
 // Hospitality boxes behind the last row, under the roof.
 const top=y+rows*.5+.1;front(m,k,{x0:-L,x1:L,y:top,h:2.9,z:z-rows*.86-1.5,bay:3.5,frame:0x3f484c,deep:4});rail(frame,-half,half,top,z-rows*.86-.4)
 const front_=[top+5.1,-9.2],mid=[top+3.7,z-rows*.86-1.4],tail=[top+3.1,back-1.5]
 k.root.add(sheet(-L,L,[[front_[0]+.16,front_[1]],[mid[0]+.75,mid[1]],[tail[0]+.5,tail[1]]],0x9da4a5),sheet(-L,L,[[front_[0],front_[1]],[mid[0]-.1,mid[1]],[tail[0],tail[1]]],larch,.75))
 box(frame,white,0,front_[0]+.05,front_[1]+.05,2*L,.42,.14)
 for(const s of [-1,1]){bar(frame,white,s*L,.16,[front_[0]+.1,front_[1]],[mid[0]+.3,mid[1]],.5);bar(frame,white,s*L,.16,[mid[0]+.3,mid[1]],[tail[0]+.25,tail[1]],.7)}
 // Ribs taper to the edge. Solar panels lie on top.
 for(let i=0,n=round(2*L/5.25);i<=n;i++){const x=-L+i*2*L/n;for(let j=0;j<6;j++){const a=j/6,b=(j+1)/6,q=(t:number)=>[front_[0]+(mid[0]-front_[0])*t-.06-.45*t,front_[1]+(mid[1]-front_[1])*t];bar(frame,larch,x,.16,q(a),q(b),.12+.75*(a+b)/2)}}
 if(!m.low)for(let i=0,n=round(2*L/3.1);i<n;i++)for(const t of [.35,.62])bar(frame,0x1d2a3a,-L+(i+.5)*2*L/n,2.6,[front_[0]+(mid[0]-front_[0])*t+.42,front_[1]+(mid[1]-front_[1])*t],[front_[0]+(mid[0]-front_[0])*(t+.2)+.46,front_[1]+(mid[1]-front_[1])*(t+.2)],.06)
 // Back of house: a dark glazed wall with stair towers at either end.
 box(frame,panel,0,(top+3)/2,back,2*L,top+3,.4);for(let i=0,n=round(2*L/3.5);i<n;i++)if(i%5)box(frame,0x7f98a0,-L+(i+.5)*2*L/n,top/2+1,back-.24,2.9,top-3,.08)
 for(const s of [-1,1]){box(frame,panel,s*(L+2.4),(top+1)/2,-24,4.8,top+1,12);for(let j=0;j<5;j++)box(frame,0x8fa6ac,s*(L+2.4),2.5+j*3.1,-17.95,3.4,2.3,.12);k.root.add(sweep([[s*L,crest,-16],[s*L,y+rows*.5,z-rows*.86],[s*L,top+3,back],[s*L,0,back],[s*L,0,-18]],[[0,1,4],[1,2,3],[1,3,4]],panel,.7))}
 for(let i=0,q=m.low?30:120;i<q;i++)k.person((k.r()-.5)*2*(half-1),i%3?crest+.04:top+.04,i%3?-16.1-1.8*k.r():z-rows*.86-.6-.7*k.r(),false)
 // Lamps and speakers in the edge of the roof.
 for(let i=0,n=round(2*half/7);i<n;i++)lamp(frame,-half+(i+.5)*2*half/n,front_[0]-.12,front_[1]-.9,2.2,.05,.22)
 return finish(m,k)
}

// ---------------------------------------------------------------- Rome
// Low steps of old stone set in the natural slope, grass and pines above.
function gradoni(m:Making){
 const k=kit(m),{frame}=k,L=m.side===0?44:59,stone=0xb9ab8f,rows=5
 // Five broad steps, their edges rounded by two centuries.
 const n=m.low?40:110,noise=(x:number,j:number)=>.03*sin(x*1.3+j*7)+.02*sin(x*3.1+j*3)
 const p:number[][]=[],f:number[][]=[],tone:number[]=[]
 const line:number[][]=[[.02,-3.2]];for(let j=0;j<rows+3;j++){const y=1.5+j*rise;line.push([y-.04,-3.5-j*run],[y,-3.58-j*run])}
 line.push([1.5+(rows+2)*rise+.02,-3.6-(rows+3)*run])
 line.forEach(([y,z],i)=>{for(let u=0;u<=n;u++){const x=-L+u*2*L/n,e=noise(x,floor(i/2));p.push([x,y+(i?e*.7:0),z+e]);tone.push(0);if(i&&u){const a=i*(n+1)+u;f.push([a-n-2,a-n-1,a],[a-n-2,a,a-1])}}})
 k.root.add(sweep(p,f,stone,.95))
 for(let j=0;j<rows+2;j++){let near=true;for(let i=0,q=floor((2*L-3)/.7);i<q;i++){const x=-L+1.5+i*.7;if(abs(((x+100)%14)-7)<.7)continue;if(k.r()<.3)near=k.r()<.72-.05*j;if(near&&(!m.low||i%2))k.person(x,1.5+j*rise,-3.95-j*run,true)}}
 // The bank behind the steps climbs into the park.
 const bank:number[][]=[],g:number[][]=[],zs=[-10.2,-11.5,-13,-15,-17.5,-20.5,-24],hs=[4.35,4.5,4.72,4.9,4.6,3,.2]
 zs.forEach((z,i)=>{for(let u=0;u<=n;u++){const x=-L-8+u*(2*L+16)/n;bank.push([x,hs[i]+.12*sin(x*.4+i)+.08*sin(x*1.1),z]);if(i&&u){const a=i*(n+1)+u;g.push([a-n-2,a-n-1,a],[a-n-2,a,a-1])}}})
 const turf=sweep(bank,g,0x66763a,.97);turf.castShadow=false;k.root.add(turf)
 // People sit on the grass above and stand along the path.
 for(let i=0,q=m.low?40:170;i<q;i++)k.person((k.r()-.5)*2*(L-2),4.55+(i%3?0:.1),-10.8-3.2*k.r(),i%3!==0)
 // White canvas along the ridge for the guests of the show.
 {
  const W=m.side===0?26:m.side===1?42:34,b=5.25,c=round(2*W/b);
  for(let i=0;i<c;i++){const x=-W+(i+.5)*b;if(m.side===1&&abs(x)<9)continue
   const y=8,zz=-14.6,h=2.5,q=[[x-b/2,y,zz+h],[x+b/2,y,zz+h],[x+b/2,y,zz-h],[x-b/2,y,zz-h],[x,y+2.2,zz]],mid=q.slice(0,4).map((v,j)=>{const w=q[(j+1)%4];return [(v[0]+w[0])/2*.5+x*.5,y+.72,(v[2]+w[2])/2*.5+zz*.5]})
   k.root.add(sweep([...q,...mid],[0,1,2,3].flatMap(j=>[[j,(j+1)%4,5+j],[(j+1)%4,4,5+j],[4,j,5+j]]),0xf7f5ee,.8))
   for(const s of [-1,1])for(const t of [-1,1])rod(frame,pale,V(x+s*(b/2-.05),4.6,zz+t*h),V(x+s*(b/2-.05),y,zz+t*h),.045,.045,6)
   box(frame,m.trim,x,y-.12,zz+h+.02,b,.3,.03);box(frame,m.trim,x,y-.12,zz-h-.02,b,.3,.03);box(frame,m.gold,x,y-.29,zz+h+.03,b,.035,.03)
   box(frame,0xe9e2d0,x,5.15,zz-1.3,2.4,1,.7);for(const s of [-1,1]){rod(frame,0xf3efe6,V(x+s*1.3,4.7,zz+.6),V(x+s*1.3,5.75,zz+.6),.05,.05,6);rod(frame,0xfaf8f2,V(x+s*1.3,5.72,zz+.6),V(x+s*1.3,5.78,zz+.6),.4,.4,12)}
   for(let q2=0;q2<(m.low?1:3);q2++)k.person(x+(k.r()-.5)*b*.8,4.72,zz+(k.r()-.4)*2*h*.8,false)
  }
  rail(frame,-W,W,4.7,-11.95)
 }
 // The rounded ends of the oval.
 if(m.side===0)for(const s of [-1,1])corner(m,k,7,{cx:s*44,cz:2.4,r0:6,from:s*.03,to:s*(PI/2-.04),paint:stone,seats:false,full:.5,y:1.5})
 return finish(m,k)
}

// ---------------------------------------------------------------- rail side
// Where a side of the ring is left open: three low steps for people on their
// feet, then a terrace with parasols, tables and flowers.
function terrace(m:Making){
 const k=kit(m),{frame}=k,L=m.side%2?52:38,wood=0xa58a66,cloth=m.site===9?0xf3efe4:0xf7f3e8
 for(let j=0;j<3;j++)box(frame,j%2?0x9c8462:wood,0,.36+j*.2,-4.2-j*.85,2*L,.72+j*.4,.86)
 box(frame,wood,0,.6,-9.2,2*L,1.2,5);for(let i=0;i<(m.low?0:24);i++)box(frame,0x7b6549,0,1.205,-6.9-i*.2,2*L,.012,.018)
 for(let j=0;j<3;j++){let near=true;for(let i=0,q=floor(2*L/.62);i<q;i++){if(k.r()<.24)near=k.r()<.64-.12*j;if(near&&(!m.low||i%2))k.person(-L+.3+i*.62+(k.r()-.5)*.2,.72+j*.4,-4.15-j*.85+(k.r()-.5)*.3,false)}}
 const n=round(2*L/6.4)
 for(let i=0;i<n;i++){
  const x=-L+(i+.5)*2*L/n,z=-9.6;if(i===floor(n/2))continue
  rod(frame,0xe8e2d2,V(x,1.2,z),V(x,4.15,z),.035,.03,6)
  const p:number[][]=[[x,4.2,z]],f:number[][]=[];for(let q=0;q<8;q++){const a=q*PI/4+PI/8;p.push([x+2.05*cos(a),3.5,z+2.05*sin(a)],[x+2.05*cos(a),3.28,z+2.05*sin(a)]);const b=1+2*q,c=1+2*((q+1)%8);f.push([0,c,b],[b,c,c+1],[b,c+1,b+1])}
  k.root.add(sweep(p,f,i%4===2?m.trim:cloth,.85))
  for(const s of [-1,1]){const u=x+s*1.05;rod(frame,0xf1ede2,V(u,1.2,z+.5*s),V(u,1.95,z+.5*s),.04,.04,6);rod(frame,0xfbf8f0,V(u,1.93,z+.5*s),V(u,1.98,z+.5*s),.42,.42,12);for(const t of [-1,1]){box(frame,0x7f8f7a,u+t*.75,1.62,z+.5*s,.46,.06,.46);box(frame,0x7f8f7a,u+t*.96,1.86,z+.5*s,.05,.5,.46);for(const q of [-.18,.18])box(frame,0x5a4a38,u+t*.75+q,1.4,z+.5*s,.04,.4,.4)}if(k.r()<.75)k.person(u+(k.r()-.5)*1.2,1.2,z+.5*s+.75,false)}
 }
 // Boxes of flowers along the back.
 for(let i=0;i<n;i++){const x=-L+(i+.5)*2*L/n;box(frame,0xe9e4d6,x,1.45,-11.5,4.2,.5,.55);for(let q=0;q<(m.low?8:22);q++)box(frame,[0x47702f,0x3b6027,0xd9526a,0xf1ede2,0xe98aa0][floor(k.r()*5)],x+(k.r()-.5)*4,1.8+.2*k.r(),-11.5+(k.r()-.5)*.5,.26,.26,.26)}
 for(const s of [-1,1])for(let j=0;j<5;j++)box(frame,wood,s*(L+.3+j*.32),.5-j*.12,-9.2,.33,1-j*.24,3)
 return finish(m,k)
}

// ---------------------------------------------------------------- Doha
// The lower building of Al Shaqab: stone walls, a glazed gallery, and lattice
// screens under the edge of the great shells (see landmarks.ts).
function shaqab(m:Making){
 const k=kit(m),{frame}=k,long=m.side%2===1,half=long?k.half:42,sand=0xd9c7a4,back=-27,L=half+3
 flank(k,half,back,crest+.3,sand,long?14:12)
 box(frame,0xbfae8d,0,crest-.12,(back-15)/2,2*L,.3,-back-15);rail(frame,-half,half,crest,-15.75,0xc4d2d0)
 front(m,k,{x0:-half,x1:half,y:crest+.05,h:3.7,z:-19,bay:2.63,frame:0x8d7750,deep:7});box(frame,sand,0,crest+4.1,-20.4,2*L,.7,9);box(frame,m.gold,0,crest+3.8,-15.86,2*L,.09,.09)
 // Pierced screens: a star lattice between slim gilded frames.
 for(let i=0,n=round(2*half/5.25);i<n;i++){
  const x=-half+(i+.5)*2*half/n;box(frame,0xcab68e,x-2.625,crest+2,-16.1,.34,4,.5)
  if(i%2===0){for(let a=0;a<4;a++)for(let b=0;b<3;b++){const u=x-1.65+a*1.1,v=crest+.95+b*1.1;for(const t of [0,PI/4]){const o=box(frame,0xb9985a,u,v,-16.1,.98,.07,.07);o.rotation.z=t;const o2=box(frame,0xb9985a,u,v,-16.1,.07,.98,.07);o2.rotation.z=t}}}
 }
 box(frame,sand,0,crest/2,back,2*L,crest+8,.5);for(let i=0,n=round(2*half/7);i<n;i++)box(frame,0x6d8288,-half+(i+.5)*2*half/n,4.4,back-.3,3,5.6,.1)
 for(let i=0,q=m.low?24:90;i<q;i++)k.person((k.r()-.5)*2*(half-1),crest+.05,-16.6-1.9*k.r(),false)
 return finish(m,k)
}

export function grandstand(kind:string,m:Making){
 return kind==='markopoulo'?markopoulo(m):kind==='soers'?soers(m):kind==='spruce'?spruce(m):kind==='anglesea'?anglesea(m):kind==='gradoni'?gradoni(m):kind==='terrace'?terrace(m):shaqab(m)
}
