// The English lines. Another language is another table with its own lines and
// its own ids, written from the same facts. docs/commentary.md says how.
import type {Line} from '../commentary'
import {detail} from './en/detail'
import {going} from './en/going'
import {place} from './en/place'
import {result} from './en/result'
import {ride} from './en/ride'
import {talk} from './en/talk'
import {trouble} from './en/trouble'
import {walk} from './en/walk'

// The two at the microphone. They belong to this game and to nobody else.
export const voices={caller:'Fergal Dunmore',expert:'Isolde Farrant'} as const
export const en:readonly Line[]=[...walk,...ride,...detail,...going,...trouble,...result,...place,...talk]
