// The large pieces in the rings of Hamburg, Hickstead, Aachen, St. Gallen and La Baule.
import type {Isle} from './isle'
import {aachen} from './isles-b-aachen'
import {hamburg} from './isles-b-hamburg'
import {hickstead} from './isles-b-hickstead'
import {labaule} from './isles-b-labaule'
import {stgallen} from './isles-b-stgallen'
export const isles:Record<number,readonly Isle[]>={1:aachen,10:hickstead,13:labaule,14:hamburg,16:stgallen}
