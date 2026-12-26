// Your own bare hand, for every place where one looks down at oneself. Every
// joint is free. Each shape is a table of what the joints do and not a model of
// its own, so the hand goes from one to the next the way a hand does.
// Made by tools/assets/yard/hand-own.py. All lengths in metres.
//
//   await loadOwnHands()
//   const h=hand(1);world.add(h.root)
//   h.lay({at,to,out,elbow,shapes:{brush:1},press:.5,seconds})   before each picture
//
// `at` is the point where the palm touches: the coat for flat, for everything that
// is held the point of the thing under the palm (the middle of the top of a brush,
// the line of a rope or a leg that looks at the palm). Things lie across the
// fingers, so `to` is square to a rope, a leg or the long side of a brush. The
// clock `seconds` has to run on, or the hand never gets to its next shape. `calm`
// takes the small life out of it for those who want less movement.
//
// `hand(side,{glove:'leather'|'winter'})` wears a riding glove; the shapes open by its
// thickness. Its picture is fetched when the first glove is asked for.
//
// The frame of the hand: +x the fingers, +y the back of the hand, the thumb at -z
// on a right hand. `forearm` sits at the wrist, its +x runs to the elbow and +y is
// the side of the back of the hand: hang the sleeve there.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {ownSkin,loadOwnSkin,flexed,type Tone} from './hand-own-skin'
import {ownGlove,loadOwnGlove,gloveReady,type GloveKind} from './hand-own-glove'
import {shapes as table,joints,fingers,type Shape,type Pose} from './hand-own-shapes'

