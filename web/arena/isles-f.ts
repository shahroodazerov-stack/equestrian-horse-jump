// The large pieces in the ring of Doha.
import type {Isle} from './isle'
import {doha} from './isles-f-doha'
import {tokyo} from './isles-f-tokyo'

export const isles:Record<number,readonly Isle[]>={7:doha,25:tokyo}
