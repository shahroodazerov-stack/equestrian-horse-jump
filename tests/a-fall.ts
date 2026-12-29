// A round over fences of 1.50 m and more in which he stumbles away from every fence and goes down. Which round that is changes whenever horse
// or rider learn something, so the tests that need one look for it. It nearly always is one of the first.
import {Happens as H,Ends} from '../content/ride-events'
import {ridden} from '../tools/shoot/scripted'
const known=[[73,200,2,1.5],[67,202,2,1.4],[84,200,1,1.5],[82,201,1,1.5],[88,200,1,1.4],[2,201,2,1.5],[6,202,2,1.6]]
export function aFall(version:number){
 const more=[...Array(48).keys()].map(i=>[10+(i>>2),200+i%4,1+(i>>2)%2,1.6])
 for(const [seed,land,horse,rails] of [...known,...more]){
  const run=ridden({rider:'good',seed,land,horse,rails,version}),down=run.rec.events.find(e=>e.type===H.Solid),blow=run.rec.events.findLast(e=>e.type===H.Stumble)
  if(run.rec.result!.status===Ends.Unsafe&&down?.index===-1&&blow&&down.tick>blow.tick+30&&down.tick<blow.tick+240)return {run,down,blow}
 }
 throw new Error('Nobody falls any more')
}
