// What people bring along to a cross-country course: dogs, chairs, shooting
// sticks, a rug with a basket, a bale of straw. All that stands within the same
// two hundred metres is one draw.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Thing} from './crowd-field'
import {parked} from './crowd-pram'

const {sin,cos,floor,max,PI,hypot}=Math
type Ring=readonly [y:number,z:number,wide:number,deep:number]
const tone=new T.Color()
function dye(g:T.BufferGeometry,colour:number|((x:number,y:number,z:number)=>number)){
 const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){tone.setHex(typeof colour==='number'?colour:colour(p.getX(i),p.getY(i),p.getZ(i)));a.set([tone.r,tone.g,tone.b],i*3)}
 g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(a,3));return g
}
// A body along a line in the plane of symmetry, or beside it: rings that follow the line.
function limb(x:number,rings:readonly Ring[],n=9){
 const pts:number[]=[],index:number[]=[],m=rings.length
 rings.forEach(([y,z,w,d],i)=>{const a=rings[max(0,i-1)],b=rings[Math.min(m-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,ty=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;for(let j=0;j<n;j++){const q=j/n*2*PI,u=cos(q)*w,v=sin(q)*d;pts.push(x+u,y+v*tz,z-v*ty)}})
 for(let i=0;i+1<m;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;index.push(a,b,c,b,d,c)}
 for(const [k,up] of [[0,1],[m-1,-1]] as const)for(let j=1;j+1<n;j++)up>0?index.push(k*n,k*n+j+1,k*n+j):index.push(k*n,k*n+j,k*n+j+1)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(index);g.computeVertexNormals();return g
}
const ball=(x:number,y:number,z:number,a:number,b:number,c:number,n=8)=>{const g=new T.SphereGeometry(1,n,Math.round(n*.75));g.scale(a,b,c);g.translate(x,y,z);return g}
const box=(x:number,y:number,z:number,w:number,h:number,d:number,tip=0)=>{const g=new T.BoxGeometry(w,h,d);if(tip)g.rotateX(tip);g.translate(x,y,z);return g}
const rod=(a:readonly number[],b:readonly number[],r:number,n=5)=>{const A=new T.Vector3(...a as [number,number,number]),B=new T.Vector3(...b as [number,number,number]),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return g}

const shade=(c:number,k:number)=>{const f=(s:number)=>Math.min(255,floor((c>>s&255)*k));return f(16)<<16|f(8)<<8|f(0)}
// On four legs, on the haunches, and a small one with patches. The collar is where the lead begins.
function dog(kind:Thing['kind'],coat:number,turn:number){
 const parts:T.BufferGeometry[]=[],small=kind==='terrier',sits=kind==='sits',patch=0x5b3a22
 const fur=(x:number,y:number,z:number)=>{const under=y<.40&&!sits&&Math.abs(x)<.10&&y>.30?.80:1,grain=1+.10*sin(x*61+y*47)*sin(z*53-y*31);return shade(small&&(z>.38&&Math.abs(x)>.016||z<.02&&z>-.22&&y>.47)?patch:coat,under*grain)}
 const skin=(g:T.BufferGeometry)=>parts.push(dye(g,fur))
 const head:Ring[]=sits?[[.52,.05,.085,.10],[.60,.09,.076,.084],[.68,.13,.066,.072],[.745,.17,.066,.066],[.762,.23,.070,.066],[.748,.285,.056,.052],[.722,.335,.038,.037],[.716,.395,.033,.030],[.717,.415,.014,.014]]
  :[[.48,.20,.090,.115],[.56,.29,.078,.09],[.64,.365,.066,.074],[.705,.42,.067,.068],[.718,.48,.071,.067],[.703,.535,.056,.053],[.676,.585,.038,.037],[.669,.645,.033,.030],[.670,.665,.014,.014]]
 if(sits){
  skin(limb(0,[[.05,-.31,.03,.03],[.10,-.28,.095,.085],[.20,-.205,.118,.125],[.32,-.105,.112,.122],[.42,-.015,.113,.128],[.50,.05,.098,.11],[.56,.08,.06,.07]],12))
  for(const x of [-.072,.072])skin(limb(x,[[.42,.085,.046,.058],[.25,.125,.032,.037],[.12,.133,.022,.026],[.035,.14,.022,.026],[.012,.158,.027,.042],[0,.165,.018,.03]]))
  for(const x of [-.098,.098]){skin(ball(x,.135,-.13,.052,.115,.145));skin(ball(x,.026,.02,.028,.026,.075))}
  skin(limb(0,[[.055,-.29,.026,.026],[.030,-.40,.021,.021],[.026,-.50,.014,.014],[.03,-.56,.005,.005]],6))
 }else{
  skin(limb(0,[[.50,-.365,.02,.02],[.50,-.345,.075,.08],[.485,-.26,.104,.112],[.468,-.10,.106,.110],[.455,.06,.118,.133],[.455,.19,.114,.145],[.468,.28,.088,.11],[.48,.33,.035,.045]],12))
  for(const x of [-.074,.074]){
   skin(limb(x,[[.44,.215,.050,.064],[.29,.215,.034,.041],[.15,.21,.022,.026],[.04,.215,.022,.025],[.014,.232,.027,.042],[0,.24,.018,.03]]))
   skin(limb(x,[[.49,-.265,.056,.092],[.35,-.245,.046,.072],[.245,-.305,.028,.037],[.155,-.355,.019,.024],[.05,-.343,.019,.023],[.014,-.325,.026,.040],[0,-.315,.018,.028]]))
  }
  skin(limb(0,small?[[.54,-.34,.018,.018],[.60,-.375,.014,.014],[.665,-.375,.006,.006]]:[[.53,-.345,.028,.028],[.485,-.43,.024,.024],[.455,-.52,.018,.018],[.47,-.60,.006,.006]],6))
 }
 // The head turns to where the horse is.
 const y0=sits?.60:.56,z0=sits?.09:.29,swing=(g:T.BufferGeometry)=>{g.translate(0,-y0,-z0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=Math.min(1,max(0,(p.getY(i)+.08)/.16))*turn,x=p.getX(i),z=p.getZ(i);p.setX(i,x*cos(k)+z*sin(k));p.setZ(i,-x*sin(k)+z*cos(k))}g.translate(0,y0,z0);g.computeVertexNormals();return g}
 const hy=sits?.762:.718,hz=sits?.23:.48
 const h=[dye(limb(0,head,11),fur),...[-1,1].map(s=>dye(ball(s*.070,hy-(small?.0:.035),hz-.055,.013,small?.036:.058,.036),(x,y,z)=>shade(small?patch:coat,.78))),dye(ball(0,hy-.036,hz+.186,.017,.014,.012,6),0x0c0b0a),...[-1,1].map(s=>dye(ball(s*.036,hy+.018,hz+.062,.010,.010,.008,6),0x0b0806))]
 for(const g of h)parts.push(swing(g))
 const collar=new T.TorusGeometry(.082,.0095,5,16);collar.rotateX(-.84);collar.scale(1,1,1.08);collar.translate(0,y0+.015,z0+.015);parts.push(dye(collar,0x5a1f1a))
 const g=mergeGeometries(parts.map(p=>p.index?p.toNonIndexed():p))!;for(const p of parts)p.dispose()
 const s=small?.56:1;g.scale(s,s,s);return {g,neck:[0,(y0+.07)*s,(z0-.04)*s] as [number,number,number]}
}
function chair(cloth:number){
 const parts:T.BufferGeometry[]=[],iron=0x25282b,c=(g:T.BufferGeometry,k:number)=>parts.push(dye(g,k))
 for(const x of [-.27,.27]){c(rod([x,0,.24],[x,.90,-.27],.011),iron);c(rod([x,0,-.25],[x,.62,.22],.011),iron);c(rod([x,.62,-.10],[x,.62,.25],.016),0x33363a)}
 c(rod([-.27,.02,.24],[.27,.02,.24],.009),iron);c(rod([-.27,.02,-.25],[.27,.02,-.25],.009),iron)
 // Cloth hangs through under whoever sits in it.
 const seat=new T.PlaneGeometry(.53,.44,8,5);seat.rotateX(-PI/2);const p=seat.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/.265;p.setY(i,.435-.045*(1-u*u))}seat.computeVertexNormals();c(seat,cloth)
 const rest=new T.PlaneGeometry(.53,.44,8,4);const q=rest.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/.265;q.setZ(i,-.035*(1-u*u))}rest.rotateX(-.50);rest.translate(0,.69,-.19);rest.computeVertexNormals();c(rest,shade(cloth,.9))
 return parts
}
export function fieldThings(list:readonly Thing[],ground:(x:number,z:number)=>number){
 const cells=new Map<string,T.BufferGeometry[]>(),m=new T.Matrix4(),root=new T.Group();root.name='What the public brought'
 // The prams of one neighbourhood in one draw, so that those behind the lens or far away cost nothing.
 const prams=new Map<string,number[][]>();for(const t of list)if(t.kind==='pram'){const k=floor(t.x/180)+','+floor(t.z/180),l=prams.get(k)??[];l.push([t.x,t.y,t.z,t.yaw]);prams.set(k,l)}
 let first:T.InstancedMesh|undefined;for(const l of prams.values()){const mesh=parked(l,first);first??=mesh;mesh.userData.far=160;root.add(mesh)}
 for(const t of list){
  if(t.kind==='pram')continue
  const k=floor(t.x/180)+','+floor(t.z/180),out=cells.get(k)??[];cells.set(k,out)
  m.makeRotationY(t.yaw).setPosition(t.x,t.y,t.z);const put=(g:T.BufferGeometry)=>{const h=g.index?g.toNonIndexed():g;h.applyMatrix4(m);out.push(h);if(h!==g)g.dispose()},part=(g:T.BufferGeometry,c:number|((x:number,y:number,z:number)=>number))=>put(dye(g,c))
  if(t.kind==='chair')for(const g of chair(t.colour))put(g)
  else if(t.kind==='stick'){part(rod([0,-.05,-.03],[0,.42,-.03],.011),0x6b6f72);part(ball(0,.43,-.03,.13,.022,.085),t.colour);part(new T.CylinderGeometry(.035,.035,.006,10).translate(0,.012,-.03),0x6b6f72)}
  else if(t.kind==='board'){part(box(0,.60,.30,.235,.008,.33,.32),0x4a3018);part(box(0,.607,.295,.21,.004,.29,.32),0xcac6ba);part(box(0,.655,.165,.10,.014,.03,.32),0x8d9296)}
  else if(t.kind==='bale'){
   const g=new T.BoxGeometry(1.02,.43,.46,12,5,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),e=.005*sin(x*37+z*51)+.005*sin(y*63+x*19);p.setXYZ(i,x*(1+e*.4),y*(1-.05*Math.abs(x))+e*.7,z*(1+e))}g.translate(0,.205,0);g.computeVertexNormals()
   part(g,(x,y,z)=>shade(t.colour,.78+.30*Math.abs(sin(x*83+y*41+z*67))*Math.abs(sin(y*97+z*29))+(y>.40?.10:0)));for(const x of [-.26,.26])part(box(x,.21,0,.010,.442,.474),0x7a5a30)
  }else if(t.kind==='rug'){
   // Wool in checks, and it lies as the ground lies.
   const g=new T.PlaneGeometry(1.75,1.35,28,22);g.rotateX(-PI/2);const line=(u:number)=>{const q=((u*3.2)%1+1)%1;return q<.10?1.45:q>.42&&q<.58?.55:1};g.translate(0,0,0)
   const h=dye(g,(x,_,z)=>shade(t.colour,.62*line(x)*line(z)+.30*(line(x)+line(z))/2)),p=h.attributes.position,s=sin(t.yaw),c=cos(t.yaw)
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,ground(t.x+x*c+z*s,t.z-x*s+z*c)-t.y+.085+.012*sin(x*7+t.x)*sin(z*9))}h.computeVertexNormals();put(h)
   part(box(.38,.20,-.22,.42,.24,.28),(x,y,z)=>shade(0x4e3820,.70+.40*Math.abs(sin(y*110)*sin((x+z)*46))));part(box(.38,.335,-.22,.44,.030,.30),0x45301b);part(rod([.20,.35,-.22],[.56,.35,-.22],.010),0x54351a)
   part(new T.CylinderGeometry(.036,.036,.25,9).translate(-.30,.18,.12),0x1f3d33);part(new T.CylinderGeometry(.05,.045,.09,10).translate(-.08,.10,.24),0xb9b2a2)
  }else{
   // They watch the horse as their people do.
   const {g,neck}=dog(t.kind,t.colour,.9*sin(t.x*3.1+t.z*1.7));g.scale(t.size,t.size,t.size);put(g)
   if(t.hand){
    const a=new T.Vector3(neck[0],neck[1],neck[2]).multiplyScalar(t.size).applyMatrix4(m),b=new T.Vector3(...t.hand),n=6,at=(i:number)=>{const u=i/n,v=a.clone().lerp(b,u);v.y-=.30*u*(1-u);return [v.x,v.y,v.z]}
    for(let i=0;i<n;i++){const s=dye(rod(at(i),at(i+1),.007,4),0x3b2416).toNonIndexed();out.push(s)}
   }
  }
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
 for(const parts of cells.values()){const g=mergeGeometries(parts)!;for(const p of parts)p.dispose();g.computeBoundingSphere();const mesh=new T.Mesh(g,material);mesh.name='What the public brought';mesh.castShadow=mesh.receiveShadow=true;mesh.userData.far=160;root.add(mesh)}
 return root
}
