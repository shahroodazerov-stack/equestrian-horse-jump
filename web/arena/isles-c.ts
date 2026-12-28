import type {Isle} from './isle'
import {rotterdam} from './isles-c-rotterdam'
import {stockholm} from './isles-c-stockholm'
import {sydney} from './isles-c-sydney'

export const isles:Record<number,readonly Isle[]>={15:stockholm,17:rotterdam,26:sydney}
