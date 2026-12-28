// The large pieces in the rings of Rio, Shanghai and Cascais.
import type {Isle} from './isle'
import {cascais} from './isles-d-cascais'
import {rio} from './isles-d-rio'
import {shanghai} from './isles-d-shanghai'

export const isles:Record<number,readonly Isle[]>={23:rio,24:shanghai,29:cascais}
