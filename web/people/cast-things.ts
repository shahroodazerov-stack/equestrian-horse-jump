// What the people of the lane carry, and what they wear when it rains (cast-passers.ts, cast-rail.ts).
import * as T from 'three'
import type {Rig} from './cast-rig'
import {clip} from '../mesh'
import {ramp} from '../grip'

const {PI,sin,cos,max,min,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export type Thing={mesh:T.Mesh,drop:()=>void}
type Part={at:readonly [number,number,number],size:readonly [number,number,number],tone:number,tilt?:number}
// Boxes and bars in one piece, each in its colour.
function carpentry(parts:readonly Part[],mat:T.MeshPhysicalMaterialParameters){
 const P:number[]=[],N:number[]=[],C:number[]=[],I:number[]=[],v=V(),c=new T.Color()
 for(const p of parts){const g=new T.BoxGeometry(...p.size),m=new T.Matrix4().makeRotationZ(p.tilt??0).setPosition(...p.at),n=P.length/3,a=g.attributes.position,b=g.attributes.normal;c.set(p.tone)
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).transformDirection(m);N.push(v.x,v.y,v.z);const w=.86+.14*sin(i*1.7+n);C.push(c.r*w,c.g*w,c.b*w)}
  for(const i of g.index!.array)I.push(n+i);g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
 const material=new T.MeshPhysicalMaterial({vertexColors:true,...mat}),mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 return {mesh,drop(){mesh.removeFromParent();g.dispose();material.dispose()}}
}
const wood=(tone:number)=>({roughness:.62,metalness:0,clearcoat:.15,clearcoatRoughness:.6,color:tone})
// ---- Flat, for under an arm. X is the length, Y the width.
// A garden chair as it stands in every park of the city, folded flat: two pairs of iron bars and slats of beech, painted once.
export const foldingChair=(iron=0x1d2b25,green=0x2f5a45)=>{const out:{at:[number,number,number],size:[number,number,number],tone:number,tilt?:number}[]=[]
 for(const y of [-1,1]){out.push({at:[0,y*.195,-.010],size:[.84,.022,.012],tone:iron},{at:[-.03,y*.178,.012],size:[.78,.022,.012],tone:iron,tilt:y*.012})}
 for(let i=0;i<6;i++)out.push({at:[-.205+i*.066,0,-.026],size:[.050,.37,.014],tone:green});for(const x of [.27,.36])out.push({at:[x,0,-.022],size:[.060,.40,.014],tone:green});out.push({at:[-.40,0,.004],size:[.018,.38,.012],tone:iron},{at:[.40,0,-.010],size:[.018,.40,.012],tone:iron})
 return carpentry(out,{roughness:.55,metalness:.10,clearcoat:.25,clearcoatRoughness:.5})}
// A plank of a fence, spare, in the colours of the show.
export const plank=()=>carpentry([...Array(5)].map((_,i)=>({at:[(i-2)*.27,0,0],size:[.27,.20,.024],tone:i%2?0x1f4f8c:0xe6e4dc} as Part)).concat([-1,1].map(q=>({at:[q*.69,0,0],size:[.030,.205,.030],tone:0x8d9499}))),{...wood(0xffffff),clearcoat:.35})
// The board that says where the horses go in, with its frame.
export const board=()=>carpentry([{at:[0,0,0],size:[.74,.40,.016],tone:0xe9e8e3},{at:[0,.205,0],size:[.78,.026,.028],tone:0x2b2e33},{at:[0,-.205,0],size:[.78,.026,.028],tone:0x2b2e33},{at:[.38,0,0],size:[.026,.43,.028],tone:0x2b2e33},{at:[-.38,0,0],size:[.026,.43,.028],tone:0x2b2e33},
 {at:[.05,.07,-.0095],size:[.46,.052,.003],tone:0xa32a22},{at:[0,-.035,-.0095],size:[.56,.020,.003],tone:0x3a3d42},{at:[-.05,-.085,-.0095],size:[.44,.020,.003],tone:0x3a3d42}],{roughness:.42,metalness:.08,clearcoat:.4,clearcoatRoughness:.35})
