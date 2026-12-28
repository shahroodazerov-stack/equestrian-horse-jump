// The large pieces in the ring of Athens, Rome and London. isle.ts puts them down.
import type {Isle} from './isle'
import {athens} from './isles-a-athens'
import {london} from './isles-a-london'
import {rome} from './isles-a-rome'
export const isles:Record<number,readonly Isle[]>={0:athens,4:rome,9:london}
