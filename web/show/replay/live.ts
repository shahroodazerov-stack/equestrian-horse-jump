// The film of the round that is being ridden. It grows tick by tick, so that the deciding
// fence can be shown a few seconds after the finish and nobody waits for it.
import {coreVersion} from '../../ride/core'
import type {Run} from '../../run'
import {onRide} from '../../app/ride/listen'
import type {Ride} from '../../vault'
import {Stock} from './stock'
let now:{run:Run,film:Stock,ride?:Ride}|undefined
onRide({
 begin(run,c){now=!run.replaying&&!run.from&&!c.land&&(c.mode===0||c.mode===3)&&run.version>=coreVersion?{run,film:new Stock(run as never,c,true)}:undefined},
 event(e,run,live){if(live&&now?.run===run&&!now.ride)now.film.event(e,run as never)},
 step(run,live){if(live&&now?.run===run&&!now.ride)now.film.step(run.s)},
 end(ride,run){if(now?.run===run)now.ride=ride}
})
// The film of this ride, if it was the last one, and the run it was made with.
export const taken=(r:Ride)=>now&&(now.ride??now.run.rec)===r&&now.run.finished?now:undefined
