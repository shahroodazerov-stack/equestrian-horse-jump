// What a rider in Paris sees when he turns round at the gate: past the lane, through the
// wall of the aisle, the other half of an indoor show. Black drapes, flight cases, a
// farrier with his forge lit, somebody selling coffee, a row of boxes put up on Tuesday,
// and at the end, behind a barrier, the next horse going over the practice fence.
// Metres from the middle of the gate, u to the right looking out, v away from the ring.
// The lane itself stays bare, 3.5 m to each side and five metres high.
// No sun gets in here. Every corner of a face takes its light from the lamps that hang in
// the room, with the shadow of the larger things, and keeps it: no lamp is drawn live.
import * as T from 'three'
import {V} from '../mesh'
import {attend,cast} from '../crowd'
import {loadPonies,ponies} from '../ponies'
import {arc,Craft,craftMaterial,iron,lamp,M,painted,type Mat,type P3} from './fences-craft'
import {artwork,pic} from './fences-paint'
import {curtain} from './palais-gate'
const {PI,sin,cos,max,min,sqrt}=Math
const black=iron(0x1d1f21,{wear:.4}),steel=M('zinc',0xa7afb1,{rough:.42,metal:.65,wear:.5}),drape=M('canvas',0x34343a,{rough:.95,wear:0}),straw=M('reed',0xcdb263,{wear:.1}),hay=M('reed',0x8d8660,{rough:1,wear:.1}),ply=(c=0xa08c70)=>M('oak',c,{rough:.7,wear:.45}),paper=M('plaster',0xf1ecdf,{rough:.9,wear:.1}),ink=M('plaster',0x24262a,{rough:.9,wear:0}),bulb=lamp(0xffd49a,2.2),tube=lamp(0xf2f0e6,1.6)
type Lamp=[u:number,h:number,v:number,power:number,r:number,g:number,b:number]
const lamps:Lamp[]=[[0,4.5,24,5,1,.80,.56],[-3.5,2.9,34.6,9,1,.76,.48],[-4.2,3.0,29.6,5,1,.88,.70],[-5.7,.95,28.9,2.4,1,.42,.12],[2.7,3.2,30.2,6,1,.78,.50],[2.7,3.2,34.0,6,1,.78,.50],[2.7,3.2,37.8,6,1,.78,.50],[-5.5,5.0,45.5,16,.96,.97,1],[5.5,5.0,45.5,16,.96,.97,1]]
type Block=[number,number,number,number,number,number]
const solid:Block[]=[]
export function backstage(root:T.Object3D,low:boolean){
 const o=new T.Group();o.name='Backstage';root.add(o);o.updateWorldMatrix(true,false)
 const k=new Craft(low,511,low?.35:.6),r=k.r;solid.length=0
 const block=(u:number,h:number,v:number,w:number,H:number,d:number)=>{solid.push([u-w/2,h-H/2,v-d/2,u+w/2,h+H/2,v+d/2])}
 // Walls, floor and ceiling in fields small enough to carry the light.
 const plane=(m:Mat,a:P3,b:P3,c:P3,n:number,q:number)=>k.skin(m,n,q,(s,t)=>[a[0]+(b[0]-a[0])*s+(c[0]-a[0])*t,a[1]+(b[1]-a[1])*s+(c[1]-a[1])*t,a[2]+(b[2]-a[2])*s+(c[2]-a[2])*t],{t:.002,back:false,scale:[Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])]})
 const W=9.5,v0=26.9,v1=51,H=5.9
 ground(k,low,W,v0,v1)
 plane(M('canvas',0x303136,{rough:.95,wear:0}),[-W,H,v0],[W,H,v0],[-W,H,v1],10,12)
 // Side cloth hangs in folds from a pipe, and never quite touches the ground.
 const hang=(u0:number,z0:number,u1:number,z1:number,top:number,n:number,m=drape)=>{const L=Math.hypot(u1-u0,z1-z0),nx=(z1-z0)/L,nz=-(u1-u0)/L,fold=(q:number,t:number)=>.60*sin(q*7.4+1.1*sin(q*1.7)+.25*t)+.40*sin(q*13.1+1.3)
  k.skin(m,n,5,(s,t)=>{const f=.085*fold(s*L,t)*(.45+.55*(1-t));return [u0+(u1-u0)*s+nx*f,.05+.02*sin(s*L*2.3)+(top-.05)*t,z0+(z1-z0)*s+nz*f]},{t:.012,back:false,scale:[L,top],shade:(s,t)=>.62+.55*max(-.6,fold(s*L,t))});k.rod(steel,[u0,top+.03,z0],[u1,top+.03,z1],.025,.025,6)}
 hang(-W+.1,v1,-W+.1,v0,H-.1,low?40:150);hang(W-.1,v0,W-.1,v1,H-.1,low?40:150);hang(W,v1-.1,-W,v1-.1,H-.1,low?30:110);hang(-W,v0+.05,-3.6,v0+.05,H-.1,low?12:38);hang(3.6,v0+.05,W,v0+.05,H-.1,low?12:38)
 // The way through the wall: drapes left and right, a curtain drawn back to one side.
 plane(M('canvas',0x2a2a2e,{rough:.95,wear:0}),[-3.5,5.08,21.2],[3.5,5.08,21.2],[-3.5,5.08,v0],4,4);hang(-3.46,v0,-3.46,21.4,5.05,low?10:36);hang(3.46,21.4,3.46,v0,5.05,low?10:36)
 curtain(k,-1,21.7,3.42,2.66,4.98,1.15,1.52,0x5e1a22,1.1);curtain(k,1,21.72,3.44,3.05,4.98,2.86,1.68,0x591820,3.4)
 k.rod(steel,[-3.45,5.0,21.7],[3.45,5.0,21.7],.03,.03,7)
 // Trusses overhead with the lamps on them, cables tied along the lower tube.
 for(const v of [32.4,40.2,46]){for(const [y,z] of [[5.5,-.17],[5.5,.17],[5.2,0]])k.rod(steel,[-W,y,v+z],[W,y,v+z],.028,.028,6);if(!low)for(let i=0;i<24;i++){const a=-W+i*.79;k.rod(steel,[a,5.5,v-.17],[a+.40,5.2,v],.011,.011,4);k.rod(steel,[a+.40,5.2,v],[a+.79,5.5,v+.17],.011,.011,4)}k.rod(black,[-W,5.14,v+.03],[W,5.13,v+.03],.018,.018,5)}
 for(const [u,h,v,p] of lamps.slice(7))k.in(u,h,v,()=>{k.box(black,0,.06,0,.46,.30,.16,{b:.01});k.box(tube,0,.05,-.085,.40,.24,.012,{b:0});k.rod(black,[0,.2,0],[0,.45,0],.02,.02,5)},{rx:p>12?-.5:0})
 k.in(-1,0,0,()=>{
 // A string of bulbs down the row of boxes, sagging between its hooks.
 for(let i=0;i<4;i++){const a=27.4+i*3.4;let last:P3=[3.75,3.55,a];for(let j=1;j<=6;j++){const t=j/6,q:P3=[3.75,3.55-.34*4*t*(1-t)*.5,a+3.4*t];k.rod(black,last,q,.007,.007,4);if(j%2){k.rod(black,q,[q[0],q[1]-.07,q[2]],.016,.016,5);k.ball(bulb,q[0],q[1]-.115,q[2],.048,8)}last=q}}
 k.box(tube,0,4.98,24,.16,.06,1.5,{b:.01});k.box(black,0,5.04,24,.24,.07,1.6,{b:.01})
 // Boxes of a travelling show: steel frames, boards below, bars above. Straw drifts out.
 for(let i=0;i<4;i++){const a=28.0+i*3.3,b=a+3.2,m=i%2?ply(0x948066):ply(),x=4.7;block((x+7.9)/2-1,1.05,b,3.2,2.1,.08);block(x-1,.62,a+.55,.06,1.24,1.0)
  k.box(m,6.3,.62,b,3.2,1.2,.05,{b:.004});k.box(steel,6.3,1.25,b,3.2,.05,.06);k.box(steel,6.3,2.12,b,3.2,.05,.06);for(let j=0;j<(low?6:14);j++)k.rod(steel,[4.85+j*.225,1.25,b],[4.85+j*.225,2.12,b],.010,.010,5);for(const z of [a,b])k.box(steel,x,1.1,z,.07,2.2,.07)
  // The front: a panel with bars, and a door on a slide with a gap for a head.
  k.box(m,x,.62,a+.62,.05,1.2,1.20,{b:.004});k.box(steel,x,1.25,a+1.6,.06,.05,3.2);k.box(steel,x,2.12,a+1.6,.06,.05,3.2);for(let j=0;j<(low?3:6);j++)k.rod(steel,[x,1.25,a+.10+j*.21],[x,2.12,a+.10+j*.21],.010,.010,5);k.box(m,x-.05,.62,a+2.2,.05,1.18,1.7,{b:.004});k.box(steel,x-.08,.62,a+1.38,.03,1.2,.05);k.box(steel,x-.08,.62,a+3.02,.03,1.2,.05);k.box(black,x-.09,1.0,a+1.55,.03,.05,.16)
  plane(straw,[x+.1,.05,b],[7.9,.05,b],[x+.1,.05,a],6,6);for(let j=0;j<(low?4:12);j++)k.box(straw,x-.1-.55*r(),.03,a+.4+2.6*r(),.20,.012,.02,{ry:r()*6,b:0})
  // A card with the name in pencil, a rug over its bar, a bucket hung on two hooks.
  k.box(paper,x-.032,1.02,a+.62,.012,.24,.34,{b:0});k.box(ink,x-.040,1.06,a+.62,.004,.045,.24,{b:0});for(let j=0;j<2;j++)k.box(ink,x-.040,.985-j*.045,a+.60+j*.02,.004,.014,.22-.06*j,{b:0});
  const c=[0x1f3a5c,0x5c2a2e,0xb5a47c,0x2c4b3a][i];if(i!==2){k.rod(black,[x-.13,.96-.0,a+.10],[x-.13,.96,a+1.15],.014,.014,5);k.skin(M('canvas',c,{rough:.95,wear:.25}),7,6,(s,t)=>[x-.15-.045*(1+sin(s*9+t*2))*t,.97-.62*t,a+.16+.92*s],{t:.022});k.skin(M('canvas',0xe6ddc4,{rough:.95}),7,1,(s,t)=>[x-.162-.045*(1+sin(s*9+2*(.92+.08*t)))*.95,.97-.62*(.92+.07*t),a+.16+.92*s],{t:.024})}
  pail(k,x-.24,a+1.30+.9*(i%2),[0x2f6fa8,0x2b2f33,0xb93a35,0x3d8a55][i]);if(i%2===0)netOf(k,x-.22,1.55,a+3.05)}
 })
 // The farrier: van trays, a gas forge, an anvil on its stand, shoes on a rail.
 k.box(M('rust',0x272523,{rough:.95}),-4.9,.03,29.2,2.6,.022,2.4,{b:0});k.turn(black,[[.20,0],[.17,.03],[.07,.40],[.13,.55],[.13,.58]],-4.2,0,29.4,{n:10});k.box(iron(0x50555a,{wear:.9}),-4.2,.72,29.4,.44,.10,.13,{b:.012});k.box(iron(0x50555a,{wear:.9}),-4.2,.62,29.4,.22,.12,.09,{b:.01});k.turn(iron(0x50555a,{wear:.9}),[[.055,0],[.045,.12],[.012,.26],[0,.27]],-4.42,.72,29.4,{n:9,rz:PI/2})
 k.box(steel,-5.7,.78,28.9,.52,.36,.40,{b:.02});k.box(lamp(0xff7a24,2.6),-5.43,.77,28.9,.012,.14,.24,{b:0});for(const s of [-1,1])for(const e of [-1,1])k.rod(black,[-5.7+s*.2,0,28.9+e*.15],[-5.7+s*.2,.62,28.9+e*.15],.013,.013,5);k.turn(painted(0x2f6a8a,{wear:.5}),[[.15,0],[.16,.03],[.16,.42],[.08,.52],[.05,.60],[0,.60]],-6.2,0,29.3,{n:12});for(let i=0;i<3;i++)k.box(painted([0x57302a,0x57302a,0x3f4a50][i],{wear:.7}),-5.5,.18+i*.24,30.4,.95-.0*i,.22,.46,{b:.012,ry:.03*i});block(-5.5,.4,30.4,.95,.75,.46)
 k.rod(black,[-5.0,1.62,28.3],[-3.9,1.62,28.3],.014,.014,6);for(const u of [-5.0,-3.9])k.rod(black,[u,0,28.3],[u,1.64,28.3],.018,.018,6);for(let i=0;i<9;i++)k.in(-4.9+i*.12,1.54,28.3,()=>k.bar(iron(0x7a7f83,{wear:.7}),arc(0,0,.062,.075,PI*.82,PI*2.18,11).map(([a,b])=>[a,b] as [number,number]),0,.022,.010),{ry:PI/2-.35+.05*(i%3)})
 // Coffee: a counter on trestles, the machine, cups in towers, a slate, a striped front.
 const cu=-3.9,cv=35;k.box(ply(0xb09a7a),cu,1.02,cv,.66,.05,2.5);k.skin(M('canvas',0x2a4a3e,{rough:.95,wear:.2}),16,1,(s,t)=>[cu+.32+.016*sin(s*40),.05+.94*t,cv+1.22-2.44*s],{t:.012});k.box(M('canvas',0xe9dfc6),cu+.345,.90,cv,.012,.12,2.44,{b:0});block(cu,.55,cv,.66,1.0,2.5)
 k.box(steel,cu-.05,1.27,cv-.5,.44,.40,.72,{b:.03});k.box(black,cu+.16,1.16,cv-.5,.10,.05,.60);for(const s of [-1,1])k.rod(black,[cu+.18,1.24,cv-.5+s*.18],[cu+.34,1.20,cv-.5+s*.18],.014,.018,6);for(let i=0;i<6;i++)k.turn(paper,[[.030,0],[.04,.02+.05*(1+i%3)],[.036,.02+.05*(1+i%3)]],cu+.10-.09*(i%2),1.05,cv+.1+i*.10,{n:9});k.turn(M('glaze',0xe6e0cf),[[.09,0],[.12,.10],[.14,.28],[.10,.30]],cu,1.05,cv+.95,{n:12});for(let i=0;i<7;i++)k.ball(M('oak',0xb87a3c,{wear:0}),cu+.05*cos(i*2),1.36+.02*(i%2),cv+.95+.07*sin(i*2),[.05,.03,.07],7)
 for(const s of [-1,1])for(const e of [-1,1])k.rod(steel,[cu+s*.75,0,cv+e*1.45],[cu+s*.75,2.35,cv+e*1.45],.022,.022,6);k.skin(M('canvas',0x33475a,{rough:.9,wear:.2}),8,8,(s,t)=>[cu-.85+1.7*s,2.42+.55*(1-Math.abs(2*s-1)),cv-1.55+3.1*t],{t:.012});for(let i=0;i<10;i++)k.box(M('canvas',i%2?0x33475a:0xe9dfc6),cu+.86,2.31,cv-1.4+i*.31,.012,.24,.31,{b:0});k.ball(bulb,cu+.2,2.28,cv-.4,.07,9);k.rod(black,[cu+.2,2.33,cv-.4],[cu+.2,2.8,cv-.4],.007,.007,4)
 k.in(-2.75,0,36.9,()=>{k.box(ply(0x4a3626),0,.46,.1,.62,.92,.03,{rx:-.18});k.box(M('plaster',0x1c211f,{rough:.95}),0,.50,.12,.54,.74,.02,{rx:-.18});for(let i=0;i<5;i++)k.box(M('plaster',0xe9e6da),-.05+.03*(i%2),.72-i*.10,.155-(.72-i*.10)*.0+.015*i,.34-.05*(i%3),.016,.004,{rx:-.18,b:0})},{ry:PI*.80})
 // Flight cases, one left open; the starting list on its easel where everyone passes.
 const box=(u:number,h:number,v:number,w:number,H_:number,d:number,c:number,ry=0)=>{block(u,h+H_/2,v,w,H_,d);k.in(u,h,v,()=>{k.box(painted(c,{rough:.6,wear:.6}),0,H_/2,0,w,H_,d,{b:.004});for(const s of [-1,1])for(const e of [-1,1]){k.box(steel,s*w/2,H_/2,e*d/2,.034,H_+.01,.034,{b:0});k.box(steel,0,s>0?H_:0,e*d/2,w,.03,.034,{b:0});k.box(steel,s*w/2,e>0?H_:0,0,.034,.03,d,{b:0})}for(const s of [-1,1])k.box(steel,s*w*.27,H_*.62,-d/2-.012,.10,.12,.014,{b:0});k.box(paper,-w*.2,H_*.3,-d/2-.008,.20,.10,.004,{b:0})},{ry})}
 box(2.72,.12,23.1,.95,.62,.62,0x26292c,.04);box(2.76,.77,23.1,.82,.44,.56,0x2f3a46,-.07);box(2.70,.12,24.3,.95,.80,.62,0x26292c,-.03);box(2.82,.95,24.2,.60,.36,.52,0x6a2b2a,.12);box(-6.6,.12,38.6,1.2,.95,.62,0x26292c,.2);box(-6.5,1.1,38.6,1.0,.5,.6,0x2c4438,.1);for(const [u,v] of [[2.35,22.9],[3.1,22.9],[2.35,24.1],[3.08,24.1]])k.ball(black,u,.06,v,.06,7)
 for(let i=0;i<4;i++)k.in(2.74,1.24+i*.022,23.1,()=>k.bar(black,arc(0,0,.20-.012*i,.18,0,2*PI,14).slice(0,-1),0,.020,0,true),{rx:PI/2})
 k.in(-2.55,0,28.3,()=>{for(const s of [-1,1])k.rod(ply(),[s*.36,0,.12],[s*.05,1.78,-.06],.018,.016,6);k.rod(ply(),[0,0,-.52],[0,1.74,-.08],.018,.016,6);k.box(ply(),0,.80,.06,.74,.035,.06);k.box(ply(0x8d7a60),0,1.24,-.01,.70,.92,.02,{rx:-.09});k.in(0,1.24,.004,()=>k.face(M('paint',0xffffff,{art:pic(5,'order'),rough:.8,wear:.1}),0,0,0,.60,.80,{rz:.01}),{rx:-.09});k.box(steel,0,1.64,.046,.20,.03,.02,{b:.004})},{ry:.35})
 // The barrier, and the fence behind it that is put up a hole after every jump.
 for(let i=0;i<7;i++)k.in(-8.0+i*2.62,0,41.2+.06*(i%2),()=>{const m=steel;for(const s of [-1,1])k.rod(m,[s*1.22,.02,0],[s*1.22,1.1,0],.020,.020,6);k.rod(m,[-1.22,1.1,0],[1.22,1.1,0],.020,.020,6);k.rod(m,[-1.22,.20,0],[1.22,.20,0],.018,.018,6);for(let j=0;j<(low?6:15);j++)k.rod(m,[-1.14+j*.163,.20,0],[-1.14+j*.163,1.1,0],.008,.008,4);for(const s of [-1,1])k.box(m,s*.95,.02,0,.05,.03,.56)},{ry:.03*(i%3-1)})
 k.in(1.0,.03,45.2,()=>{for(const s of [-1,1]){k.box(painted(0xe6e2d6,{wear:.9}),s*1.85,.82,0,.09,1.64,.09);k.box(painted(0x7a2f2c,{wear:.8}),s*1.85,.05,0,.12,.09,.9);k.beam(painted(0xe6e2d6,{wear:.9}),[s*1.85,.9],[s*1.45,.08],0,.05,.05)}
  banded(k,[-1.8,.30,-.07],[1.8,.98,-.07],painted(0xb3322c,{wear:.7}),painted(0xf1ede1,{wear:.7}),7);banded(k,[-1.8,.98,.0],[1.8,.30,.0],painted(0xb3322c,{wear:.7}),painted(0xf1ede1,{wear:.7}),7);banded(k,[-1.8,.05,-.45],[1.8,.05,-.38],painted(0xf1ede1,{wear:.8}),painted(0x2a4a3e,{wear:.7}),7)},{ry:.12})
 // Over the arm of each groom a cooler, folded once, the lining to the outside.
 for(const [u,v,yaw,c] of [[-2.5,31.6,2.2,0x274a6e],[2.2,32.2,-1.9,0x5c2a2e]] as const)k.in(u,0,v,()=>{for(const [q,t0,col] of [[.0,.62,c],[.03,.50,0xd9cda8]] as const)k.skin(M('canvas',col,{rough:.95,wear:.1}),7,6,(s,t)=>[.17+(s-.5)*.44*(1+.10*t)+.012*sin(t*5+s*9),1.12-t0*t+.03*sin(PI*s),.24+q+.03*sin(s*8+t*2)*(.3+t)],{t:.02});k.skin(M('canvas',c,{rough:.95}),7,2,(s,t)=>[.17+(s-.5)*.44,1.12+.03*sin(PI*s)+.02*sin(PI*t),.05+.20*t],{t:.02})},{ry:yaw})
 light(k,low)
 const base=craftMaterial(5,low,false,()=>artwork(5,low)),m=base.clone(),made=base.onBeforeCompile,key_=base.customProgramCacheKey.call(base);m.onBeforeCompile=(s,g)=>{made.call(base,s,g);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;reflectedLight.indirectSpecular*=.22;')};m.customProgramCacheKey=()=>key_+'indoors'
 const mesh=k.build(m,false);mesh.name='Behind the scenes';mesh.castShadow=mesh.receiveShadow=false;o.add(mesh)
 // Who is about: two grooms with coolers over the arm, the farrier, a queue of one.
 const at=(u:number,v:number,yaw:number,who:number,phase:number)=>attend(o,V(u,.02,v),yaw,{who,phase,stand:true,shade:.62})
 at(-2.5,31.6,2.2,cast.crew[0],1.3);at(2.2,32.2,-1.9,cast.crew[1],4.1);at(-4.8,35.1,PI/2,cast.steward[1],2.2);at(-2.5,34.3,-PI/2,cast.official[1],5.0);at(-4.6,28.6,.9,9,3.2)
 if(typeof window!=='undefined')loadPonies().then(()=>{if(!o.parent)return
  const f=o.matrixWorld,P=(u:number,v:number,yaw:number,coat:number)=>{const p=V(u,.03,v).applyMatrix4(f);return {x:p.x,y:p.y,z:p.z,yaw,coat,gait:'stand' as const}},before=new Set(sceneOf(o).children)
  ponies(sceneOf(o),[P(4.5,30.35,-PI/2,.2),P(4.6,36.9,-PI/2-.15,.8),P(5.2,33.4,2.6,.5),P(-2.2,46.6,.5,.35)]);for(const q of sceneOf(o).children)if(!before.has(q)&&q instanceof T.Mesh){const h=q.material as T.MeshStandardMaterial,old=h.onBeforeCompile;h.onBeforeCompile=(s,g)=>{old.call(h,s,g);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=0.;reflectedLight.indirectDiffuse*=vec3(1.0,.80,.58);reflectedLight.indirectSpecular*=.3;')};h.customProgramCacheKey=()=>'ponies-indoors';q.castShadow=false}
 }).catch(()=>{})
 return o
}
// Rubber mats, and the sand that comes over on every hoof: thick in the middle of the way,
// thin at the sides, and deep behind the barrier where they jump.
function ground(k:Craft,low:boolean,W:number,v0:number,v1:number){
 const m=M('plaster',0xffffff,{rough:.97,wear:.2,size:1.1}),wave=(u:number,v:number)=>.5+.5*sin(u*2.1+1.7*sin(v*.9))*sin(v*1.3+1.1*sin(u*1.7))
 for(const [a,b,c,d,n,q] of [[-3.5,3.5,21.2,v0,low?8:16,low?6:14],[-W,W,v0,v1,low?22:44,low?26:52]] as const){
  const from=k.pos.length/3;k.skin(m,n,q,(s,t)=>[a+(b-a)*s,.012,d+(c-d)*t],{t:.002,back:false,scale:[b-a,d-c]})
  for(let i=from;i<k.pos.length/3;i++){const u=k.pos[3*i],v=k.pos[3*i+2],way=Math.exp(-((u-.25*sin(v*.35))**2)/(2.6+1.2*sin(v*.6))),deep=max(min(1,max(0,(v-40.6)/1.1)),min(1,1.15*Math.exp(-((v-21)/4.6)))),j=min(1,max(0,Math.max(deep,way*(.35+1.0*wave(u,v))))),tile=.92+.16*((Math.floor(u/1.2)+Math.floor(v/1.8))&1)
   for(const [c_,x,y] of [[0,.045,.47],[1,.044,.36],[2,.043,.22]])k.col[3*i+c_]=x*tile*(1-j)+y*j*(.86+.2*wave(v*2,u*3))}}
}
const banded=(k:Craft,a:P3,b:P3,m:Mat,q:Mat,n:number)=>{const at=(t:number)=>a.map((v,i)=>v+(b[i]-v)*t) as P3;for(let i=0;i<n;i++)k.rod(i%2?q:m,at(i/n),at((i+1)/n),.05,.05,10)}
const sceneOf=(o:T.Object3D):T.Object3D=>{while(o.parent)o=o.parent;return o}
const pail=(k:Craft,u:number,v:number,c:number)=>k.turn(M('glaze',c,{rough:.5,wear:.35}),[[.12,.0],[.13,.01],[.165,.29],[.175,.30],[.155,.30],[.13,.05],[0,.05]],u,.01,v,{n:14})
// Hay in a net is never round: it hangs in a bag, flat against the wall, and pulls out in wisps.
const netOf=(k:Craft,u:number,h:number,v:number)=>{const f=(a:number,t:number)=>(1+.13*sin(a*3+t*7)+.08*sin(a*7-t*11))*sin(PI*min(1,.10+t*.86))**.62;k.skin(hay,14,9,(s,t)=>{const a=-2*PI*s;return [u+.15*cos(a)*f(a,t),h-.40+.78*(1-t)*.98,v+.23*sin(a)*f(a,t)]},{t:.004,back:false});for(let i=0;i<20;i++){const a=i*2.4,t=.12+.76*((i*.618)%1);k.box(hay,u+.15*cos(a)*f(a,t),h-.40+.78*(1-t),v+.23*sin(a)*f(a,t),.15,.006,.008,{ry:-a+.5*sin(i),rz:.7*sin(i*3),b:0})}for(let i=0;i<7;i++){const a=i*PI*2/7,at=(t:number):P3=>[u+.158*cos(a+t*1.5)*f(a+t*1.5,t),h-.40+.78*(1-t),v+.238*sin(a+t*1.5)*f(a+t*1.5,t)];for(let j=0;j<5;j++)k.rod(M('canvas',0x3a6a96),at(j/5),at((j+1)/5),.005,.005,4)}k.rod(M('canvas',0x24425f),[u,h+.35,v],[u+.1,h+.62,v],.008,.008,4)}
// How much of each lamp gets to a corner of a face.
function light(k:Craft,low:boolean){
 const {pos,nor,col,surf}=k,n=pos.length/3
 for(let i=0;i<n;i++){
  if(surf[4*i+3]>0)continue
  const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2],a=nor[3*i],b=nor[3*i+1],c=nor[3*i+2],near=min(1,.45+y*.9)
  let R=.17*near,G=.16*near,B=.16*near
  if(z<27){const t=max(0,(27-z)/6);R+=.20*t;G+=.20*t;B+=.20*t}
  // The day of the hall falls in between the curtains: a bright field on the floor that
  // widens and dies away, and an edge of light on all that looks that way.
  const e=max(0,z-21),open=1.55+.20*e,side=min(1,max(0,(open-Math.abs(x+.5))/(.35+.13*e)+.5)),day=side*Math.exp(-((e/8.5)**1.5))
  if(y<.2){R+=7*day;G+=6.7*day;B+=6.1*day}else if(c<0){const q=-c*(.25+.75*side)*Math.exp(-e/9)*1.1;R+=q;G+=.96*q;B+=.86*q}
  for(const [u,h,v,p,r,g,q] of lamps){
   const dx=u-x,dy=h-y,dz=v-z,d2=dx*dx+dy*dy+dz*dz,d=sqrt(d2);if(d>13)continue
   // Cloth and boards throw light back, so nothing turns quite black behind the edge.
   let s=2.9*p*max(0,.20+.80*(a*dx+b*dy+c*dz)/d)/(d2+.55);if(s<.004)continue
   if(!low&&shut(x+a*.03,y+b*.03,z+c*.03,u,h,v))s*=.16
   R+=s*r;G+=s*g;B+=s*q
  }
  const most=y<.2?8:2.6;col[3*i]*=min(most,R);col[3*i+1]*=min(most,G);col[3*i+2]*=min(most,B)
 }
}
const shut=(x:number,y:number,z:number,u:number,h:number,v:number)=>{
 const D=[u-x,h-y,v-z],O=[x,y,z]
 for(const b of solid){let t0=.02,t1=.97,hit=true;for(let j=0;j<3;j++){const inv=1/(D[j]||1e-9),p=(b[j]-O[j])*inv,q=(b[j+3]-O[j])*inv;t0=max(t0,min(p,q));t1=min(t1,max(p,q));if(t0>=t1){hit=false;break}}if(hit)return true}
 return false
}
// The way out through whatever the hall has put behind its aisle by then. Every value a
// corner carries is kept, so the paint of what is left does not change.
export function pierce(sc:T.Object3D,entry:number){
 const hole=new T.Box3(V(entry-3.5,-.3,81.3),V(entry+3.5,5.1,88.9)),planes:[number,number,number][]=[[0,1,hole.min.x],[0,-1,hole.max.x],[1,1,hole.min.y],[1,-1,hole.max.y],[2,1,hole.min.z],[2,-1,hole.max.z]],bounds=new T.Box3()
 sc.updateMatrixWorld(true)
 for(const root of sc.children)if(root.name==='Grand Palais'&&!root.userData.pierced){root.userData.pierced=true;root.traverse(o=>{
  if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh)return
  const g=o.geometry as T.BufferGeometry,p=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();if(!bounds.copy(g.boundingBox!).applyMatrix4(o.matrixWorld).intersectsBox(hole))return
  const names=Object.keys(g.attributes),size=names.map(n=>g.attributes[n].itemSize),back=o.matrixWorld.clone().invert(),n=p.count,idx=g.index?Array.from(g.index.array):Array.from({length:n},(_,i)=>i),out:number[]=[],more:number[][]=names.map(()=>[]),q=V(),tri=new T.Triangle();let extra=0
  type Corner={at:[number,number,number],v:number[][],i:number}
  const corner=(i:number):Corner=>{q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);return {at:[q.x,q.y,q.z],i,v:names.map((m,j)=>{const a=g.attributes[m];return Array.from({length:size[j]},(_,c)=>a.getComponent(i,c))})}}
  const put=(c:Corner)=>{if(c.i>=0)return c.i;names.forEach((m,j)=>{if(m==='position'){q.set(...c.at).applyMatrix4(back);more[j].push(q.x,q.y,q.z)}else more[j].push(...c.v[j])});return n+extra++}
  let cut=0
  for(let t=0;t<idx.length;t+=3){
   tri.setFromAttributeAndIndices(p,idx[t],idx[t+1],idx[t+2]);for(const v of [tri.a,tri.b,tri.c])v.applyMatrix4(o.matrixWorld);if(!hole.intersectsTriangle(tri)){out.push(idx[t],idx[t+1],idx[t+2]);continue}
   cut++;let inside=[corner(idx[t]),corner(idx[t+1]),corner(idx[t+2])]
   for(const [axis,s,d] of planes){const keep:Corner[]=[],away:Corner[]=[];for(let j=0;j<inside.length;j++){const a=inside[j],b=inside[(j+1)%inside.length],f=s*(a.at[axis]-d),h=s*(b.at[axis]-d);(f<0?away:keep).push(a);if((f<0)!==(h<0)){const u=f/(f-h),c:Corner={i:-1,at:[0,1,2].map(k=>a.at[k]+(b.at[k]-a.at[k])*u) as [number,number,number],v:a.v.map((w,k)=>w.map((x,l)=>x+(b.v[k][l]-x)*u))};keep.push(c);away.push({...c})}}
    for(let j=2;j<away.length;j++){const [A,B,C]=[away[0],away[j-1],away[j]];if(new T.Triangle(V(...A.at),V(...B.at),V(...C.at)).getArea()>1e-6)out.push(put(A),put(B),put(C))}
    inside=keep;if(inside.length<3)break}
  }
  if(!cut)return
  const fresh=new T.BufferGeometry();names.forEach((m,j)=>{const a=g.attributes[m] as T.BufferAttribute,K=a.array.constructor as Float32ArrayConstructor,all=new K(a.array.length+more[j].length);all.set(a.array as Float32Array);if(a.normalized)for(let i=0;i<more[j].length;i++)all[a.array.length+i]=T.MathUtils.normalize(more[j][i],all);else all.set(more[j],a.array.length);fresh.setAttribute(m,new T.BufferAttribute(all,size[j],a.normalized))})
  fresh.setIndex(out);fresh.userData=g.userData;o.geometry=fresh
 })}
}
