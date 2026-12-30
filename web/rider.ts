// The riders. Bodies, clothes and joint weights are made in
// tools/assets/people. Every bone is placed from the contact points that
// the ride solves: seat, hands, irons and helmet.
import * as T from 'three'
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js'
import {withLite} from './lite'
import {hairMaterial,hairFromAfar} from './hair'
import {workRider,type Dressed} from './costume/everyday'
import {bumpOf,crested,facing,hardware,linen,polished,shell,stretch,studs,supple,tailcloth,worsted} from './costume/fabrics'
import {hooped,jersey,protector} from './costume/country'
import {homeJacket} from './costume/home-jacket'
import {endNeck} from './costume/neck'
import {lowRim} from './costume/helmet'
import {harness} from './costume/strap'
import {lies} from './costume/lie'
import {softShade} from './costume/soft-shade'
import {underCollar} from './costume/under-collar'
import {neckwear} from './costume/neckwear'
import {readFolds,sleeves,type Folds} from './costume/sleeve'
import {around,stopwatch} from './costume/watch'
import {dyed} from './costume/dye'
import {ramp} from './grip'
import {soonShown} from './view/ahead'
import {skinMaterial,type SkinMaps} from './people/skin-shader'
import {eyeMaterial,eyeState,irises,type Lids} from './people/eye-shader'
import {keptOn} from './engine/kept'
import {decoded,picture as photo} from './view/textures'
import {strandMaterial} from './people/face-strands'
import {faceShadow,noShade} from './faces/face-shadow'
import {faceOf,headsOf,lent} from './faces/kin'
import {boneAll} from './faces/bone'
import {pressCheeks} from './faces/press'
import {hasFace} from './faces/meter'
import {readMoves,shapes,still,type Moves,type Shape} from './people/face-shapes'
import {groomed,shareIn,readGroom,type Groom} from './people/groom'
import {drape,keptSuit,nearOnly,sew,suitMaterial,suitMesh,type Piece,type Stuff,type Suit} from './people/suit'
import {readHands,stateOf,SOFT,type Hands} from './people/hands'
import {pressLeg,roomOf,type Room} from './people/ride-fit'
import {JOINTS,hangsUp,layTails,type Cut,type Flying} from './people/ride-tails'
import {skirtsOf,type Flies} from './people/ride-skirts'
import {kitOf,standIn} from './people/ride-rivals'
import {ownCoat,raising} from './costume/raised'
import {bending} from './costume/elbow'
import {laid,pressed,shared} from './costume/skirts'
import {falling,falls} from './costume/falls'
import type {Rider} from '../content/wardrobe'
import {drawable} from './view/drawable'
import {ending,engine,type Engine,type Exports,type Looks} from './engine/engine'
import {canonicalSkeleton,type EngineSkeleton} from './engine/skeleton'

interface RiderRigs{
 eq_rider_rig_make():number
 eq_rider_rig_free(r:number):void
 eq_rider_rig_config(r:number,bones37:number,trunkHead38:number,sideMats224:number,sideVecs36:number):void
 eq_rider_rig_in(r:number):number
 eq_rider_rig_out(r:number):number
 eq_rider_rig_drive(r:number,skel:number):void
}
class EngineRiderRig implements Looks{
 inF!:Float32Array;inI!:Int32Array;outF!:Float32Array
 constructor(readonly e:Engine,readonly x:Exports&RiderRigs,readonly r:number,readonly skel:EngineSkeleton){}
 look(){
  const inp=this.x.eq_rider_rig_in(this.r)
  this.inF=this.e.f32(inp,224)
  this.inI=new Int32Array(this.x.memory.buffer,inp,224)
  this.outF=this.e.f32(this.x.eq_rider_rig_out(this.r),12)
 }
}
const DEFAULT_VENTS=[.25,.25,0,0] as const,DEFAULT_STIR=[0,0,0,0] as const

type P3=[number,number,number]

// Skin from fair to deep, and with a fraction in between, as in 3.5. The faces carry only what differs from place to
// place, so each of them can wear each tone.
const flesh:P3[]=[[.705,.472,.405],[.63,.402,.338],[.545,.330,.262],[.425,.242,.172],[.30,.160,.098],[.190,.098,.060],[.105,.056,.037]]
const fleshOf=(skin:string):P3=>{const n=Number(skin),i=Math.floor(n),a=flesh[i]??flesh[2],b=flesh[i+1];return n===i||!b?a:a.map((v,k)=>v*(b[k]/v)**(n-i)) as P3}
export const hairs:Record<string,[number,number]>={black:[0x0d0a09,0x181210],dark:[0x1b110c,0x33211a],brown:[0x2b1c14,0x4b3325],chestnut:[0x402a1e,0x6b4a34],auburn:[0x52291a,0x854a30],blonde:[0x7f6648,0xcdb189],ash:[0x6d5a44,0xa08a6c],grey:[0x5f5c59,0x97938e],white:[0xa9a49c,0xd8d3ca],
 // Blond that has gone grey, as Halvard has it. The player is not offered it.
 fallow:[0x574c3d,0x94887a]}

