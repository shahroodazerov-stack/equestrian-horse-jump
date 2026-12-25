import {Vector3} from 'three'
// Entrance pupil of each camera position in metres. The chip of a television
// camera is two thirds of an inch, so everything between horse and stands is
// sharp: 27 mm at f 2.8 is a pupil of one centimetre. Only the long lens from the
// stand and the portrait of a photographer let the background go. In the saddle it is the pupil of an eye by
// day: ears and hands are a pixel and a half softer than the fence he looks at.
//             Follow Tactical Rider Trackside Overhead Portrait Footwork Grandstand Close-up
const pupils=[.0012,.0012,.0024,.011,.0012,.030,.008,.018,.014]
export function pupil(cam:number){return cam<0?.03:pupils[cam]??.006}
// Seconds that the shutter stays open. ride: behind the horse and in the saddle, set as the
// cameras at a show are. At 1/90 a tuft four metres before the lens was drawn 8 cm long and
// nobody saw the turf. At 1/250 it is 2 cm, and at a gallop the lower edge still streaks.
export const open={ride:1/250,tripod:1/190,night:1/120}
export const exposed=(cam:number,night:boolean)=>cam===0||cam===2?open.ride:night?open.night:open.tripod
// Movement of the camera during the exposure. It travels with the
// horse, so the ground sweeps by while the pair stays sharp.
export function shutterOpen(cam:number,s:Float32Array,night=false){
 // What stands on a tripod does not travel.
 if(s[4]<.35||cam===4||cam===10||cam===11)return
 const far=exposed(cam,night)*Math.min(12,s[4])
 return new Vector3(Math.sin(s[3])*far,0,-Math.cos(s[3])*far)
}
