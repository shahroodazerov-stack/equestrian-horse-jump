import {app} from '../app/state'
import type {Touch} from '../sound/touch'
// The sounds of the menus: leather, brass and paper, short and soft. Every page
// says when. What they are made of is in tools/sound/menu.py, how loud they are in
// web/sound/touch.ts. Silent before the first gesture, like everything else.
export type {Touch}
export const sound=(kind:Touch)=>app.audio?.touch(kind)