// The chair of a director, folded: beech crossed over beech and two lengths of canvas.
export const director=(canvas=0x22304c)=>carpentry([...[-1,1].flatMap(y=>[{at:[0,y*.20,-.016],size:[.86,.030,.022],tone:0xb98f5e,tilt:y*.05},{at:[-.04,y*.17,.012],size:[.80,.030,.022],tone:0xab8152,tilt:-y*.05}] as Part[]),{at:[.33,0,-.002],size:[.17,.42,.010],tone:canvas},{at:[-.03,0,-.004],size:[.30,.36,.014],tone:canvas},{at:[-.40,0,0],size:[.030,.44,.024],tone:0xb98f5e}],{roughness:.72,metalness:0})
// Three rungs, to reach the lamps with.
export const ladder=()=>carpentry([...[-1,1].map(y=>({at:[0,y*.17,0],size:[1.10,.036,.030],tone:0xb9bec2}) as Part),...[-.40,-.14,.12,.38].map(x=>({at:[x,0,0],size:[.046,.32,.022],tone:0xa7adb2}) as Part),{at:[.53,0,0],size:[.05,.37,.034],tone:0xc9a227},{at:[-.545,.17,0],size:[.03,.044,.038],tone:0x1c1d1f},{at:[-.545,-.17,0],size:[.03,.044,.038],tone:0x1c1d1f}],{roughness:.38,metalness:.55})
// A barrier of steel tube as it is put wherever people are to stand, on its own two feet. X along it.
export const barrier=()=>{const steel=0x9da3a7,w=2.5;return carpentry([{at:[0,1.08,0],size:[w,.036,.036],tone:steel},{at:[0,.17,0],size:[w,.030,.030],tone:steel},...[-1,1].flatMap(s=>[{at:[s*(w/2-.02),.63,0],size:[.036,.92,.036],tone:steel},{at:[s*(w/2-.35),.09,0],size:[.036,.16,.036],tone:steel},{at:[s*(w/2-.35),.018,0],size:[.05,.030,.58],tone:0x868c90}] as Part[]),...[...Array(17)].map((_,i)=>({at:[(i-8)*.142,.625,0],size:[.013,.89,.013],tone:steel}) as Part)],{roughness:.42,metalness:.65})}
// ---- In a hand. X from finger to finger, Y along them, Z out of the palm.
export const telephone=()=>carpentry([{at:[0,0,0],size:[.072,.148,.0085],tone:0x15171a},{at:[0,0,-.0047],size:[.068,.143,.0012],tone:0x05070a},{at:[-.018,.052,.0052],size:[.026,.026,.003],tone:0x2a2d31}],{roughness:.28,metalness:.35,clearcoat:.8,clearcoatRoughness:.15})
// The order of starting, folded once: numbers, and names behind them.
export const list=()=>carpentry([{at:[.045,.055,.004],size:[.205,.142,.0012],tone:0xeeece4},{at:[.045,.055,.0055],size:[.203,.140,.0008],tone:0xe2e0d8},...[...Array(11)].flatMap((_,i)=>[{at:[-.042+i*.0165,.112,.0066],size:[.0055,.012,.0006],tone:0x44474c},{at:[-.042+i*.0165,.060-.004*(i*5%4),.0066],size:[.0048,.070-.008*(i*5%4),.0006],tone:0x6d7075}] as Part[])],{roughness:.85,metalness:0})
// Things that are turned: a ring for each pair of radius and height, twelve corners round.
function turned(rings:readonly (readonly [r:number,h:number,tone:number])[],n:number,at:T.Matrix4,mat:T.MeshPhysicalMaterialParameters,more:readonly Part[]=[]):Thing{
 const P:number[]=[],C:number[]=[],I:number[]=[],c=new T.Color(),v=V()
 for(const [r,h,tone] of rings)for(let i=0;i<=n;i++){const a=i/n*2*PI;v.set(r*cos(a),h,r*sin(a)).applyMatrix4(at);P.push(v.x,v.y,v.z);c.set(tone);C.push(c.r,c.g,c.b)}
 for(let k=0;k+1<rings.length;k++)for(let i=0;i<n;i++){const o=k*(n+1)+i;I.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2)}
 const o=P.length/3;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 if(more.length){const k=carpentry(more,{}),q=k.mesh.geometry,p=q.attributes.position,N=[...g.attributes.normal.array],m=q.attributes.normal,d=q.attributes.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(at);P.push(v.x,v.y,v.z);v.fromBufferAttribute(m,i).transformDirection(at);N.push(v.x,v.y,v.z);C.push(d.getX(i),d.getY(i),d.getZ(i))}
  for(const i of q.index!.array)I.push(o+i);k.drop();g.dispose();g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)}
 const material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,...mat}),mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 return {mesh,drop(){mesh.removeFromParent();g.dispose();material.dispose()}}
}
// A cup of paper with its lid, a brown sleeve round it. In the left hand up is -X.
export const cup=()=>turned([[.0,-.052,0xe9e6dc],[.027,-.052,0xe9e6dc],[.0305,-.022,0xe9e6dc],[.0312,-.022,0x7a5636],[.0350,.022,0x7a5636],[.0342,.022,0xe9e6dc],[.0368,.046,0xe9e6dc],[.0395,.046,0x1d1e20],[.0395,.053,0x1d1e20],[.034,.060,0x1d1e20],[.0,.060,0x1d1e20]],20,new T.Matrix4().makeRotationZ(PI/2).setPosition(0,.082,.042),{roughness:.55,metalness:0})
// A bucket that hangs from the fingers by its bail.
export const bucket=(tone:number)=>turned([[.0,-.375,tone],[.105,-.375,tone],[.112,-.36,tone],[.143,-.125,tone],[.150,-.118,tone],[.150,-.106,tone],[.139,-.106,tone],[.128,-.20,0x3b2d20],[.0,-.20,0x4a3a28]],22,new T.Matrix4(),{roughness:.45,metalness:0,clearcoat:.2},
 [...Array(9)].map((_,i)=>{const a=(i+.5)/9*PI;return {at:[.144*cos(a),-.112+.112*sin(a),0],size:[.056,.0055,.0055],tone:0x9a9fa3,tilt:a+PI/2} as Part}))
