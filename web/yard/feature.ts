// The yard says here what it adds to the game.
import {moment} from './life'
import {hooks} from './hooks'
import {keep,lifeOf,settle} from './record'
import {pass} from './week'
import './pages/yard'

// The yard has no season of its own to ask for, so it counts the years behind it.
const seasonOf=(y:{books?:unknown[]})=>Math.max(1,y.books?.length??1)
hooks.record=(y,h)=>{const at=moment(seasonOf(y as {books?:unknown[]}),y.week);return keep(y,{...h},lifeOf(y,h,at),at).record!}
hooks.week=(y,season,away)=>{
 settle(y,season);const at=moment(season,y.week)
 for(const h of y.horses){const gone=away.includes(h.id);keep(y,h,pass(lifeOf(y,h,at),{away:gone,rounds:gone?3:0,tall:1,plan:h.plan,vet:y.works.care??0},at),at)}
}
