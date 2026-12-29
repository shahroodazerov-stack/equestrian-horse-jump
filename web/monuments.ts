// Towers, porticos and roofs beside the first arenas, drawn after the real
// ones at their true size. landmarks.ts sets them on the survey.
import * as T from 'three'
import {Body} from './arena/body'
import {Face} from './arena/joinery'
import {downpipe,flowers,lot,shutters} from './arena/lived'
import {arches,sash} from './arena/masonry'
import {habit,paint,settle,type Finish} from './arena/surfaces'
import {V,bake,box,canvasTexture,group,rand,rod} from './mesh'

const {PI,sin,cos,min,max,hypot,atan2,floor,sqrt}=Math
type Paint=(m:T.MeshStandardMaterial)=>T.MeshStandardMaterial
const shape=(p:number[][],f:number[][],m:T.Material)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(f.flat());const flat=g.toNonIndexed();flat.computeVertexNormals();const o=new T.Mesh(flat,m);o.castShadow=o.receiveShadow=true;return o}
// made says what the colours of a building are made of (arena/surfaces.ts). Without it everything counts as painted steel.
const close=(g:T.Group,made?:Record<number,Finish>)=>{if(made)settle(g,{cell:80,made});else bake(g,true,80);for(const o of g.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true}
// A clock with stone or painted face, twelve marks and two hands.
function dial(face:string,ink:string,ring:string){
 return canvasTexture(256,256,c=>{
  c.translate(128,128);c.fillStyle=ring;c.beginPath();c.arc(0,0,127,0,7);c.fill();c.fillStyle=face;c.beginPath();c.arc(0,0,112,0,7);c.fill();c.fillStyle=ink
  for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);if(i%5)c.fillRect(-1,-106,2,7);else c.fillRect(-4,-106,8,24);c.restore()}
  for(const [a,l,w] of [[2*PI*(3+22/60)/12,58,11],[2*PI*22/60,88,7]]){c.save();c.rotate(a);c.beginPath();c.moveTo(-w/2,14);c.lineTo(w/2,14);c.lineTo(1.5,-l);c.lineTo(-1.5,-l);c.fill();c.restore()}
  c.beginPath();c.arc(0,0,9,0,7);c.fill()
 })
}
function clocks(root:T.Object3D,map:T.Texture,r:number,y:number,half:number,night:boolean,sides=4){
 const m=new T.MeshStandardMaterial({map,roughness:.5,emissive:0xffffff,emissiveMap:map,emissiveIntensity:night?.9:.0})
 for(let i=0;i<sides;i++){const o=new T.Mesh(new T.CircleGeometry(r,40),m),a=i*PI/2;o.position.set(half*sin(a),y,half*cos(a));o.rotation.y=a;root.add(o)}
}
// Calgary. Plaster and dark timber, a video board across the shaft, clocks
// under four gables and a steep red roof.
export function clockTower(root:T.Object3D,night:boolean){
 const g=group(root),cream=0xeee5cf,oak=0x54392a,green=0x93382d,stone=0xa79c88,b=new Body(),pale=paint('render',cream),trim=paint('timber',0xf3eddd),pane=paint('glass',0x2d3b42),leaf=paint('timber',0x35513f),brass=paint('zinc',0xb99a52),rough=paint('stone',0x8f8470)
 // Between the beams the plaster was done storey by storey, in other summers. Rooms look out of it, some with a light on.
 for(let i=0;i<4;i++){const a=i*PI/2,f=new Face(b,5.3*sin(a),0,5.3*cos(a),a),d=new Face(b,6.2*sin(a),0,6.2*cos(a),a)
  for(const [y0,y1] of [[4.5,8],[8.4,12.2],[12.6,16.6],[17,21.4],[21.8,26.6]]){const t=.9+.16*lot([i,y0,2]);b.hue=[t,t*.99,t*.965];f.sheet(pale,-5.25,y0,5.25,y1,.012);b.hue=undefined}
  for(const [x,y,w,h] of [[-3.75,5.2,.9,1.7],[-1.25,9.1,1.45,2.35],[1.25,9.1,1.45,2.35],[-1.25,13.4,1.45,2.35],[1.25,13.4,1.45,2.35],[3.8,17.7,.95,1.8],[-3.8,22.6,.95,1.9]] as [number,number,number,number][]){const r=lot([i,x,y]);if(w<1&&r<.3)continue;sash(f,x,y,w,h,.02,trim,pane,habit.low,2,3,.11);if(w>1){shutters(f,x,y,w*.92,h,leaf,.15);if(r<.72)flowers(f,x,y-.32,w*.95,.16,r)}}
  // The foot is field stone. A door on each side, one of them never opened, a lantern beside it.
  d.sheet(rough,-6.2,0,6.2,4,.02);arches(new Face(b,...d.at(0,0,.3),a),rough,{u0:-2.6,u1:2.6,n:1,v0:0,v1:3.95,w:2.7,spring:2.1,rise:.85,deep:.26,trim:paint('stone',0xc2b59b),low:habit.low});d.box(paint('timber',i===2?0x5f6a60:0x5a3a28),-1.36,1.36,0,3.3,.02,.06,'k');for(let q=0;q<5;q++)d.box(paint('timber',0x3d271a),-1.2+q*.6-.025,-1.2+q*.6+.025,0,3.2,.06,.09,'k');d.box(brass,.2,.32,1.05,1.35,.08,.2,'k')
  const p=d.at(2.25,2.5,.62);b.bar(paint('steel',0x23282a),d.at(2.25,2.95,0),d.at(2.25,2.95,.66),.05,.05);b.turn(paint('glass',0xffd79a),p[0],p[2],[[.09,p[1]],[.16,p[1]+.12],[.17,p[1]+.36],[.04,p[1]+.5]],6);if(i%2)downpipe(f,5.02,4.4,27.4,.1);else d.box(paint('stone',0xb7aa90),-2.6,2.6,0,.18,.3,1.5,'kb')}
 b.into(g)
 box(g,stone,0,2,0,12.4,4,12.4);box(g,cream,0,14.5,0,10.6,25,10.6)
 for(let i=0;i<4;i++){
  const f=group(g);f.rotation.y=i*PI/2
  for(const x of [-5.1,-2.5,0,2.5,5.1])box(f,oak,x,14.5,5.33,.36,25,.14);for(const y of [4.3,8.2,12.4,16.8,21.6,26.8])box(f,oak,0,y,5.35,10.7,.42,.16)
  for(const [y,h] of [[4.4,3.7],[8.4,3.8],[12.6,4]])for(const s of [-1,1]){const o=box(f,oak,s*3.8,y+h/2,5.32,.26,hypot(2.5,h),.1);o.rotation.z=s*atan2(2.5,h)}
box(f,oak,0,4.05,6.3,12.6,.3,.3)
  // Balcony of flowers below each dial.
  box(f,oak,0,27.1,5.9,10.4,.24,1.5);for(const h of [.5,1])box(f,oak,0,27.1+h,6.55,10.4,.1,.1);for(let q=0;q<34;q++)box(f,q%3?0xc6313a:0x4a6d30,-5+q*.3,27.75+.16*sin(q*7),6.7,.28,.34,.3)
  // Gables hold the clocks.
  const m=(c:number)=>new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide})
  f.add(shape([[-4.7,28.4,5.5],[4.7,28.4,5.5],[4.7,32.4,5.5],[0,38,5.5],[-4.7,32.4,5.5]],[[0,1,2],[0,2,3],[0,3,4]],m(cream)))
  f.add(shape([[-5.4,31.7,6.3],[0,38.4,6.3],[5.4,31.7,6.3],[-5.4,31.7,0],[0,38.4,0],[5.4,31.7,0]],[[0,1,4],[0,4,3],[1,2,5],[1,5,4]],m(green)))
  for(const s of [-1,1]){const o=box(f,oak,s*2.7,35,6.2,hypot(5.4,6.7),.42,.22);o.rotation.z=-s*atan2(6.7,5.4)}
 }
 g.add(shape([[-3.4,36,-3.4],[3.4,36,-3.4],[3.4,36,3.4],[-3.4,36,3.4],[0,47,0]],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],new T.MeshStandardMaterial({color:green,roughness:.7,side:T.DoubleSide})))
 rod(g,0xd9b45c,V(0,46.6,0),V(0,51,0),.12,.04,8);box(g,0xd9b45c,.6,50,0,1.7,.5,.05)
 // Steel arms carry the board in front of the shaft.
 for(const y of [18.6,24.4])for(const s of [-1,1]){rod(g,0x2c3133,V(s*4.6,y,5),V(s*7.6,y,7.2),.14,.14,8);box(g,0x2c3133,0,y,7.35,16.4,.24,.24)}
 close(g,{[cream]:'render',[oak]:'timber',[green]:'sheet',[stone]:'stone',0xc6313a:'canvas',0x4a6d30:'canvas'});clocks(root,dial('#fbf8ee','#20251f','#5a3a28'),2.5,31.9,5.62,night)
}
// Versailles. The garden front of the palace at the end of the Grand Canal,
// on its terrace above the long lawn and the clipped woods.
export function chateau(root:T.Object3D,paint:Paint){
 // The stone of the front is the cream limestone of Saint-Leu, gone grey. The columns stay paler, and between them the windows are black.
 const g=group(root),stone=0xb4ab91,pale=0xe8dfc6,glass=0x26282c,lead=0x767f86
 const front=(x:number,z:number,w:number,bays:number)=>{
  box(g,stone,x,13,z-12,w,26,24);for(const [y,h,d] of [[8.7,.9,3.4],[20.5,1,3.8],[26.4,1.1,4.4],[28.5,.35,1.2]])box(g,pale,x,y,z+.4,w+.9,h,d)
  box(g,pale,x,27.6,z+.1,w,1.5,.3);box(g,lead,x,28.4,z-13,w-6,3.2,17)
  for(let i=0;i<bays;i++){
   const u=x-w/2+w*(i+.5)/bays;box(g,glass,u,4.1,z+.6,1.7,5.2,1.6);box(g,glass,u,14.2,z+.6,1.8,7.4,1.6);box(g,glass,u,23.4,z+.6,1.5,2.2,1.6)
   box(g,pale,u+w/bays/2,14.6,z+1.2,.9,11,2.8);if(i%7!==4)box(g,pale,u+w/bays/2,29.9+.15*(i%3),z,.8+.25*(i%4===1?1:0),2.3+.3*(i%3),.9);if(i%5===2)box(g,pale,u,30.1,z,2.6,2.7,1.2)
  }
 }
 front(0,0,104,23);front(-126,-82,148,33);front(126,-82,148,33)
 // Beyond the wings the line goes on: the opera under its hipped slate on the left, the long roof of the outbuildings on the right.
 box(g,stone,-214,12.5,-96,30,25,24);box(g,pale,-214,25.6,-96,31,1,25);g.add(shape([[-229,26,-84],[-199,26,-84],[-199,26,-108],[-229,26,-108],[-220,35.5,-96],[-206,35.5,-96]],[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4]],new T.MeshStandardMaterial({color:lead,roughness:.8,side:T.DoubleSide})))
 box(g,stone,222,12,-104,46,24,22);box(g,lead,222,26,-104,44,4.5,18);for(const u of [205,214,226,238])box(g,stone,u,30,-104,2.2,4.5,2)
 // Both ends have their rows of windows as well, and mouldings that run on from the wings.
 for(const [x,z,w,n] of [[-214,-84,30,7],[222,-93,46,11]] as const){for(const y of [8.7,20.2])box(g,pale,x,y,z+.3,w+.6,.8,.9);for(let i=0;i<n;i++){const u=x-w/2+w*(i+.5)/n;box(g,glass,u,4.1,z+.2,1.7,5.2,1);box(g,glass,u,14.2,z+.2,1.8,7.2,1);box(g,glass,u,22.6,z+.2,1.5,2.1,1);if(i)box(g,pale,u-w/n/2,14.6,z+.3,.8,10.6,.9)}}
 // Behind the north wing stands the chapel. Its roof of slate bends in towards the ridge, and the gilding on it is long grey.
 {const X=-78,Z=-132,w=15,d=42,roof=0x8f8c86,gilt=0xf0b544;box(g,stone,X,15.5,Z,w,31,d);box(g,pale,X,31.2,Z,w+.9,1.1,d+.9);for(let i=0;i<4;i++)for(const s of [-1,1])box(g,glass,X+s*w/4,20,Z+d/2+.5,2.2,8,1.4)
  // The gable towards the park, with its round-headed window between two scrolls, and figures on the corners.
  const front=Z+d/2;box(g,stone,X,34.4,front-1.4,w*.62,6.4,3.4);box(g,pale,X,37.8,front-1.4,w*.70,.8,4);box(g,glass,X,34.3,front+.4,2.7,4.4,.5);for(const s of [-1,1]){box(g,pale,X+s*w*.40,33,front-1,2.1,3.2,2.4);box(g,pale,X+s*w*.45,34.4,front-.6,1,4.2,1);box(g,pale,X+s*w*.45,33.8,Z-d/2+1,1,3.6,1)}box(g,pale,X,39,front-1.2,2.2,1.9,1.6)
  const rows=[[0,.94],[1.4,.86],[3.6,.76],[6.2,.62],[8.4,.45],[10,.30],[11.2,.22]] as const
  for(let i=1;i<rows.length;i++){const [y0,a]=rows[i-1],[y1,c]=rows[i],P=[[-1,1],[1,1],[1,-1],[-1,-1]],l=(k:number,y:number)=>P.map(([u,v])=>[X+u*w/2*k,31.7+y,Z+v*(d/2-(1-k)*w/2-1.2)] as [number,number,number])
   g.add(shape([...l(a,y0),...l(c,y1)],[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7],[4,5,6],[4,6,7]],new T.MeshStandardMaterial({color:roof,roughness:.8,side:T.DoubleSide})))}
  // Gilded lead along the ridge, and at its head the group with the cross.
  box(g,gilt,X,43.3,Z,1.9,1.3,d-w-1);for(const s of [-1,1])for(const [y,u] of [[34.2,.41],[38.2,.32],[41.2,.20]] as const)box(g,gilt,X+s*w*u,y,front-w/2+1.2+(38-y)*.35,.8,3.6,.9);box(g,gilt,X,44.4,front-w/2-1,3.0,3.2,3.2);rod(g,gilt,V(X,45.2,front-w/2-1),V(X,48.6,front-w/2-1),.75,.14,6)}
 // Somebody hoists the flag over the middle every morning.
 rod(g,0xb9bcc0,V(1.5,29,-10),V(1.5,39.5,-10),.16,.10,6);for(const [k,c] of [[0,0x2f3f73],[1,0xd9d8d2],[2,0xa8343a]] as const)box(g,c,2.3+k*1.25,37.6-k*.35,-10,1.25,2.7,.12)
 // Porches of columns break the long line, each with statues above.
 for(const x of [-35,0,35]){box(g,stone,x,4.4,2.4,15.6,8.8,4.8);box(g,pale,x,20.6,2.5,16.2,1.4,5.2);for(let i=0;i<6;i++){const u=x-6.6+i*2.64;rod(g,pale,V(u,8.9,4.1),V(u,20,4.1),.62,.52,8);box(g,pale,u,22.6,4,.9,2.7,.9)}for(const u of [-4.4,0,4.4])box(g,glass,x+u,4.2,5.2,2,5.2,1.6)}
 // The terrace, and the flights of steps round the pool of Latona below it.
 box(g,0xded4b8,0,-1.1,20,60,2,50);for(const [y,z,w,c] of [[-2.6,86,46,0xe2dac4],[-5.4,96,40,0x7f8a5c]] as const)box(g,c,0,y,z,w,2.2,6)
 bake(g,true);g.traverse(o=>{if(o instanceof T.Mesh){const m=(o.material as T.MeshStandardMaterial).clone();m.onBeforeCompile=(o.material as T.MeshStandardMaterial).onBeforeCompile;o.material=paint(m);o.castShadow=o.receiveShadow=false}})
}
// Chelsea. The Doric portico of the Royal Hospital, the colonnade on either
// side, and the lantern above the octagon.
export function hospital(root:T.Object3D,paint:Paint){
 const g=group(root),stone=0xd9ceb4,brick=0x85574a,lead=0x7d8a88,copper=0x7fa08f
 box(g,brick,0,8,-7,27,16,14);box(g,stone,0,.5,6,26,1,9);for(let i=0;i<4;i++)box(g,stone,0,.2+i*.2,11+(3-i)*.5,24-i*.4,.4,1.2)
 for(const x of [-9.6,-3.4,3.4,9.6]){rod(g,stone,V(x,1,8),V(x,14.2,8),.98,.8,20);box(g,stone,x,1.3,8,2.4,.6,2.4);box(g,stone,x,14.4,8,2.3,.5,2.3)}
 box(g,stone,0,15.5,4.6,24.4,1.9,9.6);box(g,stone,0,16.7,4.7,26,.5,10.6)
 const m=(c:number)=>new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide})
 g.add(shape([[-12.6,16.9,9],[12.6,16.9,9],[0,22.2,9]],[[0,1,2]],m(stone)),shape([[-13.3,16.9,10],[0,22.7,10],[13.3,16.9,10],[-13.3,16.9,-14],[0,22.7,-14],[13.3,16.9,-14]],[[0,1,4],[0,4,3],[1,2,5],[1,5,4]],m(0x6a7076)))
 for(const s of [-1,1]){const o=box(g,stone,s*6.6,19.7,9.4,hypot(13.2,5.6),.55,1.2);o.rotation.z=-s*atan2(5.7,13.2)}
 box(g,0x3c2c22,0,4.4,.15,3.4,6.6,.2);for(const x of [-6.5,6.5]){box(g,0x35444a,x,5,.12,2.4,5.6,.2);box(g,stone,x,5,.2,.14,5.6,.1)}
 // Low colonnade along the hall and the chapel.
 for(const s of [-1,1]){box(g,stone,s*36,5.6,3.6,46,.9,4.2);box(g,0x6a7076,s*36,6.4,3.4,46.4,.5,4.6);for(let i=0;i<13;i++){rod(g,stone,V(s*(14.5+i*3.6),.3,5.2),V(s*(14.5+i*3.6),5.2,5.2),.34,.28,10)}}
 // Octagon, drum and lantern.
 const oct=(r:number,y0:number,y1:number,c:number,r1=r)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r,y1-y0,8),m(c));o.position.set(0,(y0+y1)/2,-7);o.rotation.y=PI/8;g.add(o)}
 oct(7.6,16,23.4,brick);oct(8,23.2,24.2,stone);oct(7.4,24.2,29.2,copper,3.9);oct(4,29,30,stone);oct(3.1,30,35.6,stone);oct(3.7,35.4,36.1,stone);oct(3.2,36.1,38.6,lead,1);oct(.7,38.4,40,lead,.5)
 for(let i=0;i<8;i++){const a=i*PI/4;box(g,0x2f3d42,3.0*sin(a),32.6,-7+3.0*cos(a),1.2,3.6,.3).rotation.y=a;const b=a+PI/8;rod(g,stone,V(3.5*sin(b),30,-7+3.5*cos(b)),V(3.5*sin(b),35.5,-7+3.5*cos(b)),.3,.26,8);box(g,0x35444a,7.1*sin(a),20,-7+7.1*cos(a),2.1,4.2,.3).rotation.y=a}
 rod(g,0xd6b04e,V(0,39.8,-7),V(0,43,-7),.12,.05,6);const ball=new T.Mesh(new T.SphereGeometry(.55,12,8),m(0xd6b04e));ball.position.set(0,40.6,-7);g.add(ball)
 close(g,{[stone]:'stone',[brick]:'brick',[lead]:'zinc',[copper]:'zinc',0x6a7076:'stone',0x35444a:'glass',0x2f3d42:'glass',0x3c2c22:'timber'});void paint
}
// Battersea Power Station across the river: brick, two turbine halls and
// four fluted white chimneys.
export function battersea(root:T.Object3D,paint:Paint){
 const brick=paint(new T.MeshStandardMaterial({color:0x8d5a44,roughness:.9})),white=paint(new T.MeshStandardMaterial({color:0xc6bda8,roughness:.8})),sooty=paint(new T.MeshStandardMaterial({color:0x7d766a,roughness:.9})),dark=paint(new T.MeshStandardMaterial({color:0x4a4f52,roughness:.5}))
 const put=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o)}
 put(brick,0,17,0,150,34,90);put(dark,0,36,0,62,6,126);put(brick,0,22,0,60,44,120)
 for(const s of [-1,1]){put(dark,s*60,33,0,26,9,100);for(let i=0;i<9;i++)put(dark,s*75.3,19,-40+i*10,.6,24,4)}
 for(let i=0;i<7;i++)put(dark,-24+i*8,25,60.3,3.4,26,.6)
 for(const x of [-1,1])for(const z of [-1,1]){
  put(brick,x*52,20,z*52,25,40,25);put(brick,x*52,44,z*52,21,10,21);put(brick,x*52,50,z*52,17,5,17)
  const g=new T.CylinderGeometry(4.1,4.8,51,24);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getZ(i),p.getX(i)),f=1+.02*cos(24*a);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals()
  const o=new T.Mesh(g,white);o.position.set(x*52,77.5,z*52);root.add(o);const cap=new T.Mesh(new T.CylinderGeometry(4.5,4.3,1.6,24),sooty);cap.position.set(x*52,102.4,z*52);root.add(cap)
  // Sixty years of smoke round the mouth, and the paint gone again in a band below it.
  for(const [y,h,r] of [[99.4,4.6,4.24],[90.6,1.1,4.32],[71,.9,4.62]]){const ring=new T.Mesh(new T.CylinderGeometry(r,r+.05,h,24,1,true),sooty);ring.position.set(x*52,y,z*52);root.add(ring)}
 }
}
// Doha. Two shells of steel rise from the ground outside the stands, lean
// over the seats and meet above the indoor hall like the halves of a clam.
export function shells(root:T.Object3D,night:boolean,low:boolean){
 const near=80,far=-250,tip=-112,N=low?34:80,M=low?8:16,ease=(t:number)=>{const k=max(0,min(1,t));return k*k*(3-2*k)}
 const inner=(z:number)=>z>-62?47.5+5*ease((z-20)/60):z<tip?0:47.5*sqrt(max(0,1-((-62-z)/(-62-tip))**2)),outer=(z:number)=>{const t=(z-near)/(far-near);return 104*Math.pow(max(0,sin(PI*(.17+.83*t))),.62)}
 const high=(z:number)=>z>tip?13+23*ease((near-z)/(near-tip)):36-25*ease((tip-z)/(tip-far)),foot=(z:number)=>7.5*ease((z-far)/60)
 const at=(z:number,t:number,o=0)=>{const a=t*PI/2,xo=outer(z)+.01,xi=min(inner(z),xo),y0=foot(z),x=xo+(xi-xo)*(1-cos(a)),y=y0+(high(z)-y0)*Math.pow(sin(a),.86);return [x,y-o*(1-.35*t),z]}
 const top=new T.MeshStandardMaterial({color:0xe4e2da,roughness:.38,metalness:.25,side:T.DoubleSide}),under=new T.MeshStandardMaterial({color:0xd8c7a6,roughness:.7,side:T.DoubleSide,emissive:0xffc98a,emissiveIntensity:night?.17:0}),rim=new T.MeshStandardMaterial({color:night?0xcdb48a:0xfaf6ea,roughness:.35,emissive:0xffb968,emissiveIntensity:night?1.15:0}),rib=new T.MeshStandardMaterial({color:0xf1ece0,roughness:.5,emissive:0xffd9a6,emissiveIntensity:night?.10:0}),steel=0xe9e5da
 if(night)starry(under)
 const g=group(root)
 for(const s of [-1,1]){
  for(const [o,m] of [[0,top],[1.25,under]] as const){
   const p:number[]=[],f:number[]=[],uv:number[]=[];for(let i=0;i<=N;i++){const z=near+(far-near)*i/N;for(let j=0;j<=M;j++){const [x,y]=at(z,j/M,o);p.push(s*x,y,z);uv.push(j/M,z);if(i&&j){const k=i*(M+1)+j;f.push(k-M-2,k-1,k,k-M-2,k,k-M-1)}}}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(f);q.computeVertexNormals();const e=new T.Mesh(q,m);e.castShadow=!o;e.receiveShadow=true;e.frustumCulled=false;g.add(e)
  }
  // The lip that everybody sees from the ring, and the line of light in it.
  const lip:number[]=[],lf:number[]=[];const E=low?60:150;for(let i=0;i<=E;i++){const z=near+(tip-near)*i/E,[x,y]=at(z,1);const out=[[x+.5,y+.35],[x-.55,y+.1],[x-.45,y-1.2],[x+.6,y-.95]];out.forEach(([a,b])=>lip.push(s*a,b,z));if(i)for(let j=0;j<4;j++){const k=i*4,a=k+j,b=k+(j+1)%4;lf.push(a-4,b-4,b,a-4,b,a)}}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lip,3));lg.setIndex(lf);lg.computeVertexNormals();const le=new T.Mesh(lg,rim);le.frustumCulled=false;g.add(le)
  // Ribs follow the shell from the ground to the lip.
  const p:number[]=[],f:number[]=[],n=low?18:44,J=low?7:14
  for(let i=0;i<=n;i++){const z=near-4+(tip-near)*i/n;for(let j=0;j<=J;j++){const t=.05+.94*j/J,[x,y]=at(z,t,1.3),[,y2]=at(z,t,1.3+.75);for(const d of [-.16,.16])p.push(s*x,y,z+d,s*x,y2-.2*(1-t),z+d);if(j){const k=p.length/3;const a=k-8,b=k-4;f.push(a+1,b+1,b+3,a+1,b+3,a+3,a,b,b+1,a,b+1,a+1,a+2,a+3,b+3,a+2,b+3,b+2)}}}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(p,3));rg.setIndex(f);rg.computeVertexNormals();const re=new T.Mesh(rg,rib);re.material.side=T.DoubleSide;re.castShadow=false;re.receiveShadow=true;re.frustumCulled=false;g.add(re)
  // Raking columns behind the stands, two to a bay.
  const c=group(g);for(let i=0;i<=(low?8:14);i++){const z=70-i*(low?24:13),[x,y]=at(z,.42,1.4);for(const d of [-3.4,3.4])rod(c,steel,V(s*73.6,0,z),V(s*x,y,z+d),.42,.28,10);const [x2,y2]=at(z,.04,.8);rod(c,steel,V(s*(x2-1),0,z),V(s*x2,y2,z),.34,.26,8)}
  close(c)
 }
 // The great window between the shells looks into the indoor arena.
 const w=group(g),glass=hallGlass(night),z=-93,W=inner(z)-1,P:number[][]=[[-W,crestY,z],[W,crestY,z]],F:number[][]=[],K=28
 for(let i=0;i<=K;i++){const x=W-2*W*i/K,t=1-Math.abs(x)/W;P.push([x,crestY+(high(z)-crestY)*(.80+.20*Math.sqrt(max(0,t))),z]);if(i)F.push([0,2+i-1,2+i])}
 F.push([0,1,2]);w.add(shape(P,F,glass))
 // The gilded lattice in front of it belongs to arena/doha.ts.
 const keep=w.children[0];w.remove(keep);close(w);w.add(keep);void floor;void rand
}
const crestY=8
// Thousands of small eight-pointed stars are cut through the lining. Lamps
// above them shine through, and washes of light climb the shell from its foot.
function starry(m:T.MeshStandardMaterial){
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 on_;varying vec3 lies_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\non_=uv;lies_=transformed;')
  s.fragmentShader=`varying vec2 on_;varying vec3 lies_;
   float s2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float stars(vec2 p,float px,float r){vec2 i=floor(p),q=abs(fract(p)-.5);float size=r*(.72+.5*s2(i)),a=max(q.x,q.y),b=(q.x+q.y)*.7071,d=min(a,b)-size;float area=4.*size*size*1.17;return mix(1.-smoothstep(-px,px,d),area,smoothstep(.22,.6,px));}\n`+s.fragmentShader.replace('#include <emissivemap_fragment>',`{
    // Rows keep their distance along the shell and along the ring.
    vec2 p=vec2(on_.x*46.,on_.y)/1.9;float px=length(fwidth(p))*.6,edge=smoothstep(.98,.90,on_.x)*smoothstep(.06,.2,on_.x);
    float r=.03+.17*pow(1.-abs(on_.x-.55)*1.3,1.4)*(.75+.25*sin(on_.y*.11));
    float wash=.10+.95*exp(-on_.x*5.2)*(.72+.28*cos(on_.y*.4833)),dim=.86+.14*sin(on_.y*.05);
    totalEmissiveRadiance=vec3(1.,.62,.30)*wash*.42*dim+vec3(1.,.74,.42)*stars(p,px,r)*edge*2.3;}`)
 }
 m.customProgramCacheKey=()=>'pierced-shell'
}
// Behind the glass lies the indoor arena, eighty metres deep: ribs with rows
// of lamps, stands with their crowd on either side and a sand floor. Each ray
// of sight is followed to the surface it meets.
function hallGlass(night:boolean){
 const m=new T.MeshStandardMaterial({color:0x10171a,roughness:.09,metalness:0,emissive:0xffffff})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 pane_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npane_=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 pane_;
   float g2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 hall(vec3 o,vec3 d){
    d+=vec3(1e-5);vec3 lo=vec3(-49.,1.,-178.),hi=vec3(49.,39.,-93.),t3=(mix(lo,hi,step(vec3(0.),d))-o)/d;if(d.z<0.)t3.z=(lo.z-o.z)/d.z;else t3.z=1e5;
    float t=min(t3.x,min(t3.y,t3.z));vec3 p=o+d*t;float deep=clamp((-93.-p.z)/85.,0.,1.);vec3 c;
    if(t==t3.y&&d.y>0.){float rib=abs(fract(p.z/8.5)-.5)*2.,beam=smoothstep(.80,.9,rib),tie=smoothstep(.90,.96,abs(fract(p.x/9.8)-.5)*2.),lamp=smoothstep(.30,.18,length(vec2(fract(p.x/9.8+.5)-.5,(fract(p.z/8.5)-.5)*.87)));
     c=mix(vec3(.62,.40,.20),vec3(.98,.74,.44),max(beam,tie*.7))*.62+vec3(5.5,4.4,2.9)*lamp;
    }else if(t==t3.y){float lane=smoothstep(.2,.8,fract(p.x/5.));c=vec3(.74,.55,.34)*(.92+.1*lane)*(1.-.45*smoothstep(26.,36.,abs(p.x)));}
    else{float side=t==t3.x?p.z:p.x,row=floor((p.y-3.)/.86),seat=floor(side/.62+.5*mod(row,2.));float inside_=step(3.,p.y)*step(p.y,19.);
     float px=t*.0016,fine=smoothstep(.9,.25,px);vec3 crowd=mix(vec3(.33,.13,.13),.25+.75*vec3(g2(vec2(seat,row)),g2(vec2(row,seat+3.)),g2(vec2(seat+7.,row))),step(.34,g2(vec2(seat+1.,row+5.)))*.62*fine+.2);
     c=mix(vec3(.80,.55,.30)*(.72+.28*smoothstep(38.,20.,p.y)),crowd*.55,inside_);
     float box_=step(19.6,p.y)*step(p.y,22.4);c=mix(c,vec3(1.5,1.08,.62)*(.55+.45*step(.16,abs(fract(side/4.2)-.5)*2.)),box_);
     if(t==t3.z){float board=step(abs(p.x),11.)*step(23.5,p.y)*step(p.y,31.);c=mix(c,vec3(.10,.16,.30)+.9*vec3(.55,.75,1.)*step(.62,g2(floor(p.xy*vec2(.5,.9))))*step(abs(p.y-27.2),2.4)*step(abs(p.x),9.2),board);}
    }
    return c*mix(1.,.62,deep)*exp(-t*.0012);
   }\n`+s.fragmentShader.replace('#include <emissivemap_fragment>',`{vec3 d=normalize(pane_-cameraPosition);totalEmissiveRadiance=hall(pane_,d)*${night?'.92':'.13'};}`)
 }
 m.customProgramCacheKey=()=>'hall-glass'+night
 return m
}
