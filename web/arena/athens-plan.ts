// Markopoulo in numbers. The stand, the path before it and the right rail are bent round one point far away on the left. Everything on
// that side is written as an angle round this point (0 is square across the ring, more is towards the gate), a height and a radius.
// Measured from an aerial picture and four photographs: arenas/real/athens/venue.md.
import type {P3} from './body'

const {PI,sin,cos,atan2,sqrt}=Math
export const centre=[-217,-9.2] as const
export const bent=(deg:number,y:number,r:number):P3=>{const a=deg*PI/180;return [centre[0]+r*cos(a),y,centre[1]+r*sin(a)]}
// Who sits or stands there and looks into the ring.
export const facing=(deg:number)=>atan2(-cos(deg*PI/180),-sin(deg*PI/180))
export const degrees=(metres:number,r:number)=>metres/r*180/PI
// The right rail, the wall of the stand, and the two ends of the stand.
export const rail=266,front=274.5,ends=[-12.35,15.35] as const
// The rail on the left, by how far up the ring.
export const left=(z:number)=>178-sqrt(223.7*223.7-(z+1)*(z+1))
export const far=-62.4
// How high the square lies round the hollow of the ring.
export const square=4.7
export const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
