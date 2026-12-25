// The yard says here what it adds to the game.
import {Happens,St} from '../../content/ride-events'
import {barredFor} from '../../content/yard/breeding'
import {slate} from '../../content/yard/monday'
import {app} from '../app/state'
import {onRide} from '../app/ride/listen'
import type {Career,State} from '../career'
import {coreVersion} from '../ride/core'
import {explain,type Shown} from './effect'
import {moment,type Life} from './life'
import {firstThing,lineOf} from './monday'
import {hooks} from './hooks'
import {kept as habits} from './habits'
import {habitsIn} from './habits-kept'
import {sellYoung,sought,toField} from './shelf'
import {keep,lifeOf} from './record'
import {afterRide,afterWeek,kept,nightFalls,settleUp} from './calendar'
import './pages/yard'
import './pages/week'
import './pages/night'
import './pages/stud'
import './pages/rosettes'
import './pages/years'
import './pages/field'
import './pages/lane'
import './pages/home-ride'
import './pages/evening'
import './pages/hall'
import './pages/homecoming'
import './pages/last-round'
import './pages/bucket'
import './pages/clip'
import './pages/loose'
import './pages/snow'
import './pages/monday'

// The yard has no season of its own to ask for, so it counts the years behind it.
const seasonOf=(y:{books?:unknown[]})=>Math.max(1,y.books?.length??1)
// What his riders have made of him is seen from here on. Without this line every horse is as he was.
habits.of=horse=>habitsIn(app.disk?.career,horse)
hooks.record=(y,h)=>{const at=moment(seasonOf(y as {books?:unknown[]}),y.week);return keep(y,{...h},lifeOf(y,h,at),at).record!}
hooks.week=(y,season,away)=>{
 afterWeek(y as State,season,away,!!(y as State).past)
 // Hay for those in the field. A career that is played by a script pays itself.
 const c=app.disk?.career;if(c?.state===y)settleUp(c)
}
hooks.night=y=>nightFalls(y as State)
hooks.field=(y,h,season)=>{const at=moment(season,y.week);toField(y as State,h as State['horses'][number],lifeOf(y,h,at),at)}
hooks.barred=(y,h,season)=>{const why=kept(y as State,h as State['horses'][number],season);return why?barredFor(why,h.name):''}
hooks.show=(h,l)=>{const q=h.id?lineOf(app.disk?.career,{...h,id:h.id},l as Life):undefined;return q&&slate(q)}
hooks.leg=h=>{const c=app.disk?.career,own=c?.state?.horses.find(q=>q.id===h.id),q=own&&firstThing(c,own);return q?.do==='leg'?q.leg:undefined}
hooks.sought=c=>sought(c as Career)
hooks.sold=(c,id,price)=>!sellYoung(c as Career,id,price)
// The round is told before the career has booked it, while its ticket is open.
// At each take-off it is written down what the two signs of the ride show. Who
// goes back a few seconds rides the fence again, and the last time counts.
const shown=new Map<number,Shown>()
onRide({
 begin(){shown.clear()},
 event(e,run,live){if(live&&e.type===Happens.TakeOff&&run.version>=coreVersion)shown.set(e.index,[e.index,run.s[St.Heat],run.s[St.Tank]])},
 end(ride){
  if(!ride.c.entry)return
  const c=app.disk?.career,y=c?.state,h=y?.visit?.live?y.horses.find(q=>q.name===ride.c.entry!.horse):undefined
  if(c&&y&&h){const at=moment(c.season,y.week);explain(ride,lifeOf(y,h,at),at,[...shown.values()].sort((a,b)=>a[0]-b[0]))}
  afterRide(c,ride)
 }
})
