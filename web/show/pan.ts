// A lens on a tripod goes along with the pair. They stay sharp, and what lies behind them
// runs while the shutter is open. That is how one sees on television how fast he is.
import type {PerspectiveCamera} from 'three'
import {app} from '../app/state'
import {shutter} from '../view/shutter'
// The number of a camera on a tripod in web/lens.ts.
const tripod=11
export function panning(){
 const open=shutter()
 return (eye:PerspectiveCamera,s:Float32Array,cut:boolean)=>open(eye,tripod,s,!!app.course.night,cut,app.cfg.reduced?0:app.cfg.blur)??{travel:undefined,spin:undefined}
}
