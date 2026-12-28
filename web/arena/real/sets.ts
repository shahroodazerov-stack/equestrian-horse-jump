// The drawings that go with lorries.ts, piece by piece. A set brings its own paint: nothing of it is
// mixed with another one, because a course builder never does.
import type {Job} from '../fences-parts'
import type {Tones} from '../fence-posts'
import type {Under} from '../fence-kinds'
import type {Layout} from '../../poles'
import {shanghai} from '../shanghai-fences'
import {tokyo} from '../tokyo-fences'
import {sydney} from '../sydney-fences'
import {athens} from '../athens-fences'
import {alula} from '../alula-fences'
// One wing, drawn as all wings are (fences-parts.ts). `left` is the hand it stands on, for a set
// whose two wings are not the same thing.
export type Side=Job&{left:boolean,seed:number,z:number}
export type JumpSet={paint:Tones,
 // The poles from the top down, the last one for all that follow. `back` is the far plane of a spread.
 poles:readonly Layout[],back?:Layout,
 // Colour of the upright if it is not white, and false if the wing brings its own.
 post?:number|false,
 wing:(j:Side)=>void,
 // Under the poles up to the height that lorries.ts gives, and what lies flat and gives way.
 fill?:(j:Under)=>void,ground?:(j:Under)=>void}
export const setOf=(d:{site:number,own?:number}|undefined):JumpSet|undefined=>d?.own===undefined?undefined:sets[d.site]?.[d.own]
export const sets:Partial<Record<number,readonly JumpSet[]>>={0:athens,24:shanghai,25:tokyo,26:sydney,27:alula}
