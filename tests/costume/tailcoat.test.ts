// The dressage coat is one coat: its tails begin at both side seams, lie close on the cloth above them at the
// waist, narrow in one curve round the hip and are long enough for the back of the saddle. They used to be two
// ribbons in the middle of the back, with a gap to the coat.
//   npx tsx tests/costume/tailcoat.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
import {JOINTS} from '../../web/people/ride-tails'
const {loadRider}=await import('../../web/rider'),riders=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5]
await Promise.all(riders.map(loadRider))
for(const who of riders){
 // A show coat has no tails in its list of triangles, but they are in the file.
 const {person}=(await ride(who,'halt',false)).actor;let suit!:SkinnedMesh
 person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 const {position:p,_rest:rest}=suit.geometry.attributes,mm=32767/1000,wool:Vector3[]=[],waist:{at:Vector3,out:number}[]=[];let hem=0,long=0,n=0
 for(let i=0;i<p.count;i++){
  const what=pieces[Math.round(rest.getW(i)*mm)],at=new Vector3().fromBufferAttribute(p,i)
  if(what==='wool'&&at.y<.25&&at.y>.05&&Math.abs(at.z)<.2)wool.push(at)
  if(what!=='tails')continue
  // How far out from the middle, and how far down. The file holds halves of metres.
  const out=rest.getX(i)*2,down=rest.getY(i)*2;n++;long=Math.max(long,down);if(down<.004)waist.push({at,out});if(down>.6)hem=Math.max(hem,out)
 }
 const broad=Math.max(...waist.map(w=>w.out)),off=Math.max(...waist.map(w=>Math.min(...wool.map(c=>c.distanceTo(w.at)))))
 console.log(who,n,'points,',(broad*100).toFixed(0),'cm broad at the waist,',(hem*100).toFixed(0),'at the hem,',(long*100).toFixed(0),'long,',(off*1000).toFixed(0),'mm off the coat')
 assert(broad>.19&&broad<.28,'they reach the side seam, and the left one laps over the right one');assert(hem>.12&&hem<.18,'and are a hand and a half broad below');assert(long>.6&&long<.8,`${JOINTS} joints carry them`);assert(off<.016,'no gap at the waist')
}
