// One moment for each course. The horses that race him in Montana are older and live in ../broodmares.ts.
import type {Plan} from './cue'
import {murmuration} from './murmuration'
import {tricolour} from './tricolour'
import {train} from './train'
import {avenue} from './avenue'
import {deer} from './deer'
import {balloons} from './balloons'
import {macaws} from './macaws'

const plans:Partial<Record<string,Plan>>={shore:murmuration,lavender:tricolour,heather:train,blossom:avenue,autumn:deer,bluegrass:balloons,jungle:macaws}
export const planOf=(land:string|undefined)=>land?plans[land]:undefined
export type {Moment} from './cue'
