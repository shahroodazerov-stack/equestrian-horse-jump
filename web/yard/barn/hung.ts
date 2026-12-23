// What hangs beside the box: the headcollar with its rope on the hook, a body
// brush by its strap, a bucket, and the slate on which a groom writes for the
// next one. On a tall narrow screen all of it hangs on the door instead,
// the brush so low that a head over the door does not hide it.
import * as T from 'three'
import {V} from '../../mesh'
import type {Hung} from '../../../content/yard/box'
import type {Box} from './door'
import {lay} from './rope'
import {made,thing} from './things'
import {chalk,size,type Chalk} from './chalk'

const {PI}=Math
// To the right of the middle of the door, height, metres out. For the brush
// and the bucket this is the nail, for the slate its middle.
const wide={lead:[1.06,2.04,.055],groom:[.98,1.085,.018],feed:[1.50,1.135,.020],slate:[1.575,1.735,.030]},tall={lead:[-.40,1.10,.052],groom:[.02,.88,.040],feed:[.40,1.10,.040],slate:[1.30,1.735,.030]}
const nail=(long:number)=>{const c=new T.CatmullRomCurve3([V(0,0,-.012),V(0,-.002,long*.55),V(0,.004,long),V(0,.022,long+.006)]);return made(new T.TubeGeometry(c,18,.0042,9),'iron',.8)}
export type Hanging=ReturnType<typeof hang>
export function hang(b:Box,narrow:boolean,leather:string,without?:Hung){
 const root=new T.Group(),at=narrow?tall:wide,own:T.BufferGeometry[]=[],put=(g:T.Object3D,p:readonly number[])=>{g.position.set(p[0],p[1],p[2]);root.add(g);return g},mine=(m:T.Mesh)=>{own.push(m.geometry);return m},let_:(()=>void)[]=[]
 b.root.add(root)
 // The brush hangs by its strap with the bristles to the wall.
 if(without!=='groom'){
  put(mine(nail(.045)),at.groom);const g=thing('body',leather),turn=new T.Group();g.rotation.set(PI/2,0,0);g.position.set(0,-.108,.020);turn.rotation.z=PI/2-.10;g.position.set(-.10,-.0,.026);turn.add(g);put(turn,[at.groom[0],at.groom[1],at.groom[2]+.006])
 }
 if(without!=='feed'){
  put(mine(nail(.05)),at.feed);const g=thing('bucket');g.rotation.set(-.075,.5,0);const h=new T.Group();
  // The handle is up when it hangs, and the bucket leans on the boards.
  g.position.set(0,-.385,.158);h.add(g);put(h,at.feed)
  const c=new T.CatmullRomCurve3([V(-.148,-.150,.15),V(-.135,-.060,.105),V(-.06,.002,.050),V(0,.012,.040),V(.06,.002,.050),V(.135,-.060,.105),V(.148,-.150,.15)]);h.add(mine(made(new T.TubeGeometry(c,40,.0042,9),'iron',.7)))
 }
 if(without!=='lead'){
  // It keeps the shape of the head that it was on yesterday.
  put(mine(nail(.05)),at.lead);const g=thing('collar',leather),h=new T.Group();h.rotation.set(0,PI/2,0);const r=new T.Group();r.rotation.z=-.95;g.position.set(-1.085,-2.07,0);r.scale.set(.96,1,.55);r.add(g);h.add(r);put(h,[at.lead[0],at.lead[1]+.012,at.lead[2]+.030])
  root.updateMatrixWorld(true)
  // The rope in three loops, and its end.
  const rope=lay(b.root),x=at.lead[0]+.045,y=at.lead[1],z=at.lead[2]+.075;rope.set(V(x-.055,y+.004,z-.02),V(x-.012,y+.012,z),V(x+.010,y-.012,z+.006),1.05,V(.03,0,.01));let_.push(()=>rope.dispose())
 }
 // The slate.
 const board=new T.Group(),[w,h]=size,t=.020,f=.034
 for(const [x,y,a,c] of [[0,h/2+f/2,w+2*f,f],[0,-h/2-f/2,w+2*f,f],[-w/2-f/2,0,f,h],[w/2+f/2,0,f,h]])board.add(Object.assign(mine(made(new T.BoxGeometry(a,c,t,1,1,1),'wood',.5)),{}).translateX(x).translateY(y))
 const face:Chalk=chalk();const plate=new T.Mesh(new T.PlaneGeometry(w,h),face.material);own.push(plate.geometry);plate.position.z=.004;plate.receiveShadow=true;board.add(plate)
 put(board,at.slate);board.rotation.z=.012
 root.updateMatrixWorld(true)
 const middle={groom:V(at.groom[0]+.0,at.groom[1]-.11,at.groom[2]+.03),feed:V(at.feed[0],at.feed[1]-.24,at.feed[2]+.16),lead:V(at.lead[0]+.01,at.lead[1]-.26,at.lead[2]+.06)}
 const half={groom:[.09,.15],feed:[.18,.24],lead:[.15,.30]} as Record<Hung,[number,number]>
 return {
  write:face.write,
  middle:(k:Hung)=>b.root.localToWorld(middle[k].clone()),half,
  slate:()=>b.root.localToWorld(V(...at.slate as [number,number,number])),
  // Seen from straight in front, so near that the slate fills the picture.
  reading(aspect:number){const fov=30,tan=Math.tan(fov*PI/360),need=Math.max((h/2+.055)/tan,(w/2+.050)/tan/aspect);return {from:b.root.localToWorld(V(at.slate[0]-.10*need,at.slate[1]+.03,need+at.slate[2])),to:b.root.localToWorld(V(...at.slate as [number,number,number])),fov,open:.0015,bright:1.5}},
  dispose(){b.root.remove(root);for(const g of own)g.dispose();for(const f of let_)f();face.dispose()}
 }
}
