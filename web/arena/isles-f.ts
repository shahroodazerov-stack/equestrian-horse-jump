// The large pieces in the rings of Calgary, Doha, Chantilly and Tokyo.
import type {Isle} from './isle'
import {calgary} from './isles-f-calgary'
import {chantilly} from './isles-f-chantilly'
import {doha} from './isles-f-doha'
import {tokyo} from './isles-f-tokyo'

export const isles:Record<number,readonly Isle[]>={2:calgary,7:doha,12:chantilly,25:tokyo}