export type Build={fold:number,nod:number,pitch:number,hip:number,thigh:number,shin:number,upper:number,fore:number,globe:number,face:P3,neck:P3,skull:P3,lidsL:Lids,lidsR:Lids,brim:P3,front:[number,number],palmL:number[],palmR:number[]}&Record<`${'gap'|'under'|'over'|'shoulder'|'elbow'|'wrist'|'hip_'|'knee'|'ankle'|'grip'|'eye'|'eye_'}${'L'|'R'}`,P3>
type Asset={fit:Build,bones:string[],parts:Map<string,{geometry:T.BufferGeometry,base:number}>,room:Room,skin:SkinMaps,suit:Suit,moves:Moves,hands:Hands,sheet:T.Texture,folds:Folds,groom:Groom,cut?:Cut}
// The first three belong to the player and are always there, the others see web/people/ride-rivals.ts.
const people=['elena','marcus','marta','halvard','luana','valentin'] as const,assets:(Asset|undefined)[]=[]
const waiting:(Promise<void>|undefined)[]=[]
// One pattern of a glove for all hands, and one pair of sleeves for the lens in the saddle.
let pattern:Promise<T.Texture>|undefined,pleats:Promise<Folds>|undefined
async function picture(url:string,one=false,tiles=false){
 const img=new Image();img.src=url;await drawable(img)
 const t=new T.Texture(img);t.anisotropy=8;t.colorSpace=T.NoColorSpace
 // Slopes are grey, so they take a quarter of the memory.
 if(one)t.format=T.RedFormat
 if(tiles){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.anisotropy=1}
 t.needsUpdate=true
 return decoded(t,url)
}
// Loads one rider once. Whoever wants to see number 3 to 5 waits for it before he builds the pair.
export function loadRider(which:number){
 return waiting[which]??=Promise.all([
  // The person in one file, what he wears in the other: tools/assets/people/part.mjs.
  ...['','-suit'].map(n=>new GLTFLoader().loadAsync(`./rider/${people[which]}${n}.glb`).then(withLite)) as [Promise<GLTF>,Promise<GLTF>],photo('rider/'+people[which],{near:true}),picture(`./rider/${people[which]}-relief.webp`,true),photo('rider/'+people[which]+'-shade',{near:true}),picture(`./rider/${people[which]}-sun.webp`,true,true),
  fetch(`./rider/${people[which]}-face.bin`).then(r=>r.arrayBuffer()),fetch(`./rider/${people[which]}-hands.bin`).then(r=>r.arrayBuffer()),fetch(`./rider/${people[which]}-hair.bin`).then(r=>r.arrayBuffer()),pattern??=photo('rider/glove',{near:true}),pleats??=fetch('./rider/sleeve.bin').then(r=>r.arrayBuffer()).then(readFolds)
 ]).then(([body,worn,pigment,relief,shade,sun,face,hands,hair,sheet,folds])=>{
  const parts=new Map<string,{geometry:T.BufferGeometry,base:number}>()
  for(const {scene} of [body,worn])scene.traverse(o=>{if(o instanceof T.Mesh)parts.set(o.geometry.userData.part,{geometry:o.geometry,base:o.geometry.userData.base})})
  const [head,{fit:cloth_,bones:model,tails:cut}]=[body,worn].map(g=>(g.parser.json as {extras:{fit:Build,bones:string[],tails?:Cut}}).extras),fit={...cloth_,...head.fit}
  // The irons hang on the boot in the model. In the game each has a joint of its own, so
  // that one can be lost. They are the second tone of the hardware, see hardware().
  // The skirts of the tailcoat count their joints from here on, so the two of the shoulders come after them.
  const bones=[...model,'IronL','IronR',...(cut?['L','R'].flatMap(s=>Array.from({length:JOINTS},(_,i)=>'Tail'+s+(i+1))):[]),'CapL','CapR'],hard=parts.get('hard')?.geometry
  const legs=['twill','boot'].map(n=>parts.get(n)!.geometry)
  // All that is laid, bent and pressed here is the same at every start.
  keptOn('rider '+which,[...new Set([...parts.values()].map(q=>q.geometry))],()=>{
  boneAll(which,name=>parts.get(name)?.geometry)
  if(hard)unhook(hard,fit,model.length)
  capped([...new Set([...parts.values()].map(q=>q.geometry))].filter(g=>g.attributes.skinIndex),bones,fit)
  pressLeg(legs,fit);endNeck(parts.get('skin')!.geometry,parts.get('linen')!.geometry,fit);neckwear(parts.get('linen')!.geometry,parts.get('hard')!.geometry,parts.get('skin')!.geometry,['wool','collar'].map(n=>parts.get(n)!.geometry),fit,which%2?'tie':which===2?'stock':'band',which===3?-1:1);underCollar(parts.get('linen')!.geometry,parts.get('collar')!.geometry,fit);softShade(parts.get('linen')!.geometry);const beside=lowRim(parts.get('shell')!.geometry,parts.get('hard')!.geometry,which);harness(parts.get('hide')!.geometry,parts.get('hard')!.geometry,which%2>0,beside)
  pressCheeks(parts.get('skin')!.geometry,parts.get('strand')?.geometry,parts.get('hide')!.geometry,parts.get('hard')?.geometry,fit.face)
  })
  assets[which]={fit,bones,parts,room:roomOf(legs,fit),skin:{pigment,relief,shade,sun},suit:keptSuit('suit '+which,()=>{const suit=sew(parts);shared(suit,bones.indexOf('TailL'),bones.indexOf('TailR'));pressed(suit);lies(suit);return suit}),moves:readMoves(face,parts.get('skin')!.geometry,parts.get('strand')!.geometry),hands:readHands(hands),sheet,folds,groom:readGroom(hair),cut}
 }).catch(e=>{delete waiting[which];throw e})
}
export const riderReady=(which:number)=>!!assets[which]
export const loadRiders=()=>Promise.all([0,1,2].map(loadRider)).then(()=>{})

// The irons are the second tone of the hardware. Their treads have the tone of the sole
// and are known by their place: a piece of its own right under the ball of the foot.
function unhook(g:T.BufferGeometry,fit:Build,first:number){
 const {position:p,color:c,skinIndex:j,skinWeight:w}=g.attributes,list=g.index!.array,root=Int32Array.from({length:p.count},(_,i)=>i)
 const top=(i:number)=>{while(root[i]!==i)i=root[i]=root[root[i]];return i}
 for(let i=0;i<list.length;i+=3){const a=top(list[i]);root[top(list[i+1])]=a;root[top(list[i+2])]=a}
 const from=new Float32Array(p.count).fill(9),to=new Float32Array(p.count).fill(-9),v=new T.Vector3()
 const boots=[-1,1].map(k=>new T.Matrix4().compose(V(k>0?fit.ankleR:fit.ankleL),new T.Quaternion().setFromEuler(new T.Euler(0,-k*.16,.12)),one).invert())
 for(let i=0;i<p.count;i++){const x=v.fromBufferAttribute(p,i).applyMatrix4(boots[+(v.z>0)]).x,k=top(i);from[k]=Math.min(from[k],x);to[k]=Math.max(to[k],x)}
 for(let i=0;i<p.count;i++){
  const tone=Math.floor(c.getW(i)*16),k=top(i)
  if(tone===1||tone===4&&from[k]>.08&&to[k]-from[k]<.075){j.setXYZW(i,first+(p.getZ(i)>0?1:0),0,0,0);w.setXYZW(i,1,0,0,0)}
 }
}

