// The one shelf of recordings and whoever speaks from it outside a round.
import {app} from '../../app/state'
import {Announcer} from '../ring/announcer'
import {Shelf} from './shelf'
export const shelf=new Shelf(),announcer=new Announcer(shelf,app.audio)
// Whether anybody is heard. Without a recording, or with the slider at nothing, all of
// it is read.
export const aloud=()=>app.cfg.voiceMix>0&&!app.cfg.mute&&shelf.size>0
