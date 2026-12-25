// The large pieces in the ring of Athens, Dublin, Rome, London and Mexico City. isle.ts puts them down.
import type {Isle} from './isle'
import {athens} from './isles-a-athens'
import {dublin} from './isles-a-dublin'
import {london} from './isles-a-london'
import {mexico} from './isles-a-mexico'
import {rome} from './isles-a-rome'
export const isles:Record<number,readonly Isle[]>={0:athens,3:dublin,4:rome,9:london,22:mexico}
