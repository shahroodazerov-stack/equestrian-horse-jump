// The winner greets the stand five ways, and his face goes with each of them: a shout under the fist, a word of thanks to
// the last row, a word that only the mare hears, lips closed over the hand on the heart. And the fist that goes up is empty.
import assert from 'node:assert/strict'
import {SkinnedMesh,Vector2} from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {poseOf} from './behind-kit'
import {mare} from '../rig-canvas'
import {actOf,lasts,moment,wayOf} from '../../web/people/ride-moments'
import {shapes} from '../../web/people/face-shapes'
const say=process.env.SAY?console.log:()=>{},ways=[0,1,2,3,4],hand=['fist','wave','both arms','her','heart']
const faceOf=(who:number,way:number,t:number)=>{const nth=ways.find(k=>wayOf(who,k)===way)!,a=actOf({name:'stand',t,nth},who)!;return {...a.face,hush:a.hush??0}}

for(let who=0;who<6;who++){
 // Two of them are never one face: somewhere on the way a movement differs by a third of all it can do.
 for(const a of ways)for(const b of ways)if(a<b){
  let most=0;for(let t=.1;t<2.6;t+=.05){const x=faceOf(who,a,t),y=faceOf(who,b,t);for(const n of [...shapes,'close'] as const)most=Math.max(most,Math.abs(x[n]-y[n]))}
  assert(most>.33,`${who}: ${hand[a]} and ${hand[b]} have one face, ${most.toFixed(2)}`)
 }
 assert(faceOf(who,0,1).jaw>.4,who+': the fist goes up without a shout')
 // Moved: no grin under the hand on the heart, the lips together and the lids down. Then he can laugh.
 const heart=faceOf(who,4,.75),after=faceOf(who,4,2.1);assert(heart.hush>.7&&heart.grin<.25&&heart.press>.35&&heart.close>.5,who+': the hand on the heart comes with a grin');assert(after.hush<.05&&after.grin>.3&&after.close<.35,who+': he does not laugh afterwards')
 assert(faceOf(who,3,.7).hush>.4&&faceOf(who,3,2).jaw>.3,who+': the word for her is as loud as the one for the stand')
 // It moves like a face: nothing in it jumps, and at the end nothing is left.
 let fast=0;for(const way of ways){for(let t=0;t<lasts.stand+.8;t+=1/120){const x=faceOf(who,way,t),y=faceOf(who,way,Math.min(t+1/120,lasts.stand+.79));for(const n of [...shapes,'close','hush'] as const)fast=Math.max(fast,Math.abs(x[n]-y[n]))}
  const end=faceOf(who,way,lasts.stand+.78);assert(shapes.every(n=>end[n]<.02)&&end.close<.02&&end.hush<.02,who+': something of '+hand[way]+' stays in his face')}
 say(who,'the fastest movement in a tick',fast.toFixed(3));assert(fast<.09,who+': his face jumps, '+fast.toFixed(3)+' in a tick')
}

// ---- The piece of rein in the fist stays with the hand that holds both ----------------------------------------
{
 const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe');await loadRider(0)
 const run=ridden({rider:'good'}),actor=pair(await mare(true),0,0,true,run.course,false,{...lookOf(0),who:0}),suit=(()=>{let s:any;actor.root.traverse(o=>{if(o.name==='Rider suit')s=o});return s as SkinnedMesh})(),empty=suit.userData.sleeve.empty_.value as Vector2
 for(const way of ways){
  const nth=ways.find(k=>wayOf(0,k)===way)!,at=(t:number)=>{moment(actor,'stand',t,{nth,side:1});poseOf(actor,run,1250);return empty.toArray()}
  const [l,r]=at(way===3?2.2:1);assert(r>.9,'a piece of rein hangs out of the hand that greets: '+hand[way]);assert(way===2?l>.9:l<.05,'both reins lie in the left hand: '+hand[way])
  assert(at(-1).every(v=>v<.01),'the reins are back in both hands')
 }
}
console.log('Five greetings, five faces, and nothing in the fist that goes up')
