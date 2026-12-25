// The people of the lane in any ring that has them, met from the saddle of a real ride in: the pair comes down the long way,
// and lenses look at it from in front, from behind or from wherever is asked. tools/shoot/cast-way.mjs asks.
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {entryOf} from '../../web/arena/entry'
import {fetchThree} from '../../web/people/cast-rail'
import {rings} from '../../web/people/cast-passers'
import {fetchGivers} from '../../web/people/givers'
import {coreOf,newest,openCores} from '../../web/riding-core'
import {RideIn} from '../../web/show/ride-in'
import {travel} from '../../web/travel'
import {presets} from '../../web/view/presets'
// `on` whom, seen from `from`: metres ahead of them along the lane, metres towards its middle, metres up. Or the lenses of the game.
export type Shot={name:string,t:number,lens?:'before'|'behind',on?:'groom'|'steward'|'president'|'rail',from?:[number,number,number],fov?:number,up?:number}
const {sin,cos,hypot}=Math
export async function lane(site:number,shots:Shot[],rain:number){
 const view=(window as any).view,canvas=view.r.domElement as HTMLCanvasElement,out:Record<string,string>={},ring=rings[site]
 await openCores();await Promise.all([fetchGivers(),fetchThree()])
 const c:Course={...coursesAt(site).map(c=>visit(c,site,0,stops[site].sand,false,false)).find(c=>(c.mode===0||c.mode===3)&&!c.land)!,conditions:{seed:0,hour:15,cloud:rain?.9:.25,rain,wet:rain?.7:0,mist:0,wind:[2,1]} as never},v=newest(0)
 await travel(c);view.prepare(c,0,false,true,false,presets.cinematic);view.resize(1);view.optics.still=true
 const w=new RideIn(coreOf(v),c,0,v,undefined,14),eye=new T.PerspectiveCamera(30,1,.04,1800),gate=entryOf(c)
 const through=(at:number[],to:number[],fov:number)=>{eye.aspect=innerWidth/innerHeight;eye.fov=fov;eye.position.set(at[0],at[1],at[2]);eye.lookAt(to[0],to[1],to[2]);eye.updateProjectionMatrix();eye.updateMatrixWorld();view.lend(eye,{focus:hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]),aperture:.008,travel:undefined})}
 const draw=()=>{const s=w.sample(1);view.draw(s,1/60,s[0]/120,0,false,6.1,47,0,0,Infinity,false,false,1,w.run.leanAt(s),w.run.lookAt(s),v,w.run.travelAt(s),w.run.shoesAt(s));return s}
 const aim=(q:Shot)=>{
  const s=w.sample(1),a=s[3],x=sin(a),z=-cos(a)
  if(q.lens==='before'){through([s[1]+x*5-z*.6,1.62,-s[2]+z*5+x*.6],[s[1]+x*.7,1.75,-s[2]+z*.7],q.fov??38);return}
  if(q.lens==='behind'||!q.on){through([s[1]-x*4.4,2.1,-s[2]-z*4.4],[s[1]+x*10,1.4,-s[2]+z*10],q.fov??47);return}
  const [px,pz]=q.on==='rail'?[ring.rail.x,ring.rail.z]:[ring[q.on][0],ring[q.on][1]*2.1],f=q.from??[2.4,1.2,1.6],in_=pz<0?1:-1
  through([gate+pz+in_*f[1],f[2],60-px-f[0]],[gate+pz,q.up??1.25,60-px],q.fov??40)
 }
 let at=0;aim(shots[0]);draw()
 for(const q of shots){
  while(at<q.t*120){const n=Math.min(150,q.t*120-at);for(let i=0;i<n;i++)w.tick(()=>{});at+=n;aim(q);draw()}
  aim(q);view.reset();for(let i=0;i<Number((window as any).wayFrames??3);i++)draw();out[q.name]=canvas.toDataURL('image/jpeg',.95).split(',')[1]
 }
 view.lend();return out
}
