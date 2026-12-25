// The clothes of the three who hand over the prize, from all sides and at all seconds of the ceremony: nowhere does skin come through a
// sleeve or a back, and nowhere does one look through a hole into the inside of a coat. Skin may be seen at the head and the neck, in the opening in front,
// from the wrists on and below the hem.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {known} from '../../web/people/cast-body'
import {starUnit,unpackCast} from '../../web/people/cast-pack'
import {bones} from '../../web/people/crowd-pack'
import {givers} from '../../web/people/givers'
import {calm} from '../../web/horse/reactions'
import {look,matter,posed} from './cloth-kit'

const raw=readFileSync(process.argv[2]??'public/crowd/givers.bin'),packs=await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer);for(const p of packs)known(p)
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{abs,PI}=Math,mm=3
const said:string[]=[];let bad=''
for(const place of [1,3]){
 const poll=new T.Bone();poll.name='Poll';poll.position.set(-.110,-.008,.027);poll.rotation.set(0,0,-.12);const ribbon=new T.Object3D();ribbon.position.set(1.176,1.983,-.125);ribbon.rotation.set(0,PI-.15,0);poll.add(ribbon);ribbon.updateMatrix();poll.updateMatrixWorld()
 const [you,next,end]=place===1?[4.9,7.7,15]:[0,3.4,11],g=givers(new T.Group(),{actor:{horse:{skeleton:new T.Skeleton([poll]),updateWorldMatrix(){}} as unknown as T.SkinnedMesh,way:{mood:calm} as never},rosette:ribbon,times:{you,next,end},place})
 for(const me of g.people){
  const pack=packs.find(p=>p.who===me.who)!,I=pack.full,n=I.length/3,J=(b:string,j:number)=>V().fromArray(pack.frame.joints,3*bones.indexOf(b+(j?'_r':'_l'))),neck=pack.frame.joints[3*bones.indexOf('neck_01')+1],hem=me.who==='madame'?-.43:-.10
  // Which triangles lie under cloth, judged by where they are in the resting body.
  const under=new Uint8Array(n),high=new Float32Array(n),open=new Uint8Array(n),arms=[0,1].map(j=>({a:J('upperarm',j),e:J('lowerarm',j),w:J('hand',j)})),c=V(),d=V(),e=V()
  for(let t=0;t<n;t++){
   c.set(0,0,0);for(let k=0;k<3;k++)c.add(V(pack.position[I[t*3+k]*4],pack.position[I[t*3+k]*4+1],pack.position[I[t*3+k]*4+2]));c.multiplyScalar(1/3/starUnit);high[t]=c.y;open[t]=c.x>.10&&abs(c.z)<.15&&c.y>.27?1:0
   const {a,e:b,w}=arms[c.z>0?1:0];d.subVectors(w,b);const t2=e.subVectors(c,b).dot(d)/d.lengthSq(),off2=e.addScaledVector(d,-t2).length();d.subVectors(b,a);const t1=e.subVectors(c,a).dot(d)/d.lengthSq(),off1=e.addScaledVector(d,-t1).length()
   const sleeve=t1>.2&&t1<1.1&&off1<.10||t2>-.1&&t2<.70&&off2<.085,trunk=!sleeve&&t2<.5&&c.y>hem&&(c.y<neck-.07&&!(c.x>-.01&&abs(c.z)<.10)||abs(c.z)>.10&&c.y<neck);under[t]=sleeve||trunk?1:0
  }
  let skin=0,hole=0,worst=0,dots=0;const P=new Float32Array(pack.points*3)
  for(let t=you-1.4;t<end;t+=.4){
   g.pose(Math.max(0,t),{x:0,z:0,turn:0},V(3.5,1.6,-2.5),V(-.05,2.45,0));posed(pack,me.stage,undefined,P);let s=0,h=0
   for(let q=0;q<8;q++)for(const el of [-.10,.55]){
    const {W,H,id,front,deep}=look(P,I,q*PI/4+t,el,mm)
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
     const o=y*W+x,i=id[o];if(i<0)continue;dots++;if(!under[i])continue;const k=pack.skin[I[i*3]*8+3]
     if(k===matter.skin)s++
     // Seen from inside, and further away than the cloth beside it by two finger's breadths.
     // From the top of the vent down it is open behind, and one looks under the hem.
     // Between the lapels one looks into the opening of the coat from above.
     else if(k===matter.cloth&&!front[o]&&high[i]>(me.who==='madame'?-.24:-.06)&&!open[i]&&[o-1,o+1,o-W,o+W].some(p=>id[p]>=0&&under[id[p]]&&front[p]&&deep[p]-deep[o]>.03))h++
    }
   }
   skin+=s;hole+=h;if(s+h>worst){worst=s+h;bad=`${me.who}, place ${place}, second ${t.toFixed(1)}: ${s} of skin and ${h} of holes`}
  }
  said.push(`${me.who}/${place}: ${skin} dots of skin, ${hole} of holes among ${(dots/1e6).toFixed(1)} million`);console.log(said.at(-1),'worst',bad);assert(process.env.ONLY_LOOK||skin===0&&hole<=120,said.at(-1)+'. '+bad)
 }
 g.drop()
}
