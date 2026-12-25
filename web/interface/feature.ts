// What the interface adds to the game. Found by its name, see docs/threads.md.
import {onRide} from '../app/ride/listen'
import './aids-page'
import './tack-page'
import './duel-page'
import './fence-again-page'
import './lesson-page'
import './weekend-page'
import {rides,stands} from './stuck'
import {hear,hush} from './tell'
onRide({begin(){hush();rides()},event:(e,run,live)=>{if(live)hear(e,run)},step:(run,live)=>{if(live)stands(run)},leave:hush})
