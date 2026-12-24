import {Vector3} from 'three'
// Entrance pupil of each camera position in metres. The long zooms on
// the touchline throw the stands out of focus. The chase camera is a
// short lens that holds the whole line to the next fence.
//             Follow Tactical Rider Trackside Overhead Portrait Footwork Grandstand Close-up
const pupils=[.0065,.004,.003,.042,.004,.036,.016,.05,.022]
export function pupil(cam:number){return cam<0?.03:pupils[cam]??.006}
// Movement of the camera during the exposure. It travels with the
// horse, so the ground sweeps by while the pair stays sharp.
export function shutterOpen(cam:number,s:Float32Array,night=false){
 if(s[4]<.35||cam===4)return
 // Behind the horse and in the saddle half a frame of television, so that the
 // ground near the lens is drawn into lines. The long lenses freeze the jump.
 const open=(cam===0||cam===2?1/90:night?1/120:1/190)*Math.min(12,s[4])
 return new Vector3(Math.sin(s[3])*open,0,-Math.cos(s[3])*open)
}