// A shoulder has a joint more than a skeleton shows: the cap over it goes half of the way with the arm. What hung half on
// the trunk and half on the arm was drawn together to a string as soon as the arm went up. It hangs on the cap now. Towards the
// neck and on the ribs the cloth belongs to the collarbone: an arm above the head would draw it along.
const CLAV=.145 // metres from the joint of the shoulder in to the one at the breastbone
const CAP=[.045,.115] as const,CLEAR=[.10,.18] as const,INSIDE=[-.02,.075] as const // metres from the joint: all of it, and nothing any more; and in from it
const FIELD={cell:.012,cells:41}
function capped(cloth:readonly T.BufferGeometry[],bones:readonly string[],fit:Build){
 const no=(n:string)=>['L','R'].map(S=>bones.indexOf(n+S)),[thorax,neck,loin]=['Thorax','Neck','Lumbar'].map(n=>bones.indexOf(n)),arm=no('Arm'),cap=no('Cap'),clavs=no('Clav'),trunk=new Set([thorax,neck,loin,...clavs]),at=new T.Vector3()
 // How much goes to the cap and how much from the arm to the collarbone, on a net in the room round each joint. Coat, lining
 // and shirt lie on each other and ask at the same place, so none of them comes through the other. Cloth knows no steps
 // either: what one place does its neighbours nearly do, too.
 const {cell,cells:n}=FIELD,size=n*n*n,half_=(n-1)/2,fields=[fit.shoulderL,fit.shoulderR].map((q,side)=>{
  const o=new T.Vector3(...q as P3),f=[0,1,2].map(()=>new Float32Array(size))
  for(const {attributes:{position:p,skinIndex:j,skinWeight:w}} of cloth)for(let i=0;i<p.count;i++){
   at.fromBufferAttribute(p,i);const from=at.distanceTo(o);if(from>half_*cell-.01||at.z*o.z<0)continue
   let most=0,still=0;for(let k=0;k<4;k++){const b=j.getComponent(i,k),v=w.getComponent(i,k);if(trunk.has(b))still+=v;if(b===arm[side])most+=v}
   const inside=ramp(Math.abs(o.z)-Math.abs(at.z),INSIDE[0],INSIDE[1])*(1-ramp(most,.35,.75)),gives=.8*inside*most
   const [x,y,z]=[at.x-o.x,at.y-o.y,at.z-o.z].map(v=>Math.round(v/cell+half_)),c=(z*n+y)*n+x
   f[0][c]+=Math.min(most-gives,still)*(1-ramp(from,CAP[0],CAP[1]))*(1-inside);f[1][c]+=gives;f[2][c]++
  }
  const was=new Float32Array(size);for(const g of f)for(let r=0;r<3;r++)for(const s of [1,n,n*n]){was.set(g);for(let c=s;c<size-s;c++)g[c]=.25*was[c-s]+.5*was[c]+.25*was[c+s]}
  return {o,f}
 })
 const read=({o,f}:typeof fields[number],k:number)=>{
  const u=[at.x-o.x,at.y-o.y,at.z-o.z].map(v=>v/cell+half_);if(u.some(v=>v<0||v>=n-1))return 0
  const [x,y,z]=u.map(Math.floor),[a,b,c]=[u[0]-x,u[1]-y,u[2]-z];let sum=0,all=0
  for(let e=0;e<8;e++){const q=((z+(e>>2))*n+y+(e>>1&1))*n+x+(e&1),m=(e&1?a:1-a)*(e&2?b:1-b)*(e&4?c:1-c);sum+=m*f[k][q];all+=m*f[2][q]}
  return all>1e-6?sum/all:0
 }
 for(const {attributes:{position:p,skinIndex:j,skinWeight:w}} of cloth)cap_(p,j,w)
 function cap_(p:T.BufferAttribute|T.InterleavedBufferAttribute,j:typeof p,w:typeof p){
 const b=[0,0,0,0],v=[0,0,0,0]
 for(let i=0;i<p.count;i++){
  at.fromBufferAttribute(p,i);const side=+(at.z>0),field=fields[side];if(at.distanceTo(field.o)>half_*cell-.01)continue
  for(let k=0;k<4;k++){b[k]=j.getComponent(i,k);v[k]=w.getComponent(i,k)}
  let main=-1,own=-1;for(let k=0;k<4;k++){if(b[k]===arm[side])own=k;else if(b[k]===clavs[side]||b[k]===thorax)main=main<0||v[k]>v[main]?k:main}
  if(own<0||main<0)continue
  // Only four bones can hold a point. Before the cap comes, neck and loin have to be gone, little by little.
  const from=at.distanceTo(field.o),clear=1-ramp(from,CLEAR[0],CLEAR[1]);for(let k=0;k<4;k++)if(b[k]===neck||b[k]===loin){const f=clear*v[k];v[k]-=f;v[main]+=f}
  const clav=b.indexOf(clavs[side]),gives=Math.min(read(field,1),v[own]);v[own]-=gives;v[clav<0?main:clav]+=gives
  let still=0;for(let k=0;k<4;k++)if(b[k]===clavs[side]||b[k]===thorax)still+=v[k]
  const half=Math.min(read(field,0),v[own],still);let free=0;for(let k=0;k<4;k++)if(v[k]<v[free])free=k
  if(half>v[free]/2+1e-4){
   v[own]-=half;for(let k=0;k<4;k++)if(b[k]===clavs[side]||b[k]===thorax)v[k]*=1-half/still
   free=0;for(let k=0;k<4;k++)if(v[k]<v[free])free=k
   const rest=v[free];v[free===main?own:main]+=rest;b[free]=cap[side];v[free]=2*half
  }
  // In steps of 1/255, and together exactly one: he sits two metres above the ground, and one step too few would let the cloth sink by 8 mm.
  const all=v.reduce((a,c)=>a+c,0);let sum=0,big=0;for(let k=0;k<4;k++){v[k]=Math.round(v[k]/all*255);sum+=v[k];if(v[k]>v[big])big=k}v[big]+=255-sum
  j.setXYZW(i,b[0],b[1],b[2],b[3]);w.setXYZW(i,v[0]/255,v[1]/255,v[2]/255,v[3]/255)
 }
 }
}

