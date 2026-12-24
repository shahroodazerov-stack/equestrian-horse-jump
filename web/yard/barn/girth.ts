// The girth goes up one hole. Two billets come out from under the flap into the
// two buckles of a short girth, and a fist pulls the front one back up over its
// buckle until the leather gives. Everything lies in the frame of the saddle, so
// it breathes with the horse.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {strap} from '../../horse/rein-strap'
import {shaped,type Build as Frame} from '../../horse/build'
import {ease} from '../loose'
import {cuffAt,cuffTo,sleeve} from './grip'
import {thing} from './things'

// Where the girth runs down the near side, in metres of the horse.
const course:[number,number,number][]=[[.292,1.28,-.338],[.300,1.225,-.335],[.315,1.12,-.312],[.335,1.03,-.258],[.348,.955,-.185],[.354,.905,-.095],[.356,.890,0]]
const line=new T.CatmullRomCurve3(course.map(([x,y,z])=>V(x,y,z)),false,'centripetal'),long=line.getLength()
export const hole=.026                    // from one hole to the next, metres
// Seconds: it takes hold, it pulls, the tongue drops, the end goes down.
export const beats={hold:.18,pull:.62,drop:.84,down:1.4}
const wide=.0125,gap=.027,buckle=.225,off=.017
export function girth(saddle:T.Object3D,world:T.Object3D,leather:string,build?:Readonly<Frame>){
 const root=new T.Group(),moving=new T.Group();root.name='Girthing';root.add(moving);saddle.add(root)
 // A round horse has the girth farther out.
 if(build){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([.335,1.03,-.258],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,-.4,-.9],3));const p=shaped(g,build,true).attributes.position;root.position.set(p.getX(0)-.335,p.getY(0)-1.03,p.getZ(0)+.258)}
 const x=V(1,0,0),along=V(),at=V(),out=V(),p=V()
 // A point so many metres down the girth, beside its middle and off the horse.
 const on=(s:number,side:number,high:number,to=V())=>{const u=clip(s/long);line.getPointAt(u,to);line.getTangentAt(u,along);out.crossVectors(along,x).multiplyScalar(-1);if(out.z>0)out.negate();return to.addScaledVector(x,side).addScaledVector(out,high)}
 const steel=new T.MeshPhysicalMaterial({color:new T.Color(.62,.60,.57),metalness:1,roughness:.24}),dark=new T.MeshStandardMaterial({color:0x050403,roughness:.9}),gone:{dispose():void}[]=[steel,dark]
 const mesh=(g:T.BufferGeometry,m:T.Material,to:T.Object3D=root)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;to.add(q);gone.push(g);return q}
 // The end of the girth: a padded piece of leather, sewn all round.
 const rows=22,end=strap(rows,leather),keeps=[0,1].map(()=>strap(2,leather)),frames=[0,1].map(()=>{const g=new T.Group(),bar=(a:T.Vector3,b:T.Vector3,r:number)=>{const q=mesh(new T.CapsuleGeometry(r,a.distanceTo(b),4,10),steel,g);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V(0,1,0),V().subVectors(b,a).normalize());return q}
  const w=.0172,h=.0145;for(const [a,b] of [[[-w,-h],[w,-h]],[[w,-h],[w,h]],[[w,h],[-w,h]],[[-w,h],[-w,-h]]])bar(V(a[0],a[1],0),V(b[0],b[1],0),.0021)
  const tongue=new T.Group(),t=mesh(new T.CapsuleGeometry(.0016,.027,4,8),steel,tongue);t.position.y=.0135;tongue.position.set(0,-h,.0005);g.add(tongue);root.add(g);return {g,tongue}})
 mesh(end.geometry,end.material);for(const k of keeps)mesh(k.geometry,k.material)
 const n=44,straps=[0,1].map(()=>strap(n,leather)),holes=[0,1].map(()=>{const m=new T.InstancedMesh(new T.CircleGeometry(.0021,12),dark,9);m.frustumCulled=false;root.add(m);gone.push(m.geometry,m);return m});for(const s of straps)mesh(s.geometry,s.material)
 const fist=thing('hand'),arm=sleeve(),hand=new T.Matrix4(),basis=new T.Matrix4();fist.matrixAutoUpdate=false;world.add(fist,arm.mesh)
 const q=new T.Quaternion(),one=V(1,1,1),cross=V(-1,0,0)
 return {
  root,hand:[fist,arm.mesh] as T.Object3D[],
  // `time` in seconds of the film. The eye is where the shoulder hangs from.
  step(time:number,eye:T.Vector3,look:T.Vector3){
   const pull=ease((time-beats.hold)/(beats.pull-beats.hold)),over=.009*Math.sin(Math.PI*clip((time-beats.pull+.10)/(beats.drop-beats.pull+.10))),strain=.0022*Math.sin(time*41)*pull*(1-ease((time-beats.pull)/.1)),lift=hole*pull+over+strain*.4,back=ease((time-beats.drop)/(beats.down-beats.drop))
   // The girth comes up as a whole.
   const top=buckle-lift;for(let i=0;i<=rows;i++){const s=top-.020+(long-top+.020)*i/rows;on(s,0,off-.004,p);const o=out.clone();end.lay(i,p,along.clone(),o,{width:.047-.012*(1-ease(i/2)),thick:.0052*(.7+.3*ease(i/2)),sewn:1})}end.done()
   for(const [k,{g,tongue}] of frames.entries()){
    const side=k?-gap+.004:gap-.004;on(top,side,off+.0065,p);g.position.copy(p);const y_=along.clone().negate(),z_=out.clone();g.quaternion.setFromRotationMatrix(basis.makeBasis(x.clone(),y_,z_).makeBasis(V().crossVectors(y_,z_),y_,z_))
    // The tongue stands off while the strap runs, and falls into the next hole.
    tongue.rotation.x=k?0:-(.95*ease((time-beats.hold)/.12)*(1-ease((time-beats.drop+.07)/.07)))*-1
    on(top+.030,side-.0195,off+.0045,p);const a=p.clone(),o=out.clone();on(top+.030,side+.0195,off+.0045,p);keeps[k].lay(0,a,x,o,{width:.0048,thick:.0014});keeps[k].lay(1,a.clone().lerp(p,.5).addScaledVector(o,.0042),x,o,{width:.0048,thick:.0014});keeps[k].lay(2,p,x,o,{width:.0048,thick:.0014});keeps[k].done()
   }
   // The hand goes up with the end of the strap and lays it down again.
   const s0=top-.052-.050*pull+.012*ease((time-beats.pull)/.2),grip=on(mix(s0,top+.072,back),gap-.004,mix(.052+.016*pull,.040,back)+.050*Math.sin(Math.PI*back),V())
   for(const [k,s] of straps.entries()){
    const side=k?-gap+.004:gap-.004,a=(d:number,h:number)=>on(d,side,h,V()),pts=k?[a(.09,.004),a(top-.06,.006),a(top-.014,off+.002),a(top,off+.0085),a(top+.014,off+.0042),a(top+.05,off+.0036),a(top+.082,off+.0034)]
     :[a(.09,.004),a(top-.06,.006),a(top-.020,off+.001),a(top-.010,off+.010),a(top-.012,off+.016).lerp(a(top+.018,off+.0085),back),grip.clone().lerp(a(top-.012,off+.016).lerp(a(top+.018,off+.0085),back),.45).addScaledVector(out,.004),grip,grip.clone().addScaledVector(V(0,1,0).lerp(V(0,-1,-.2),back),.040)]
    const c=new T.CatmullRomCurve3(pts,false,'centripetal'),span=c.getLength(),m=holes[k]
    for(let i=0;i<=n;i++){const u=i/n;c.getPoint(u,at);c.getTangent(u,along);const o=V().crossVectors(along,cross);s.lay(i,at,along,o,{width:wide*(i===n?.55:1),thick:.0017,sewn:1})}s.done()
    for(let i=0;i<9;i++){const u=clip((.035+i*hole+(k?0:lift*2)%hole)/span);c.getPointAt(u,at);c.getTangentAt(u,along);const o=V().crossVectors(along,cross).normalize();if(o.z>0)o.negate();m.setMatrixAt(i,basis.compose(at.addScaledVector(o,.0019),q.setFromUnitVectors(V(0,0,1),o),one))}m.instanceMatrix.needsUpdate=true
   }
   // The fist: thumb up, knuckles away from the horse, the arm from the shoulder.
   root.updateWorldMatrix(true,false);const g=root.localToWorld(grip.clone()),view=V().subVectors(look,eye).normalize(),right=V().crossVectors(view,V(0,1,0)).normalize(),shoulder=eye.clone().addScaledVector(right,.20).addScaledVector(view,.06).add(V(0,-.46,0))
   const fwd=V().subVectors(g,shoulder).normalize().addScaledVector(V(0,1,0),.10).normalize(),up=V(0,1,0).addScaledVector(right,-.12-.25*back).addScaledVector(view,.10+.4*back);up.addScaledVector(fwd,-up.dot(fwd)).normalize();const away=V().crossVectors(fwd,up);hand.makeBasis(fwd,up,away).setPosition(g.addScaledVector(away,.019))
   fist.matrix.copy(hand);fist.matrixWorldNeedsUpdate=true;const wrist=V(...cuffAt).applyMatrix4(hand);arm.reach(wrist,wrist.clone().lerp(shoulder,.5).add(V(0,-.09,0)).addScaledVector(right,.05),shoulder,V(...cuffTo).transformDirection(hand))
  },
  show(yes:boolean){root.visible=fist.visible=arm.mesh.visible=yes},
  dispose(){saddle.remove(root);world.remove(fist,arm.mesh);arm.mesh.geometry.dispose();for(const g of gone)g.dispose()}
 }
}
