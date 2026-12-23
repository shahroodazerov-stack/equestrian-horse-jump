// What the interface adds to the game. Found by its name, see docs/threads.md.
import {onRide} from '../app/ride/listen'
import './aids-page'
import './lesson-page'
import {hear,hush} from './tell'
onRide({begin:hush,event:(e,run,live)=>{if(live)hear(e,run)},leave:hush})
