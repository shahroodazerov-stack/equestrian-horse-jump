// The large pieces in the rings of Monaco, Miami, Vejer and Barcelona.
import type {Isle} from './isle'
import {monaco} from './isles-e-monaco'
import {vejer} from './isles-e-vejer'
import {barcelona} from './isles-e-barcelona'

export const isles:Record<number,readonly Isle[]>={6:monaco,30:vejer,31:barcelona}