// An umbrella, open: eight ribs, the cloth between them a little hollow, a crook below. Up is +X in the right hand.
export function umbrella(tone:number):Thing{
 const n=8,P:number[]=[],C:number[]=[],I:number[]=[],c=new T.Color(tone),R=.56,top=.97,m=new T.Matrix4().makeRotationZ(-PI/2),v=V(),rows=6,round=n*4
 for(let k=0;k<=rows;k++)for(let i=0;i<=round;i++){const a=i/round*2*PI,q=k/rows,rib=Math.abs(cos(a*n/2)),r=R*q*(1-.055*q*(1-rib)),h=top-.215*q**2.1-.012*(1-rib)*q*(1-q)*4+.018*(1-rib)*q**4,w=(.90+.10*rib)*(k===rows?.82:1);v.set(r*cos(a),h,r*sin(a)).applyMatrix4(m);P.push(v.x,v.y,v.z);C.push(c.r*w,c.g*w,c.b*w)}
 for(let k=0;k<rows;k++)for(let i=0;i<round;i++){const o=k*(round+1)+i;I.push(o,o+1,o+round+1,o+1,o+round+2,o+round+1)}
 const cloth=new T.BufferGeometry();cloth.setAttribute('position',new T.Float32BufferAttribute(P,3));cloth.setAttribute('color',new T.Float32BufferAttribute(C,3));cloth.setIndex(I);cloth.computeVertexNormals()
 const material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:0,clearcoat:.5,clearcoatRoughness:.3}),mesh=new T.Mesh(cloth,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 const steel=0x8f959a,stick=carpentry([{at:[.43,0,0],size:[1.12,.011,.011],tone:steel},{at:[-.09,0,0],size:[.13,.024,.024],tone:0x3a2416},{at:[top+.03,0,0],size:[.06,.009,.009],tone:steel},...[...Array(n)].map((_,i)=>({at:[top-.10,(R*.5)*cos(i/n*2*PI),(R*.5)*sin(i/n*2*PI)],size:[.004,.004,.004],tone:steel}) as Part)],{roughness:.35,metalness:.5});mesh.add(stick.mesh)
 return {mesh,drop(){stick.drop();mesh.removeFromParent();cloth.dispose();material.dispose()}}
}
// ---- Against the rain ----------------------------------------------------------------------
// The hood of what somebody wears, pulled up. It is sewn as hoods are: two sides that run from the edge round the face to a
// seam over the crown and down the back. The edge is a hem, behind it one looks into the hood. Above it goes with the head,
// below it belongs to the collar, and between them the cloth lies in folds.
export function hood(tone:T.ColorRepresentation){
 // Rows from inside, round the hem, to the seam behind; columns from the chin over the brow to the chin.
 const inner=7,hem=3,outer=15,rows=inner+hem+outer,round=44,n=(rows+1)*(round+1),P=new Float32Array(n*3),C=new Float32Array(n*3),I:number[]=[],c=new T.Color(tone),g=new T.BufferGeometry(),q=V(),r=V()
 for(let k=0;k<rows;k++)for(let i=0;i<round;i++){const o=k*(round+1)+i;I.push(o,o+round+1,o+1,o+1,o+round+1,o+round+2)}
 // Where on it a row lies, 0 the edge and 1 the seam, and how far it is off the cloth to the inside.
 const lies=Array.from({length:rows+1},(_,k)=>k<=inner?{at:.66*(1-k/inner),in:.010}:k<inner+hem?{at:[-.022,-.030][k-inner-1]??0,in:[.009,.003][k-inner-1]??0}:{at:(k-inner-hem)/outer,in:0})
 const wave=(a:number,b:number)=>sin(a*3.1+b*1.7+1)*.5+sin(a*7.3-b*4.1)*.3+sin(a*13.7+b*9.2+2)*.2
 // Rain comes from above: the crown is dark with it, and the edge of the wet runs in tongues.
 for(let k=0;k<=rows;k++)for(let i=0;i<=round;i++){const a=i/round*2-1,{at}=lies[k],high=cos(a*2.4)*(1-.75*at*abs(a)),wet=clip((high+.35*wave(a*2,at*3)-.05)/.5),w=k<=inner?.30+.25*(1-lies[k].at):(1-.48*wet)*(k<=inner+hem?.86:1)*(k>=rows-1?.80:1),o=3*(k*(round+1)+i);C[o]=c.r*w;C[o+1]=c.g*w;C[o+2]=c.b*w}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(I)
 const material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88,metalness:0,sheen:.35,sheenRoughness:.6,sheenColor:c.clone().lerp(new T.Color(1,1,1),.4)}),mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 // The cut of it, in metres from the joint of the head: it is the same at every moment.
 const cut=new Float32Array(n*3)
 for(let k=0;k<=rows;k++)for(let i=0;i<=round;i++){
  const a=i/round*2-1,t=a*2.5,{at,in:deep}=lies[k],l=abs(a),e1=sin(max(at,-.05)*PI/2),e2=cos(at*PI/2)
  // The edge: over the brow, beside the cheeks, together under the chin.
  const ox=.100-.022*l*l-.034*ramp(l,.72,1),oy=cos(t)>0?.020+.114*cos(t):.020+.210*cos(t),oz=sin(t)*(.104-.018*ramp(l,.55,1))
  // The seam: from over the brow over the crown, down behind the head and to the nape.
  const b=(74+128*l)*PI/180,sx=-.010+.142*cos(b),sy=.034+.152*sin(b)-.105*ramp(l,.62,1),low=ramp(-oy*(1-at)-sy*at,-.02,.09)
  const full=.012*sin(PI*max(0,at))*(1+.4*wave(a*2,at*2)),fold=.0055*low*sin(at*17+3*sin(a*3))+.0035*wave(a*4,at*5)*max(0,at)
  const x=ox+(sx-ox)*e1+(at<0?-at*.5:0),y=oy+(sy-oy)*(.55*at+.45*e1)+full,z=oz*max(0,e2)**.78*(1+.20*sin(PI*max(0,at)))
  q.set(x,y,z);r.set(x*.8,y-.02,z*1.2);const len=max(.02,r.length());q.addScaledVector(r,(full*.6+fold-deep)/len);cut.set([q.x,q.y,q.z],3*(k*(round+1)+i))
 }
 return {mesh,
  // `h` is how tall he is beside a grown man, `F` where the lane lies in the world.
  put(me:Rig,h:number,F:T.Matrix4){
   const s=.55+.45*h
   for(let o=0;o<n*3;o+=3){
    const x=s*cut[o],y=s*cut[o+1],z=s*cut[o+2],stays=ramp(-cut[o+1],-.02,.115);q.copy(me.skull(x,y,z));if(stays)q.lerp(me.nape(x,y,z),stays);P[o]=q.x;P[o+1]=q.y;P[o+2]=q.z
   }
   g.attributes.position.needsUpdate=true;g.computeVertexNormals();mesh.matrix.copy(F);mesh.matrixWorldNeedsUpdate=true;mesh.visible=true
  },
  drop(){mesh.removeFromParent();g.dispose();material.dispose()}}
}
// A cap for somebody whose coat has no hood: six panels, a button, and a peak that is bent over the brow.
export function cap(tone:number):ReturnType<typeof hood>{
 const P:number[]=[],C:number[]=[],I:number[]=[],c=new T.Color(tone),g=new T.BufferGeometry(),round=48,rows=9,put=(x:number,y:number,z:number,w:number)=>{P.push(x,y,z);C.push(c.r*w,c.g*w,c.b*w);return P.length/3-1}
 for(let k=0;k<=rows;k++)for(let i=0;i<=round;i++){
  const a=i/round*2*PI,v=k/rows,e=sin(v*PI/2),seam=.0022*(1-min(1,abs(sin(a*3))/.10)),front=.5+.5*cos(a);put((.113+.013*front)*e**.76*cos(a)+seam*v*cos(a)-.008,.072+(.099+.013*front)*cos(v*PI/2)**.80-.014*(1-front)*v,(.098*e**.76+seam*v)*sin(a),(1-.42*(1-v))*(1-.18*min(1,seam/.0016)))}
 for(let k=0;k<rows;k++)for(let i=0;i<round;i++){const o=k*(round+1)+i;I.push(o,o+1,o+round+1,o+1,o+round+2,o+round+1)}
 // The peak, above and below.
 const wide=16,deep=5;for(const under of [0,1]){const o=P.length/3;for(let k=0;k<=deep;k++)for(let i=0;i<=wide;i++){const a=(i/wide*2-1)*1.18,v=k/deep,out=.113+.013*(.5+.5*cos(a))+.066*v*cos(a*.95)**.55;put(out*cos(a)-.008,.075-.018*v-.030*sin(a)**2*(.25+.75*v)-under*.0032,(.098+.022*v*cos(a)**.5)*sin(a),under?.5:.72-.10*Number(k===deep))}
  for(let k=0;k<deep;k++)for(let i=0;i<wide;i++){const q=o+k*(wide+1)+i;I.push(...(under?[q,q+1,q+wide+1,q+1,q+wide+2,q+wide+1]:[q,q+wide+1,q+1,q+1,q+wide+1,q+wide+2]))}}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 const material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.80,metalness:0}),mesh=new T.Mesh(g,material),o=V(),x=V(),y=V();mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 return {mesh,put(me,h,F){const s=.55+.45*h;o.copy(me.skull(0,0,0));x.copy(me.skullward(1,0,0));y.copy(me.skullward(0,1,0));mesh.matrix.makeBasis(x.clone().multiplyScalar(s),y.clone().multiplyScalar(s),x.clone().cross(y).multiplyScalar(s)).setPosition(o).premultiply(F);mesh.matrixWorldNeedsUpdate=true;mesh.visible=true},drop(){mesh.removeFromParent();g.dispose();material.dispose()}}
}
export type Hood=ReturnType<typeof hood>
