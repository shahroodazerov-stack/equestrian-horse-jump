// The barn has laid a stiff sheet of straw into the box, a hand high in the middle and two at the walls. Nothing presses it down, so
// whoever stood on the floor stood in it to over the hooves, and every leg ended in a pale stump. Where feet are looked at it is trodden
// to two fingers: the hoof stands on it with its horn, its coronet and the pastern over them.
import type * as T from 'three'
export function trodden(box:T.Object3D){
 const sheet=box.getObjectByName('room-straw');if(sheet){sheet.scale.y=.42;sheet.position.y=-.004}
}