export type {Shape} from './hand-own-shapes'
// A weight, or a weight with the radius of the thing in the hand.
export type Wants=Partial<Record<Shape,number|{by:number,round?:number}>>
export type Laid={at:T.Vector3,to:T.Vector3,out:T.Vector3,elbow:T.Vector3,shapes:Wants,press?:number,seconds?:number,calm?:boolean,yields?:readonly number[]}
type Bone={name:string,parent:number,place:[number,number,number],turn:[number,number,number,number]}
type Made={geometry:T.BufferGeometry,gloved?:{glove:T.BufferGeometry,arm:T.BufferGeometry},hair?:T.BufferGeometry,bones:Bone[],bent:Record<string,number>,splay:Record<string,number>,elbow:number}
let made:Made|undefined,pending:Promise<void>|undefined
export function loadOwnHands(){
 return pending??=Promise.all([new GLTFLoader().loadAsync('./stable/hand-own.glb'),loadOwnSkin()]).then(([{scene}])=>{
  let hair:T.BufferGeometry|undefined
  scene.traverse(o=>{if(!(o instanceof T.Mesh))return;if(o.geometry.userData.part==='hair'){hair=o.geometry;return}const e=o.geometry.userData as {bones:Bone[],bent:Record<string,number>,splay:Record<string,number>,elbow:number[]};made={geometry:o.geometry,bones:e.bones,bent:e.bent,splay:e.splay,elbow:Math.hypot(...e.elbow)}});if(made)made.hair=hair
 })
}
// Under a glove only the arm is drawn, and the glove ends behind the wrist. Both take the corners of the one hand.
function parted(m:Made){
 if(m.gloved)return m.gloved
 const at=m.geometry.getAttribute('position'),index=m.geometry.index!,glove:number[]=[],arm:number[]=[]
 for(let i=0;i<index.count;i+=3){const c=[index.getX(i),index.getX(i+1),index.getX(i+2)],x=c.map(k=>at.getX(k));if(Math.max(...x)>-.046)glove.push(...c);if(Math.min(...x)<-.030)arm.push(...c)}
 const part=(list:number[])=>{const g=new T.BufferGeometry();for(const [k,a] of Object.entries(m.geometry.attributes))g.setAttribute(k,a);g.setIndex(list);return g}
 return m.gloved={glove:part(glove),arm:part(arm)}
}
const slot=new Map(joints.map((k,i)=>[k,i])),rad=Math.PI/180,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
// How far something is past what a joint can do. It begins a little before the end, so that nothing stops with a knock.
const past=(x:number,most:number)=>{const k=x-most+.12;return k<=0?0:k>=.24?x-most:k*k/.48}
const wrap=(x:number)=>x-Math.round(x/(2*Math.PI))*2*Math.PI
const soft=(x:number,a:number,b:number)=>past(x,b)-past(-x,-a)
export type OwnHand=ReturnType<typeof hand>
export function hand(side:-1|1,{glove,tone,colour}:{glove?:GloveKind,tone?:Tone,colour?:Tone}={}){
 // The left hand is the right one in a mirror.
 const root=new T.Group(),turned=new T.Group(),forearm=new T.Group();root.name='Own hand';turned.scale.z=side;root.add(turned,forearm)
 let mesh:T.SkinnedMesh|undefined,bones:T.Bone[]=[],rest:T.Quaternion[]=[],skin:ReturnType<typeof ownSkin>|undefined,cover:ReturnType<typeof ownGlove>|undefined,gone=false
 const by=new Map<string,number>(),now:Pose=joints.map(()=>0),goal:Pose=joints.map(()=>0),aim:Pose=joints.map(()=>0),speed:Pose=joints.map(()=>0)
 function build(){
  if(!made||mesh||gone||(glove&&!gloveReady()))return
  const {geometry,bones:list}=made;bones=list.map(b=>{const o=new T.Bone();o.name=b.name;o.position.set(...b.place);o.quaternion.set(...b.turn);return o});rest=bones.map(b=>b.quaternion.clone())
  skin=ownSkin(side,undefined,tone);mesh=new T.SkinnedMesh(glove?parted(made).arm:geometry,skin.material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
  list.forEach((b,i)=>{by.set(b.name,i);if(b.parent>=0)bones[b.parent].add(bones[i]);else mesh!.add(bones[i])})
  mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));turned.add(mesh)
  if(glove){cover=ownGlove(glove,colour);const g=new T.SkinnedMesh(parted(made).glove,cover.material);g.castShadow=g.receiveShadow=true;g.frustumCulled=false;g.bind(mesh.skeleton,mesh.bindMatrix);turned.add(g)}
  else if(made.hair){const h=new T.SkinnedMesh(made.hair,skin.fluff);h.frustumCulled=false;h.renderOrder=1;h.receiveShadow=true;h.bind(mesh.skeleton,mesh.bindMatrix);turned.add(h)}
 }
 build();if(!mesh)void Promise.all([loadOwnHands(),glove&&loadOwnGlove()]).then(build)
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler(),e3=new T.Vector3();let last:number|undefined,roll=0,closing=.5;const bends=new Float32Array(flexed)
 const n=(k:string)=>now[slot.get(k)!]
 const set=(name:string,ax:number,ay:number,az:number)=>{const i=by.get(name);if(i===undefined)return;bones[i].quaternion.copy(rest[i]).multiply(q2.setFromEuler(e.set(ax*rad,ay*rad,az*rad,'YZX')))}
 return {
  root,forearm,
  get ready(){return !!mesh},
  lay({at,to,out,elbow,shapes,press=0,seconds=0,calm=false,yields}:Laid){
   if(!mesh)build()
   const thick=cover?.thick??0
   // What the joints should do: the mean of the shapes that are asked for.
   let sum=0;goal.fill(0)
   for(const [k,w] of Object.entries(shapes) as [Shape,number|{by:number,round?:number}][]){const g=typeof w==='number'?w:w.by;if(!(g>0))continue;const t=table[k](typeof w==='number'?undefined:w.round&&w.round+(k==='flat'||k==='feel'?-1:1)*thick,press,seconds);sum+=g;for(let i=0;i<goal.length;i++)goal[i]+=g*t[i]}
   if(!sum){const t=table.rest(undefined,press);for(let i=0;i<goal.length;i++)goal[i]=t[i];sum=1}
   // It follows with a little weight, each finger in its own time.
   const dt=last===undefined?1:clamp(seconds-last,0,.1);const first=last===undefined||Math.abs(seconds-last)>.5;last=seconds
   for(let i=0;i<goal.length;i++)goal[i]/=sum
   // What is under it is never as round as the table thinks: each finger closes or opens by so many degrees more, most of it in the knuckle.
   if(yields)for(let f=0;f<5;f++){const y=yields[f]??0;goal[f*5]=clamp(goal[f*5]+(f?.62:.5)*y,f?-14:-24,88);goal[f*5+1]=clamp(goal[f*5+1]+(f?.26:.3)*y,f?-5:-10,105);goal[f*5+2]=clamp(goal[f*5+2]+(f?.12:.2)*y,f?-7:-20,70)}
   // In a glove a closed hand stays open by as much as the leather is thick.
   if(thick){goal[0]-=1400*thick;for(let f=1;f<5;f++){goal[f*5]-=500*thick*clamp(goal[f*5]/60,0,1);goal[f*5+1]-=1400*thick*clamp(goal[f*5+1]/70,0,1)}}
   // Is it closing? A hand that closes begins with the first finger and the thumb comes last and lies on top. One that
   // opens lets the thumb go first. In a finger the knuckle leads when it closes and the tip when it opens.
   let way=0;for(let f=1;f<5;f++)for(let j=0;j<3;j++)way+=goal[f*5+j]-aim[f*5+j];if(Math.abs(way)>25)closing=clamp(.5+way/160,0,1);const shut_=closing
   for(let i=0;i<goal.length;i++){
    if(first){now[i]=aim[i]=goal[i];speed[i]=0;continue}
    const f=Math.floor(i/5),j=i%5,late=f>4?.05:f===0?.02+.15*shut_:.022+.040*(shut_*(f-1)+(1-shut_)*(4.6-f))+(j<3?.028*(shut_*j+(1-shut_)*(2-j)):0)
    aim[i]+=(goal[i]-aim[i])*(1-Math.exp(-dt/late))
    // In small steps, or a slow machine would see the spring swing.
    const k=[11.5,13,12,11,11.6][Math.min(f,4)],steps=Math.max(1,Math.ceil(dt*90));for(let n=0;n<steps;n++){const h=dt/steps,a=(aim[i]-now[i])*k*k-2*k*speed[i];speed[i]+=a*h;now[i]+=speed[i]*h}
   }
   // Small life: the pulse of the arm, and fingers that never lie quite still.
   const life=(i:number)=>calm?0:.9*Math.sin(seconds*(.71+.13*i)+i*1.9)+.5*Math.sin(seconds*(1.63+.09*i)+i*.7)
   // The hand in the room.
   x.copy(to);y.copy(out).normalize();x.addScaledVector(y,-x.dot(y)).normalize();z.crossVectors(x,y);root.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z)).multiply(q.setFromAxisAngle(Y,side*n('skew')*rad))
   root.position.copy(at).sub(p.set(n('seatX')/1e3,n('seatY')/1e3-thick,n('seatZ')/1e3*side).applyQuaternion(root.quaternion))
   // The elbow in the frame of the hand, and the wrist between the two.
   p.copy(elbow).sub(root.position).applyQuaternion(q.copy(root.quaternion).invert()).normalize()
   // A wrist goes some 32 degrees to the little finger, 20 to the thumb and 65 up or down. Beyond that the whole hand gives way.
   p.z*=side;const aside=Math.atan2(p.z,-p.x),lift=Math.asin(clamp(p.y,-1,1)),over=Math.cos(lift)*soft(aside,-.35,.56),high=soft(lift,-1.1,1.15)
   if(over||high){
    q.setFromAxisAngle(Y,over*side).multiply(q2.setFromAxisAngle(z.set(0,0,1),-high));root.quaternion.multiply(q)
    root.position.copy(at).sub(e3.set(n('seatX')/1e3,n('seatY')/1e3-thick,n('seatZ')/1e3*side).applyQuaternion(root.quaternion))
    p.copy(elbow).sub(root.position).applyQuaternion(q.copy(root.quaternion).invert()).normalize();p.z*=side
   }
   p.z*=side;forearm.quaternion.setFromUnitVectors(X,p)
   if(!mesh||!made)return
   p.z*=side
   // The hand is where it was asked to be, so the arm is laid out from the wrist back.
   // Bend of the wrist up and down, then sideways. The rest is the turn between the two bones of the arm.
   // It bends round the head of the middle bone of the wrist, a little in front of the crease.
   const joint=.004,back=new T.Quaternion().setFromUnitVectors(new T.Vector3(-1,0,0),p),far=made.elbow
   const iF=by.get('forearm')!,i1=by.get('twist1')!,i2=by.get('twist2')!,iH=by.get('hand')!,iC=by.get('carpus')!
   // The hand turns by the two bones of the arm crossing each other: all of the turn is at the wrist, half on the way
   // and none at the elbow, whose hinge hangs down. How far it is turned one sees by where down lies round the arm.
   y.set(0,-1,0);if(root.parent)y.applyQuaternion(root.parent.getWorldQuaternion(q2).invert());y.applyQuaternion(q2.copy(root.quaternion).invert());y.z*=side;y.applyQuaternion(q.copy(back).invert())
   const level=Math.hypot(y.y,y.z),ask=-level*clamp(wrap(Math.atan2(y.y,y.z)+.75)*.5,-.6,.6);roll=first?ask:roll+(ask-roll)*(1-Math.exp(-dt*6))
   q.setFromAxisAngle(X,roll).premultiply(back)
   const f=bones[iF];f.quaternion.copy(q).multiply(rest[iF]);f.position.copy(p).multiplyScalar(far+joint);f.position.x+=joint
   bones[i1].quaternion.copy(rest[i1]).multiply(q2.setFromAxisAngle(X,-roll*.34));bones[i2].quaternion.copy(rest[i2]).multiply(q2.setFromAxisAngle(X,-roll*.33))
   // The hand itself stands still in the frame of the root.
   const chain=new T.Matrix4().compose(f.position,f.quaternion,new T.Vector3(1,1,1));for(const i of [i1,i2])chain.multiply(new T.Matrix4().compose(bones[i].position,bones[i].quaternion,new T.Vector3(1,1,1)))
   const h=chain.invert();bones[iH].position.set(0,0,0).applyMatrix4(h);bones[iH].quaternion.setFromRotationMatrix(h)
   // Half of the bend for the bones between.
   if(iC!==undefined){q.copy(f.quaternion).multiply(bones[i1].quaternion).multiply(bones[i2].quaternion).multiply(q2.copy(rest[iF]).multiply(rest[i1]).multiply(rest[i2]).invert());bones[iC].quaternion.identity().slerp(q,.5);bones[iC].position.set(joint,0,0).sub(e3.set(joint,0,0).applyQuaternion(bones[iC].quaternion))}
   for(const [i,k] of fingers.entries()){
    for(let j=1;j<4;j++){const name=k+j,bend=n(name)+(j===1?.5:1)*life(i)*(1-.8*press)*(k==='thumb'?.4:1);set(name,j===1?n(k+'Roll'):0,j===1?n(k+'Out')-(made.splay[k]??0):0,-(bend-made.bent[name]*(k==='thumb'?0:1)))}
   }
   set('palm-ring',0,0,-n('cup')*.45);set('palm-little',-n('cup')*.5,0,-n('cup'))
   // What the flesh has to know: the bend of each joint, the grip and how far the hand is shut.
   let shut=0;for(let i=0;i<flexed;i++){const [k,j]=[fingers[Math.floor(i/3)],i%3+1],b=n(k+j)/90;bends[i]=clamp(b,-.3,1.25);if(i>2)shut+=b/12}
   cover?.state(bends,press);skin?.state(bends,clamp(1.15*shut*(.45+.55*press)+.25*press,0,1),clamp((shut-.22)/.38,0,1),root.parent?y.copy(out).transformDirection(root.parent.matrixWorld):y.copy(out).normalize(),now[slot.get('near')!])
  },
  // Where a rein runs through the hand in the shape `rein`, in the frame of the parent of root, after `lay`: from the
  // mouth in between ring and little finger, up through the hand, over the first finger and down under the thumb.
  // `wide` is the way the leather is broad at each point: it goes on edge between the fingers and lies flat in them.
  rein(at=Array.from({length:8},()=>new T.Vector3()),wide=Array.from({length:8},()=>new T.Vector3())){
   if(!mesh)return {at,wide}
   root.updateMatrix();turned.updateMatrix();mesh.updateMatrix();const own=(name:string,o:T.Vector3)=>{let b:T.Object3D=bones[by.get(name)!];o.set(0,0,0);while(b!==root){b.updateMatrix();o.applyMatrix4(b.matrix);b=b.parent!}return o},thick=(cover?.thick??0)*1e3
   // The line of the rein in the closed fingers, in millimetres from the middle of the palm: thumb at minus.
   const skew=-n('skew')*rad,line=(o:T.Vector3,z:number,y=0)=>o.set(n('seatX')/1e3+Math.sin(skew)*-z/1e3,(n('seatY')-1.5-thick+y)/1e3,(n('seatZ')+z)/1e3*side)
   own('ring2',at[1]).add(own('little2',e3)).multiplyScalar(.5);at[0].copy(at[1]).add(e3.set(.045,.004,0));at[1].x+=.004;line(at[2],20,-2);line(at[3],0);line(at[4],-19)
   for(const [i,x,y,z] of [[5,91,-43,-28.5],[6,95.6,-55.5,-23],[7,104,-82,-11]])at[i].set(x/1e3,(y-thick)/1e3,z/1e3*side)
   wide[5].set(.9,.15,-.4*side).normalize();wide[6].set(.854,.067,-.5*side).normalize();wide[7].copy(wide[6])
   wide[0].set(0,1,0);wide[1].set(-.2,1,0).normalize();wide[2].set(.8,.6,0).normalize();wide[3].set(1,0,0);wide[4].set(1,0,0)
   for(let i=0;i<8;i++){at[i].applyMatrix4(root.matrix);wide[i].applyQuaternion(root.quaternion)}
   return {at,wide}
  },
  // The pad of a finger, thumb first, in the frame of the parent of root, after `lay`: the spot with which one feels.
  pad(k:number,o:T.Vector3){
   if(!mesh)return o.copy(root.position)
   let b:T.Object3D=bones[by.get(fingers[k]+'3')!];o.set(k?.0115:.0118,k?-.0070:-.0082,0);while(b!==turned){b.updateMatrix();o.applyMatrix4(b.matrix);b=b.parent!}
   turned.updateMatrix();root.updateMatrix();return o.applyMatrix4(turned.matrix).applyMatrix4(root.matrix)
  },
  // Dust from the coat on it, 0 to 1.
  soil(x:number){skin?.dust(x);cover?.dust(x)},
  // What a horse has left on the palm, 0 to 1.
  wet(x:number){skin?.wet(x)},
  // Something close over the palm takes the light from it: up to two balls, in the frame of the parent of root, after `lay`.
  under(k:0|1,at?:T.Vector3,round=.04){const o=skin?.over[k];if(!o)return;if(!at){o.set(0,-9,0,.01);return}root.updateMatrix();p.copy(at).applyMatrix4(m.copy(root.matrix).invert());o.set(p.x,p.y,p.z*side,round)},
  drop(){gone=true;root.removeFromParent();skin?.drop();cover?.drop();mesh?.skeleton.dispose()}
 }
}
