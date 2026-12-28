// Which places bring a set of fences of their own (gear.ts). No drawing here: the physics reads it.
import {bercyGear} from '../bercy-gear'
import type {Gear} from './gear'
export const gears:Record<number,Gear>={32:bercyGear}
