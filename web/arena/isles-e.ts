// The large pieces in the rings of Monaco, Versailles, Miami, Vejer and Barcelona.
import type {Isle} from './isle'
import {monaco} from './isles-e-monaco'
import {versailles} from './isles-e-versailles'
import {miami} from './isles-e-miami'
import {vejer} from './isles-e-vejer'
import {barcelona} from './isles-e-barcelona'

export const isles:Record<number,readonly Isle[]>={6:monaco,11:versailles,20:miami,30:vejer,31:barcelona}
