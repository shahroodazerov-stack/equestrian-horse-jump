// The yard says here what it adds to the game.
import {barredFor} from '../../content/yard/breeding'
import {app} from '../app/state'
import {onRide} from '../app/ride/listen'
import type {Career,State} from '../career'
import {moment} from './life'
import {hooks} from './hooks'
import {sellYoung,sought} from './shelf'
import {keep,lifeOf} from './record'
import {afterRide,afterWeek,kept,nightFalls,settleUp} from './calendar'
import './pages/yard'
import './pages/week'
import './pages/night'
import './pages/stud'
import './pages/field'
import './pages/lane'
import './pages/evening'
import './pages/bucket'

// The yard has no season of its own to ask for, so it counts the years behind it.
const seasonOf=(y:{books?:unknown[]})=>Math.max(1,y.books?.length??1)
hooks.record=(y,h)=>{const at=moment(seasonOf(y as {books?:unknown[]}),y.week);return keep(y,{...h},lifeOf(y,h,at),at).record!}
hooks.week=(y,season,away)=>{
 afterWeek(y as State,season,away)
 // Hay for those in the field. A career that is played by a script pays itself.
 const c=app.disk?.career;if(c?.state===y)settleUp(c)
}
hooks.night=y=>nightFalls(y as State)
hooks.barred=(y,h,season)=>{const why=kept(y as State,h as State['horses'][number],season);return why?barredFor(why,h.name):''}
hooks.sought=c=>sought(c as Career)
hooks.sold=(c,id,price)=>!sellYoung(c as Career,id,price)
// The round is told before the career has booked it, while its ticket is open.
onRide({end:ride=>{if(ride.c.entry)afterRide(app.disk?.career,ride)}})
