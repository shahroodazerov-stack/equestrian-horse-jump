// The large pieces in the rings of Rio, Wellington, Shanghai, Cascais and New York.
import type {Isle} from './isle'
import {cascais} from './isles-d-cascais'
import {newyork} from './isles-d-newyork'
import {rio} from './isles-d-rio'
import {shanghai} from './isles-d-shanghai'
import {wellington} from './isles-d-wellington'

export const isles:Record<number,readonly Isle[]>={19:wellington,21:newyork,23:rio,24:shanghai,29:cascais}
