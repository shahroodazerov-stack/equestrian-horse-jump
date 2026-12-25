// The English lines. Another language is another table with its own lines and
// its own ids, written from the same facts. docs/commentary.md says how.
import type {Tongue} from '../commentary'
import {again} from './en/again'
import {detail} from './en/detail'
import {duo} from './en/duo'
import {face} from './en/face'
import {fromHere} from './en/again-from-here'
import {going} from './en/going'
import {home} from './en/home'
import {newcomer,newcomerOut} from './en/newcomer'
import {place} from './en/place'
import {program} from './en/program'
import {result} from './en/result'
import {ride} from './en/ride'
import {rival} from './en/rival'
import {rounds} from './en/rounds'
import {single} from './en/single'
import {split} from './en/split'
import {talk} from './en/talk'
import {trouble} from './en/trouble'
import {walk} from './en/walk'
import {woods} from './en/woods'
import {after,before,horse,inside,number,opens,rider,say} from './en/words'

// The two at the microphone belong to this game and to nobody else.
export const en:Tongue={voices:{caller:'Fergal Dunmore',expert:'Isolde Farrant'},pace:2.6,say,inside,number,rider,horse,before,after,opens,
 lines:[...walk,...ride,...detail,...going,...trouble,...result,...place,...talk,...single,...duo,...rounds,...program,...again,...face,...rival,...newcomer,...fromHere,...split,...home],woods:[...woods,...newcomerOut]}
