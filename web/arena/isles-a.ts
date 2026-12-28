// The large pieces in the ring of Athens and London. isle.ts puts them down.
import type {Isle} from './isle'
import {athens} from './isles-a-athens'
import {london} from './isles-a-london'
export const isles:Record<number,readonly Isle[]>={0:athens,9:london}
