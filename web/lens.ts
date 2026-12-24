import {Vector3} from 'three'
// Entrance pupil of each camera position in metres. The chip of a television
// camera is two thirds of an inch, so everything between horse and stands is
// sharp: 27 mm at f 2.8 is a pupil of one centimetre. Only the long lens from the
// stand and the portrait of a photographer let the background go.
//             Follow Tactical Rider Trackside Overhead Portrait Footwork Grandstand Close-up
const pupils=[.0012,.0012,.0008,.011,.0012,.030,.008,.018,.014]
export function pupil(cam:number){return cam<0?.03:pupils[cam]??.006}
// Movement of the camera during the exposure. It travels with the
// horse, so the ground sweeps by while the pair stays sharp.
export function shutterOpen(cam:number,s:Float32Array,night=false){
 // What stands on a tripod does not travel.
 if(s[4]<.35||cam===4||cam===10||cam===11)return
 // Behind the horse and in the saddle half a frame of television, so that the
 // ground near the lens is drawn into lines. The long lenses freeze the jump.
 const open=(cam===0||cam===2?1/90:night?1/120:1/190)*Math.min(12,s[4])
 return new Vector3(Math.sin(s[3])*open,0,-Math.cos(s[3])*open)
}
