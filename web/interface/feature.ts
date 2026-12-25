// What the interface adds to the game. Found by its name, see docs/threads.md.
import {onRide} from '../app/ride/listen'
import './aids-page'
import './tack-page'
import './duel-page'
import './cities'
import './fence-again-page'
import './lesson-page'
import './weekend-page'
import {rides,stands} from './stuck'
import {past,sees,sets} from './steer-cue'
import {hear,hush} from './tell'
onRide({begin(run){hush();rides();sets(run)},event:(e,run,live)=>{if(live){hear(e,run);past(e,run)}},step:(run,live)=>{if(live){stands(run);sees(run)}},leave:hush})