const V=(p:P3)=>new T.Vector3(...p),one=new T.Vector3(1,1,1)
export type Limb={thigh:T.Object3D,shin:T.Object3D,shoe:T.Object3D,arm:T.Object3D,sleeve:T.Object3D,hand:T.Object3D,wrist:T.Vector3}
// What belongs to a head and not to a wardrobe: 0 no beard, 1 shaved this morning; and the colour of a full one.
const beards:{shaved:number,full?:P3}[]=[{shaved:0},{shaved:1.2},{shaved:0},{shaved:0,full:[.215,.180,.138]},{shaved:0},{shaved:1.15}]
const WATCH=.074 // metres from the wrist to the middle of the stopwatch
// What the years in the wind have done to a face: the fan beside the eyes, the folds beside the nose, the bags. 1 is somebody
// of thirty, .5 more is ten years more: Elena is 36, Marcus 40, Marta 43, Halvard 57, Luana 27 and Valentin 39.
const YEARS=[1.4,1.5,1.65,2.3,.95,1.45]
// Where the lids meet on the outside, from the middle between the eyes.
const cornerOf=({globe,face,eye_R,lidsR:[at,half,low]}:Build):P3=>{const r=globe*1.06,a=at+half;return [eye_R[0]-face[0]+r*Math.cos(a)*Math.cos(low),eye_R[1]-face[1]+r*Math.sin(low),eye_R[2]-face[2]+r*Math.sin(a)]}
const LIFT=[0,0,.5,0,0,0],WIDE=shapes.indexOf('wide')
export function rider(asked:number,mode:number,low:boolean,given:Dressed){
 const plain=low&&!given.near
 // Nobody waits in the ring for a rival who is still on the way: until then somebody else rides in his clothes.
 const own_=kitOf(asked),show=own_?{...given,...own_}:{...given,...lent.get(asked)},which=[asked,standIn(asked),0,1,2].find(i=>assets[i])!;if(which!==asked)loadRider(asked).catch(()=>{waiting[asked]=undefined})
 const {fit,bones:own,parts,room,skin,suit,moves,hands,sheet,folds,groom,cut:tailed}=assets[which]!,names=own,root=new T.Group();root.name='Rider'
 for(const t of Object.values(skin))if(t instanceof T.Texture)soonShown(t)
 const bones=names.map(n=>{const b=new T.Bone();b.name=n;b.matrixAutoUpdate=false;root.add(b);return b})
 const at=Object.fromEntries(names.map((n,i)=>[n,bones[i]])) as Record<string,T.Bone>
 const skeleton=new T.Skeleton(bones,names.map(()=>new T.Matrix4()))
 // At home he works in a light jacket. The body protector goes on for every fence in the open.
 const xc=mode===2,home=!!given.work&&!xc?workRider(show,which):undefined,kit=home??show,dressage=mode===1&&!home
 // Whoever is nobody of ours has a head of its own on a body of ours.
 const part=(name:string)=>parts.get(name)!.geometry,heads=show.like?headsOf(which,show.like,{skin:part('skin'),strand:part('strand')}):undefined,own_face=heads&&faceOf(which,show.like)
 const rgb=(h:number)=>new T.Color(h)
 const [hairTone,tip]=(hairs[kit.hair]??hairs.brown).map(rgb),ink=(h:string)=>new T.Color(h)
 // A tailcoat is dark whatever the colours of the yard.
 const coat=dyed(ink(kit.jacket))
 if(dressage){const l=Math.max(coat.r,coat.g,coat.b);coat.lerp(rgb(0x0c0d12),.45).multiplyScalar(Math.min(1,.021/Math.max(.001,l)))}
 const silk=ink(kit.silk),hoop=hooped(silk,ink(kit.vest)),collar=dressage?coat.clone().multiplyScalar(.6):dyed(ink(kit.collar)).multiplyScalar(.58),fair=hairTone.r+hairTone.g>.12
 const shirt=xc?silk.clone().multiplyScalar(1.15):home?ink(home.jacket):new T.Color(.80,.80,.785),gloss=fair?.55:kit.hair==='black'?.4:.8
 const stir={value:new T.Vector4()},tone=fleshOf(kit.skin),sight=eyeState(),felt=still(),heat={value:0},tears={value:0},shade=noShade()
 // The sun that has crossed a hair comes out redder than it went in. Even a red head is not as red as that.
 const brunette=(c:T.Color)=>{const v=.3*c.r+.6*c.g+.1*c.b;return c.clone().lerp(new T.Color(v*1.08,v,v*.90),kit.hair==='auburn'?.28:.45)}
 // Skin, eyes and hair are living things with a light of their own.
 const alive:Record<string,()=>T.Material>={
  skin:()=>skinMaterial({maps:skin,tone,shirt,hair:brunette(hairTone),roots:fair?.35:1,beard:own_face?.shaved??beards[which].shaved,full:beards[which].full,drawn:plain,moves,felt,shade,heat,tears,years:YEARS[which],corner:cornerOf(fit),rims:{lids:[...fit.lidsL,...fit.lidsR],eye:[fit.eye_R[0]-fit.face[0],fit.eye_R[1]-fit.face[1],fit.eye_R[2]-fit.face[2]],globe:fit.globe,shut:sight.shut}}),eye:()=>eyeMaterial({iris:irises[own_face?.iris??which],lids:[fit.lidsL,fit.lidsR],globe:fit.globe,brim:fit.brim,skin:tone,state:sight,shade,tears}),
  strand:()=>strandMaterial(hairTone.clone().multiplyScalar(fair?.45:.85),tip.clone().multiplyScalar(fair?.6:.9),plain,moves,felt,stir,shade),
  hair:()=>hairMaterial({root:brunette(hairTone),tip:brunette(tip),solid:true,scalp:true,gloss,below:plain?undefined:shareIn})
 }
 // Everything else is worn, and is one draw.
 const wears:[Piece,()=>Stuff][]=[
  ['wool',()=>home?homeJacket(home.cut,'wool',coat,ink(home.side),fit,fit.front):xc?jersey('wool',silk,hoop,fit,true):worsted(coat,fit,fit.front,kit.piping==='piped'?ink(kit.pipe):undefined,dressage)],...(xc?[['jersey',()=>jersey('jersey',silk,hoop,fit,true)]]:[]) as [Piece,()=>Stuff][],...(dressage&&tailed?[['tails',()=>tailcloth(coat)]]:[]) as [Piece,()=>Stuff][],...(home?[['stand',()=>homeJacket(home.cut,'stand',coat,ink(home.side),fit,fit.front)]]:[['linen',()=>xc?jersey('linen',silk,hoop,fit,true):linen(shirt,dressage?undefined:collar.clone().multiplyScalar(1.3))]]) as [Piece,()=>Stuff][],['twill',()=>stretch(ink(dressage?'#e2e0da':kit.breeches),which===4?fit:undefined)],
  ['hide',()=>supple(dressage?new T.Color(.72,.72,.70):ink(kit.gloves),rgb(0x15110f),sheet)],
  ...(home?[]:xc?[['vest',()=>protector(ink(kit.vest),silk.clone(),kit.number)]]:[['collar',()=>facing(collar)],['badge',()=>crested(kit.team)]]) as [Piece,()=>Stuff][],
  ['boot',()=>polished(ink(kit.boot).multiplyScalar(.55),dressage?'plain':kit.legwear)],
  ['shell',()=>xc?shell(silk.clone(),silk.clone(),true,'silk',which):shell(ink(kit.shell),ink(kit.panel),false,kit.helmet,which)],['hard',()=>hardware(xc||!!home,kit.buttons)]]
 const bare={value:0},empty=new T.Vector2(),sleeve={bare_:bare,empty_:{value:empty}},jaw={value:new T.Vector4()},open={value:Array<number>(10).fill(SOFT)},cloth=drape(),coat_=falls(suit,which,home||xc?0:which===4?1.35:1.15),cut=suitMesh(suit,wears.map(w=>w[0]),suitMaterial([...wears.map(([n,f])=>[n,f()] as [Piece,Stuff]),['hair',hairFromAfar(hairTone,tip)]],bumpOf,jaw,hands,open,cloth,sleeve,coat_),plain,()=>cloth.stood.value.x>.5,home||xc?undefined:coat_)
 const crooked:[number,number]=[80,80],raised_:[number,number]=[18,18],DEG_=180/Math.PI
 cut.name='Rider suit';cut.userData.bare=bare;Object.assign(cut.userData,{jaw,open,hands,sleeve});jaw.value.set(...fit.face,0);cut.bind(skeleton,new T.Matrix4());cut.frustumCulled=false;cut.castShadow=cut.receiveShadow=true;root.add(cut)
 const worn_=wears.map(w=>w[0]),hisCoat=ownCoat(suit,cut.userData.apart as ()=>T.BufferGeometry),lifted=raising(suit,worn_,[fit.shoulderL,fit.shoulderR],bones,hisCoat)
 const bent_=bending(suit,worn_,[{shoulder:fit.shoulderL,elbow:fit.elbowL,wrist:fit.wristL},{shoulder:fit.shoulderR,elbow:fit.elbowR,wrist:fit.wristR}],bones,hisCoat,()=>cut.userData.close===true,low),skirts_=laid(suit,worn_,bones,hisCoat,()=>cut.userData.close===true,low)
 const fromSaddle=sleeves(folds,{tone:xc?silk:coat,cloth:xc?'knit':home?'silk':'wool',second:xc?hoop:undefined,pipe:!xc&&kit.piping==='piped'?ink(kit.pipe):undefined,stud:studs[kit.buttons]},low,V(fit.elbowR).distanceTo(V(fit.wristR)));fromSaddle.root.userData.saddle=true;fromSaddle.root.visible=false;root.add(fromSaddle.root)
 // Across country everybody rides against the clock, and has it on the left arm.
 const clock=xc?stopwatch(hoop.clone().lerp(silk,.35),low):undefined,wrist_=V(fit.wristL),fore_=V(fit.elbowL).sub(wrist_).normalize()
 const onArm=clock&&(()=>{
  const at=wrist_.clone().addScaledVector(fore_,WATCH),up=new T.Vector3(0,1,0).addScaledVector(fore_,-fore_.y).normalize().applyAxisAngle(fore_,.2),p=part('jersey').attributes.position
  return clock.on({at,along:fore_,up,far:around(function*(){const v=new T.Vector3();for(let i=0;i<p.count;i++)yield v.fromBufferAttribute(p,i)}(),at,fore_,up)},'Stopwatch')})()
 const onSleeve=clock&&(()=>{const at=new T.Vector3(WATCH-fromSaddle.hem,0,0),along=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0);return clock.on({at,along,up,far:around(fromSaddle.cloth(at.x,.0125),at,along,up)},'Saddle stopwatch')})()
 if(onArm&&onSleeve){onArm.userData.afar=true;onArm.castShadow=!low;root.add(onArm);fromSaddle.root.add(onSleeve)}
 let dark:ReturnType<typeof faceShadow>|undefined
 for(const [name,make] of Object.entries(alive)){
  const single=name==='hair'||name==='strand'
  if(single&&plain)continue
  const m=new T.SkinnedMesh(heads&&(name==='skin'||name==='strand')?heads[name]:part(name),make());m.name='Rider '+name;m.bind(skeleton,new T.Matrix4());m.frustumCulled=false
  // The suit throws the shadow of the whole rider.
  m.castShadow=false;m.receiveShadow=true;if(single)nearOnly(m);root.add(m)
  // Whichever of the two is drawn first draws the shadow on the face for both.
  if(!plain&&!single)m.onBeforeRender=(r,scene,camera)=>{(dark??=faceShadow({skin:m,suit,head:at.Head,face:V(fit.face),moves,felt,shade})).draw(r,scene,camera)}
 }
 hasFace(at.Head,fit.face,tone)
 if(!plain)root.add(groomed(groom,at.Head,at.Thorax,{root:brunette(hairTone),tip:brunette(tip),shine:gloss}))
 // Frames of the pose in which the clothes were made.
 const q=new T.Quaternion(),e=new T.Euler(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),t=new T.Vector3()
 const basis=(o:T.Vector3,d:T.Vector3,n:T.Vector3,out=new T.Matrix4())=>{
  y.copy(d).normalize();z.copy(n).addScaledVector(y,-n.dot(y)).normalize();x.crossVectors(y,z)
  return out.makeBasis(x,y,z).setPosition(o)
 }
 const placed=(p:T.Vector3,ex:number,ey:number,ez:number)=>new T.Matrix4().compose(p,q.setFromEuler(e.set(ex,ey,ez)),one)
 const trunk0=placed(new T.Vector3(),0,0,fit.fold).invert(),head0=placed(V(fit.face),0,0,fit.nod).invert()
 const local=(p:P3)=>V(p).applyMatrix4(trunk0)
 const shoulder=local(fit.shoulderR),face=local(fit.face),nape=local(fit.neck),neck=V(fit.neck),skull=V(fit.skull)
 const arms=['L','R'].map((S,i)=>{
  const k=i?1:-1,g=(n:string)=>V((fit as unknown as Record<string,P3>)[n+S])
  const sh=g('shoulder'),el=g('elbow'),wr=g('wrist'),hp=g('hip_'),kn=g('knee'),an=g('ankle')
  const na=new T.Vector3().crossVectors(el.clone().sub(sh),wr.clone().sub(sh)),nl=new T.Vector3().crossVectors(kn.clone().sub(hp),an.clone().sub(hp))
  if(nl.z<0)nl.negate()
  // The rein of the bridle ends between ring and little finger, where the piece begins that the glove holds.
  const hand=placed(g('gap').add(V([.003,.0,0])),0,-.073*k,fit.pitch).invert()
  return {k,S,sh,el,wr,hp,kn,an,hand,wristAt:wr.clone().applyMatrix4(hand),turn:na.clone(),
   arm:basis(sh,el.clone().sub(sh),na).invert(),fore:basis(el,wr.clone().sub(el),na).invert(),
   thigh:basis(hp,kn.clone().sub(hp),nl).invert(),shin:basis(kn,an.clone().sub(kn),nl).invert(),
   foot:placed(an,0,-k*.16,.12).invert(),iron:new T.Matrix4().makeTranslation(V((fit as unknown as Record<string,P3>)['eye'+S]).negate()).multiply(placed(an,0,-k*.16,.12).invert()),eye:g('eye_'),flip:nl}
 })
 const sockets=arms.map(a=>local((fit as unknown as Record<string,P3>)['shoulder'+a.S]))
 const A=new T.Matrix4(),B=new T.Matrix4(),pq=new T.Quaternion(),rq=new T.Quaternion(),ps=new T.Vector3(),n=new T.Vector3(),n2=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const rot=(m:T.Matrix4,out:T.Quaternion)=>{m.decompose(ps,out,t);return out}
 // Halfway between two bones about the joint they share, so bends stay full.
 const half=(out:T.Matrix4,a:T.Matrix4,b:T.Matrix4,bind:T.Vector3,now:T.Vector3,w=.5)=>{
  rot(a,pq);rot(b,rq);pq.slerp(rq,w);u.copy(bind).applyQuaternion(pq)
  out.makeRotationFromQuaternion(pq).setPosition(v.copy(now).sub(u))
 }
 const set=(b:T.Bone,m:T.Matrix4)=>{b.matrix.copy(m);b.matrixWorldNeedsUpdate=true}
 function wristOf(hand:T.Object3D,side:number,out:T.Vector3){return out.copy(arms[side].wristAt).applyQuaternion(hand.quaternion).add(hand.position)}
 // The cap of the shoulder: half of the way from hanging down to where the arm is now, out to the side and to the front as an
 // arm goes up, and half of its turn about itself.
 const c0=new T.Quaternion(),c1=new T.Quaternion(),c2=new T.Quaternion(),c3=new T.Quaternion(),was=new T.Vector3(),is=new T.Vector3(),mid=new T.Vector3()
 function cap(i:number,sh:T.Vector3){
  const a=arms[i],clav=at['Clav'+a.S].matrix;rot(clav,c0);c1.copy(c0).invert().multiply(rot(at['Arm'+a.S].matrix,c2))
  was.copy(a.el).sub(a.sh).normalize();is.copy(was).applyQuaternion(c1);const far=Math.max(0,-was.dot(is))
  mid.copy(was).add(is);mid.x+=.35*far;mid.z+=.8*a.k*far;mid.normalize()
  // Its turn is read along that same way, over `mid`: straight across, an arm beside the ear is a half turn from hanging down,
  // and there one tick has it round to the left and the next to the right.
  c2.setFromUnitVectors(mid,is).multiply(c3.setFromUnitVectors(was,mid)).invert().multiply(c1);const turn=2*Math.atan2(c2.x*was.x+c2.y*was.y+c2.z*was.z,c2.w),half_=Math.atan2(Math.sin(turn),Math.cos(turn))/2
  c1.setFromUnitVectors(was,mid).multiply(c2.setFromAxisAngle(was,half_)).premultiply(c0)
  u.copy(a.sh).applyQuaternion(c1);set(at['Cap'+a.S],A.makeRotationFromQuaternion(c1).setPosition(v.copy(sh).sub(u)))
 }
 // Where the eyes point and how far the lids have come down. An upper lid goes along with its eye, up and
 // down, or white shows above the iris of somebody who looks at the ground.
 function look(crown:T.Matrix4,life:{gaze:number,raise:number,close:number}){
  sight.turn.value.setFromMatrix4(A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise)));
  const down=life.close*.92-life.raise*.4,wide=given_*(1-Math.min(1,Math.max(0,life.close)));sight.shut.value=down-.40*wide;felt.value[WIDE>>2].setComponent(WIDE&3,wide)
  arms.forEach(({S,eye:centre})=>{
   A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise));n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Eye'+S],B.multiplyMatrices(crown,A))
   A.makeRotationZ(-down);n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Lid'+S],B.multiplyMatrices(crown,A))
  })
 }
 // How much of each movement in web/people/face-shapes.ts the face shows.
 // Marta's scan has heavy lids. She holds them a little higher, except when she blinks.
 const lift=LIFT[which];let given_=lift
 function feel(f:Partial<Record<Shape|'heat'|'tears',number>>){heat.value=f.heat??0;tears.value=f.tears??0;given_=lift+(1-lift)*(f.wide??0);cut.userData.jaw.value.w=f.jaw??0;shapes.forEach((n,i)=>felt.value[i>>2].setComponent(i&3,i===WIDE?given_:f[n]??0))}
 // The fist round the rein: 0 the fingers open as when one gives it, .5 the soft fist of every
 // stride, 1 closed hard. And the hand that lets go of it altogether and lies flat, 0 to 1.
 const fist=[.5,.5],straight=[0,0],held=(side:number)=>{open.value.fill(stateOf(fist[side],straight[side]),5*side,5*side+5)}
 const grip=(side:number,closed:number)=>{fist[side]=closed;held(side)},spread=(side:number,much:number,off=much)=>{straight[side]=much;empty.setComponent(side,off);held(side)}
 // Each finger by itself, thumb first, in the states of hands.ts: 2 open, 3 the soft fist, 4 closed hard. much: how far that counts.
 const finger=(side:number,states:readonly number[],much=1)=>{for(let i=0;i<5;i++){const k=5*side+i;open.value[k]+=much*(states[i]-open.value[k])}}
 // An iron without a boot in it: where its eye is and how it is turned. Undefined puts it
 // back on the boot.
 const irons:(T.Matrix4|undefined)[]=[undefined,undefined]
 function iron(side:number,m?:T.Matrix4){irons[side]=m}
 const skirts_of=skirtsOf(),tails_of=hangsUp()
 const e_=engine(),ex_=e_?.x as (Exports&Partial<RiderRigs>)|undefined
 const skel_=e_?canonicalSkeleton(e_,bones):undefined
 const coreBones:T.Bone[]=[at.Pelvis,at.Lumbar,at.Thorax,at.Head,at.Neck]
 const coreIndices:number[]=[names.indexOf('Pelvis'),names.indexOf('Lumbar'),names.indexOf('Thorax'),names.indexOf('Head'),names.indexOf('Neck')]
 for(const S of ['L','R'])for(const k of ['Clav','Arm','Cap','Fore','Elbow','Hand','Twist','Thigh','Shin','Knee','Hip','Foot','Iron','Tail','Eye','Lid']){
  const idx=names.indexOf(k+S);coreIndices.push(idx);if(idx>=0)coreBones.push(bones[idx])
 }
 let riderRig:EngineRiderRig|undefined
 if(e_&&skel_&&ex_&&typeof ex_.eq_rider_rig_make==='function'){
  const r=e_.run(()=>ex_.eq_rider_rig_make!())
  if(r){
   riderRig=e_.keep(new EngineRiderRig(e_,ex_ as Exports&RiderRigs,r,skel_),ending('eq_rider_rig_free',r))
   const bBlk=e_.alloc(37*4,'anim'),thBlk=e_.alloc(38*4,'anim'),smBlk=e_.alloc(224*4,'anim'),svBlk=e_.alloc(36*4,'anim')
   bBlk.i32.set(coreIndices)
   thBlk.f32.set(trunk0.elements,0);thBlk.f32.set(head0.elements,16)
   thBlk.f32[32]=neck.x;thBlk.f32[33]=neck.y;thBlk.f32[34]=neck.z
   thBlk.f32[35]=skull.x;thBlk.f32[36]=skull.y;thBlk.f32[37]=skull.z
   for(let i=0;i<2;i++){
    const a=arms[i],mo=i*112,vo=i*18
    smBlk.f32.set(a.arm.elements,mo);smBlk.f32.set(a.fore.elements,mo+16);smBlk.f32.set(a.hand.elements,mo+32)
    smBlk.f32.set(a.thigh.elements,mo+48);smBlk.f32.set(a.shin.elements,mo+64);smBlk.f32.set(a.foot.elements,mo+80);smBlk.f32.set(a.iron.elements,mo+96)
    svBlk.f32[vo]=a.sh.x;svBlk.f32[vo+1]=a.sh.y;svBlk.f32[vo+2]=a.sh.z
    svBlk.f32[vo+3]=a.el.x;svBlk.f32[vo+4]=a.el.y;svBlk.f32[vo+5]=a.el.z
    svBlk.f32[vo+6]=a.hp.x;svBlk.f32[vo+7]=a.hp.y;svBlk.f32[vo+8]=a.hp.z
    svBlk.f32[vo+9]=a.kn.x;svBlk.f32[vo+10]=a.kn.y;svBlk.f32[vo+11]=a.kn.z
    svBlk.f32[vo+12]=a.eye.x;svBlk.f32[vo+13]=a.eye.y;svBlk.f32[vo+14]=a.eye.z
    svBlk.f32[vo+15]=a.turn.x;svBlk.f32[vo+16]=a.turn.y;svBlk.f32[vo+17]=a.turn.z
   }
   riderRig.x.eq_rider_rig_config(r,bBlk.at,thBlk.at,smBlk.at,svBlk.at)
   bBlk.free();thBlk.free();smBlk.free();svBlk.free()
  }
 }
 const lowVec=new T.Vector3(),highVec=new T.Vector3()
 function drive(torso:T.Object3D,lumbar:T.Matrix4,thoracic:T.Matrix4,head:T.Object3D,limbs:Limb[],life:{gaze:number,raise:number,close:number,swing:number,rise?:readonly [number,number],vents?:readonly [number,number,number,number],flies?:Flies,stir?:readonly [number,number,number,number],tails?:Flying,stood?:number,clock?:number},loose=false){
  clock?.set(life.clock??0)
  torso.updateMatrix();head.updateMatrix()
  if(riderRig){
   riderRig.skel.beginWrite()
   A.multiplyMatrices(torso.matrix,trunk0)
   const flown=life.flies&&skirts_of(life.flies,A),vents=life.vents??DEFAULT_VENTS
   cloth.flap.value.set(vents[0],vents[1],vents[2],vents[3])
   if(flown){cloth.flap.value.setComponent(0,Math.min(1,vents[0]+1.1*flown.off[0]));cloth.flap.value.setComponent(1,Math.min(1,vents[1]+1.1*flown.off[1]))}
   cloth.stood.value.set(life.stood??0,fit.fold,which===4?1:0)
   const st=life.stir??DEFAULT_STIR;stir.value.set(st[0],st[1],st[2],st[3])
   const f=riderRig.inF,i32=riderRig.inI
   f.set(torso.matrix.elements,0);f.set(lumbar.elements,16);f.set(thoracic.elements,32);f.set(head.matrix.elements,48)
   for(let i=0;i<2;i++){
    const l=limbs[i];l.hand.updateMatrix();l.shoe.updateMatrix()
    f.set(l.hand.matrix.elements,64+16*i);f.set(l.shoe.matrix.elements,96+16*i)
    const ir=irons[i];if(ir){f.set(ir.elements,128+16*i);i32[208+i]=1}else i32[208+i]=0
    const sh=l.arm.position,el=l.sleeve.position,wr=l.wrist,hp=l.thigh.position,kn=l.shin.position,an=l.shoe.position,o=4*i
    f[160+o]=sh.x;f[161+o]=sh.y;f[162+o]=sh.z;f[163+o]=1
    f[168+o]=el.x;f[169+o]=el.y;f[170+o]=el.z;f[171+o]=1
    f[176+o]=wr.x;f[177+o]=wr.y;f[178+o]=wr.z;f[179+o]=1
    f[184+o]=hp.x;f[185+o]=hp.y;f[186+o]=hp.z;f[187+o]=1
    f[192+o]=kn.x;f[193+o]=kn.y;f[194+o]=kn.z;f[195+o]=1
    f[200+o]=an.x;f[201+o]=an.y;f[202+o]=an.z;f[203+o]=1
   }
   i32[210]=+loose;i32[211]=flown?1:0
   f[212]=life.swing;f[213]=life.rise?.[0]??0;f[214]=life.rise?.[1]??0
   if(flown){f[215]=flown.off[0];f[216]=flown.off[1];f[217]=flown.side[0];f[218]=flown.side[1]}else{f[215]=f[216]=f[217]=f[218]=0}
   const down=life.close*.92-life.raise*.4
   f[219]=life.gaze;f[220]=life.raise;f[221]=down
   riderRig.x.eq_rider_rig_drive(riderRig.r,riderRig.skel.ptr)
   for(let i=0;i<coreBones.length;i++)coreBones[i].matrixWorldNeedsUpdate=true
   const o=riderRig.outF
   cloth.strain.value.set(o[0],o[1],o[2],0)
   cloth.arms.value.setComponent(0,o[3]);cloth.arms.value.setComponent(1,o[4])
   crooked[0]=o[7];crooked[1]=o[8];raised_[0]=o[9];raised_[1]=o[10]
   for(let i=0;i<2;i++){
    const l=limbs[i],sh=l.arm.position,el=l.sleeve.position,wr=l.wrist
    if(!bare.value){lifted(i,o[5+i]);bent_(i,sh,el,wr)}
    fromSaddle.lay(i,wr,el,sh,l.hand.quaternion)
    if(!i&&onArm&&onSleeve){onArm.matrix.copy(at.TwistL.matrix);fromSaddle.frame(onSleeve.matrix);onArm.matrixWorldNeedsUpdate=onSleeve.matrixWorldNeedsUpdate=true}
   }
   falling(coat_,crooked,raised_);if(!bare.value){skirts_(life.stood);hisCoat.rest(bones)}
   if(dressage&&tailed)layTails(tailed,bones,own.indexOf('TailL1'),life.tails??{lift:[0,0],wind:0,swing:0,beat:0},tails_of)
   sight.turn.value.setFromMatrix4(A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise)))
   const wide=given_*(1-Math.min(1,Math.max(0,life.close)));sight.shut.value=down-.40*wide;felt.value[WIDE>>2].setComponent(WIDE&3,wide)
   return
  }
  skel_?.beginWrite()
  A.multiplyMatrices(torso.matrix,trunk0);set(at.Pelvis,A)
  const pelvis=at.Pelvis.matrix
  A.multiplyMatrices(torso.matrix,lumbar).multiply(trunk0);set(at.Lumbar,A)
  A.multiplyMatrices(torso.matrix,thoracic).multiply(trunk0);set(at.Thorax,A)
  const chest=at.Thorax.matrix,e_=thoracic.elements
  // What the coat has to do: read from the back and the arms as they are, so it holds in a fall too.
  cloth.strain.value.set(-Math.atan2(e_[8],e_[10]),Math.asin(Math.max(-1,Math.min(1,-e_[9]))),Math.asin(Math.max(-1,Math.min(1,e_[1]))),0)
  u.setFromMatrixColumn(chest,0).normalize()
  for(let i=0;i<limbs.length;i++){const l=limbs[i];n.copy(l.sleeve.position).sub(l.arm.position).normalize();cloth.arms.value.setComponent(i,Math.max(0,Math.min(1,.5+.9*n.dot(u))))}
  // By their own weight the skirts stand off as far as they do, and the vents open with them.
  const flown=life.flies&&skirts_of(life.flies,pelvis),vents=life.vents??DEFAULT_VENTS;cloth.flap.value.set(vents[0],vents[1],vents[2],vents[3])
  if(flown){cloth.flap.value.setComponent(0,Math.min(1,vents[0]+1.1*flown.off[0]));cloth.flap.value.setComponent(1,Math.min(1,vents[1]+1.1*flown.off[1]))}
  cloth.stood.value.set(life.stood??0,fit.fold,which===4?1:0)
  const st=life.stir??DEFAULT_STIR;stir.value.set(st[0],st[1],st[2],st[3])
  A.multiplyMatrices(head.matrix,head0);set(at.Head,A)
  const crown=at.Head.matrix
  // The neck shares the turn and any small gap between collar and skull.
  lowVec.copy(neck).applyMatrix4(chest);highVec.copy(skull).applyMatrix4(crown)
  half(at.Neck.matrix,chest,crown,neck,lowVec,.5)
  n.copy(skull).applyMatrix4(at.Neck.matrix);n2.copy(highVec).sub(n).multiplyScalar(.5)
  at.Neck.matrix.elements[12]+=n2.x;at.Neck.matrix.elements[13]+=n2.y;at.Neck.matrix.elements[14]+=n2.z;at.Neck.matrixWorldNeedsUpdate=true
  for(let i=0;i<limbs.length;i++){
   const l=limbs[i],a=arms[i],S=a.S,sh=l.arm.position,el=l.sleeve.position,wr=l.wrist
   A.copy(chest);n.copy(a.sh).applyMatrix4(chest);n2.copy(sh).sub(n);const rises=ramp(n2.length(),.02,.06)
   // A shoulder that goes up turns about the breastbone: the collar stays at the neck, and what lies over the joint goes the whole way.
   if(rises){c0.copy(rot(chest,c2)).invert();u.set(0,0,-CLAV*a.k).add(a.sh);is.copy(sh).sub(v.copy(u).applyMatrix4(chest)).applyQuaternion(c0).normalize();was.set(0,0,a.k);c1.identity().slerp(c0.setFromUnitVectors(was,is),rises);A.makeRotationFromQuaternion(c1);A.setPosition(v.copy(u).sub(is.copy(u).applyQuaternion(c1))).premultiply(chest);n.copy(a.sh).applyMatrix4(A);n2.copy(sh).sub(n)}
   A.elements[12]+=n2.x;A.elements[13]+=n2.y;A.elements[14]+=n2.z;set(at['Clav'+S],A)
   n.crossVectors(n2.copy(el).sub(sh),u.copy(wr).sub(sh))
   if(n.lengthSq()<1e-9)n.copy(a.turn)
   basis(sh,n2,n,B).multiply(a.arm);set(at['Arm'+S],B);cap(i,sh);const rise_=n2.normalize().dot(u.setFromMatrixColumn(chest,1).normalize());crooked[i]=n2.angleTo(u.copy(wr).sub(el))*DEG_;raised_[i]=(Math.PI-Math.acos(Math.max(-1,Math.min(1,rise_))))*DEG_
   basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore);set(at['Fore'+S],B)
   half(at['Elbow'+S].matrix,at['Arm'+S].matrix,at['Fore'+S].matrix,a.el,el);at['Elbow'+S].matrixWorldNeedsUpdate=true;if(!bare.value){lifted(i,rise_);bent_(i,sh,el,wr)}
   l.hand.updateMatrix();A.multiplyMatrices(l.hand.matrix,a.hand);set(at['Hand'+S],A)
   n.copy(a.turn).transformDirection(at['Hand'+S].matrix);basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore)
   set(at['Twist'+S],B);fromSaddle.lay(i,wr,el,sh,l.hand.quaternion);if(!i&&onArm&&onSleeve){onArm.matrix.copy(B);fromSaddle.frame(onSleeve.matrix);onArm.matrixWorldNeedsUpdate=onSleeve.matrixWorldNeedsUpdate=true}
   const hp=l.thigh.position,kn=l.shin.position,an=l.shoe.position
   n.crossVectors(n2.copy(kn).sub(hp),u.copy(an).sub(hp));if((loose?n.dot(z.setFromMatrixColumn(pelvis,2)):n.z)<0)n.negate()
   basis(hp,n2,n,B).multiply(a.thigh);set(at['Thigh'+S],B)
   basis(kn,u.copy(an).sub(kn),n,B).multiply(a.shin);set(at['Shin'+S],B)
   half(at['Knee'+S].matrix,at['Thigh'+S].matrix,at['Shin'+S].matrix,a.kn,kn);at['Knee'+S].matrixWorldNeedsUpdate=true
   half(at['Hip'+S].matrix,pelvis,at['Thigh'+S].matrix,a.hp,hp);at['Hip'+S].matrixWorldNeedsUpdate=true
   l.shoe.updateMatrix();A.multiplyMatrices(l.shoe.matrix,a.foot);set(at['Foot'+S],A);set(at['Iron'+S],irons[i]?B.multiplyMatrices(irons[i]!,a.iron):A)
   // The skirts of the coat swing from the small of the back.
   // When he folds the cloth runs up over the seat and is drawn together there: rise, left and right.
   {const up=life.rise?.[i]??0;A.makeRotationZ(flown?-flown.off[i]:life.swing*(1+.12*a.k)).setPosition(0,0,0);if(flown)A.premultiply(B.makeRotationX(-1.12*flown.side[i]));if(up)A.multiply(B.makeScale(1+.05*up,1-up,1+.10*up))}n.set(-.07,.09,0);n2.copy(n).applyMatrix4(A);A.setPosition(n.sub(n2));set(at['Tail'+S],B.multiplyMatrices(pelvis,A))
  }
  falling(coat_,crooked,raised_);if(!bare.value){skirts_(life.stood);hisCoat.rest(bones)}
  if(dressage&&tailed)layTails(tailed,bones,own.indexOf('TailL1'),life.tails??{lift:[0,0],wind:0,swing:0,beat:0},tails_of)
  look(crown,life)
 }
 // Where the rein comes out of each fist over the first finger, and which way it goes on.
 const thumbs=arms.map(({S,hand})=>{const at=(n:string)=>V((fit as unknown as Record<string,P3>)[n+S]).applyMatrix4(hand),over=at('over');return {over,way:over.clone().sub(at('under')).normalize()}})
 return {root,fit,room,thumbs,drive,iron,look,feel,spread,grip,finger,wristOf,face,nape,shoulder,sockets,skeleton,eyelet:[V(fit.eyeL),V(fit.eyeR)]}
}
