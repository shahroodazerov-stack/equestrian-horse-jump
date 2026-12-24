// What a week at home is called in two words, and what the ride with the trainer brings.
import {tr} from './text'
import type {Skill} from './exercises'
export const names:Record<Skill,string>={oxer:tr`Oxers`,double:tr`The double`,late:tr`Going forward`,water:tr`Water`,turn:tr`Tight turns`,calm:tr`Short strides`,line:tr`Narrow fences`,distance:tr`Counting strides`}
const rail=tr`1 rail less in 3 rounds`
export const lines:Record<Skill,string>={oxer:rail,double:rail,late:tr`more strength for the last fences`,water:tr`a horse that looks less`,turn:rail,calm:tr`a horse that trusts you more`,line:rail,distance:rail}
