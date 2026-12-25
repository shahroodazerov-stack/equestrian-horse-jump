import type {Isle} from './isle'
import {falsterbo} from './isles-c-falsterbo'
import {rotterdam} from './isles-c-rotterdam'
import {stockholm} from './isles-c-stockholm'
import {sydney} from './isles-c-sydney'
import {tropez} from './isles-c-tropez'

export const isles:Record<number,readonly Isle[]>={15:stockholm,17:rotterdam,18:falsterbo,26:sydney,28:tropez}
