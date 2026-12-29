// Which places bring a set of fences of their own (gear.ts). No drawing here: the physics reads it.
import {bercyGear} from '../bercy-gear'
import {londonGear} from '../london-gear'
import {stockholmGear} from '../stockholm-gear'
import {palexpoGear} from '../palexpo-gear'
import {shaqabGear} from '../shaqab-gear'
import type {Gear} from './show-fences'
export const gears:Record<number,Gear>={7:shaqabGear,8:palexpoGear,9:londonGear,15:stockholmGear,32:bercyGear}
