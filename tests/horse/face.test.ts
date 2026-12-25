// What a horse feels is seen in its face: the numbers behind it, the lips that stay shut
// while the jaw moves a little, and a bit that hangs in its rings.
import '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {blank,type Mood} from '../../web/horse/reactions'
import {feel,gape,slackFace} from '../../web/horse/face-skin'
import {threaded} from '../../web/horse/worn'
import {builds,wear} from '../../web/horse/build'

const root=new T.Group(),skin=new T.Object3D();root.add(new T.Group().add(skin))
const face=(m:Partial<Mood>)=>{root.userData.way={mood:{...blank(),...m}};return feel(skin,slackFace()).toArray()}
assert.deepEqual(face({}),[0,0,0,0]);root.userData={};assert.deepEqual(feel(skin,slackFace()).toArray(),[0,0,0,0])
{const [worry,fight,lip]=face({white:.8,ears:[-.6,-.5],jaw:.1});assert.ok(worry>.8&&fight<.6&&lip===0)}
{const [worry,fight]=face({jaw:.75,ears:[-.7,-.7],white:.4});assert.ok(worry>.7&&fight>.8,'he fights the hand and nobody sees it')}
{const [worry,fight,lip]=face({rest:[1,0],lid:.42,ears:[-.3,-.22]});assert.ok(worry<.01&&fight<.01&&lip>.9,'he rests with a hard face')}
{const [worry,fight]=face({jaw:1,lid:.8,ears:[-.55,-.55]});assert.ok(worry<.1&&fight<.1,'a yawn is no fear')}
for(const m of [{white:1},{jaw:1},{rest:[0,1],lid:1}] as Partial<Mood>[])for(const v of face(m))assert.ok(v>=0&&v<=1)

// A face of one's own at rest: Vesper worries, Mistral lets the lip hang, and neither does it asleep or against a hard hand. The pattern has a plain one.
{const bones=[new T.Bone()],look=(n:number,m?:Partial<Mood>)=>{const o=new T.Object3D() as T.SkinnedMesh;o.skeleton=new T.Skeleton(bones);wear(o.skeleton,builds[n]);const g=new T.Group();if(m)g.userData.way={mood:{...blank(),...m}};g.add(o);return feel(o,slackFace()).toArray()}
 assert.deepEqual(look(0),[0,0,0,0]);assert.ok(look(5)[0]>.5&&look(5,{})[0]>.5&&look(4)[2]>.5&&look(5)[2]===0,'the resting faces are all one')
 assert.ok(look(5,{rest:[1,0],lid:.42})[0]<.2,'she worries in her sleep');assert.ok(look(4,{jaw:.75,ears:[-.7,-.7],white:.4})[2]<.2,'his lip hangs while he fights the hand')}

const {horse,root:whole,pose}=pair(await mare(false),0,0,false,schooling) as unknown as {horse:T.SkinnedMesh,root:T.Group,pose:(s:Float32Array)=>void}
const wasm=await WebAssembly.compile(readFileSync('public/ride.wasm')),s=new Run(wasm,schooling,0,1).s,way=whole.userData.way as {follow?:unknown,mood:Mood}
way.follow=undefined
const open=(jaw:number)=>{way.mood={...blank(),jaw};pose(s);whole.updateMatrixWorld(true);return gape(horse.skeleton)}
assert.ok(open(0)<.03&&open(1)>.12,'the lips do not know how far the jaw is open')
// In the mouth only the inner side of the lower lip hangs with it, teeth and tongue do not.
const inside=whole.getObjectByName('Mouth') as T.SkinnedMesh,hangs=inside.geometry.attributes.hangs
let loose=0;for(let i=0;i<hangs.count;i++)if(hangs.getX(i)>0)loose++
assert.ok(loose>60&&loose<hangs.count*.5)

const b=readFileSync('public/horse/tack.glb'),loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,'')
let metal:T.BufferGeometry|undefined;scene.traverse(o=>{if((o as T.Mesh).isMesh&&(o as T.Mesh).geometry.userData.part==='metal')metal=(o as T.Mesh).geometry})
const p=threaded(metal!).attributes.position
for(const side of [-1,1]){
 // The wire of the ring goes round a middle, and the end of the mouthpiece holds it in front.
 let near=9,within=0
 for(let i=0;i<p.count;i++){
  const z=side*p.getZ(i),r=Math.hypot(p.getX(i)-1.3032,p.getY(i)-1.5072);if(z<.0705||z>.0885||p.getX(i)>1.36||r>.06)continue
  if(r<.0225)within++;else if(p.getX(i)>1.3032&&p.getY(i)<1.5072)near=Math.min(near,Math.abs(r-.035))
 }
 assert.ok(!within&&near<.004,'an end of the mouthpiece stands in the middle of the ring')
}
// In fear both eyes roll ahead: along +X one globe looks ahead and the other back, and each must know which it is.
{const two:T.Mesh[]=[];whole.traverse(o=>{const m=o as T.Mesh;if(m.isMesh&&m.geometry.attributes.ahead)two.push(m)});assert.equal(two.length,2,'two eyes')
 for(const m of two)assert.ok(new T.Vector3(m.geometry.attributes.ahead.getX(0),0,0).applyQuaternion(m.quaternion).x>.5,'an eye that rolls back in fear')
 assert.notEqual(two[0].geometry.attributes.ahead.getX(0),two[1].geometry.attributes.ahead.getX(0))}
console.log('face ok')
