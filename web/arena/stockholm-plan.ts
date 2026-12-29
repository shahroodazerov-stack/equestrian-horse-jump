// The plan of the Olympic Stadium of 1912 that all its parts share. The inner wall of the stands is a horseshoe: two straight sides
// and half an ellipse. Measured on the outline of the building in the map, on a picture from the air of a week of the show and on
// photograph 0056 taken from the roof (arenas/real/stockholm/venue.md); the three agree within half a metre. Metres of the game:
// one rides in from the tent at z=60, the marathon gate is at the far end.
import type {P3} from './body'
import {lineOf,type Line} from './real/bowl'
import type {Corner} from '../../content/small'

const {cos,sin,PI,hypot,max,min,round,abs}=Math
export const half=44.8,start=26.5,deep=43,back=132
// How low the green cloth lies under the sand of the ring, which was brought in on a platform.
export const G=-.28
export const inner:Line=lineOf([...Array.from({length:14},(_,i):Corner=>[-half,back+(start-back)*i/14]),...Array.from({length:37},(_,i):Corner=>[-half*cos(PI*i/36),start-deep*sin(PI*i/36)]),...Array.from({length:14},(_,i):Corner=>[half,start+(back-start)*(i+1)/14])])
export const middle=inner.length/2,bay=5.5
// A point of the stands: metres along the wall, outwards from it, and height.
export const at=(s:number,d:number,y:number):P3=>{const p=inner.at(max(0,min(inner.length-.001,s)),d);return [p[0],y,p[2]]}
export const way=(s:number):P3=>{const [x,z]=inner.out(max(0,min(inner.length-.001,s)));return [-z,0,x]}
// The place along the wall that lies at z on the left (-1) or the right (1) straight side.
export const sideAt=(z:number,side:-1|1)=>side<0?back-z:inner.length-(back-z)
// Metres from the wall outwards, near enough for light: the ellipse is taken as a ring.
export const outOf=(x:number,z:number)=>{if(z>start)return abs(x)-half;const u=x/half,v=(start-z)/deep,r=hypot(u,v);return r<.01?-deep:(r-1)*hypot(x,start-z)/r}
// The roof: its front edge hangs over the way between the two banks of seats, clay tiles fall to the outside.
export const roof={d0:7.7,y0:11.2,d1:15.6,y1:7.75}
export const under=(d:number)=>roof.y0-.5-(d-roof.d0)*(roof.y0-roof.y1)/(roof.d1-roof.d0)
export const lower={d:.95,y:1.02,rows:7,up:.36,back:.80},upper={d:8.25,y:3.86,rows:7,up:.37,back:.82},gang=3.46
// What is left of the sky under the roof, for the light in the seats.
export const sky=(x:number,y:number,z:number,ny:number)=>{
 const d=outOf(x,z);if(d<-1||d>roof.d1||y>under(d)+.62)return undefined
 const e=d-roof.d0,a=Math.atan2(roof.y0-y,max(.15,e+1.2))/(PI/2)
 return max(.18,min(1,(e<0?1-.30*max(0,1+e/6):.29+.62*a)*(ny<-.5?.62:1)))
}
export const rounds=(from:number,to:number,step:number)=>{const n=max(1,round((to-from)/step));return Array.from({length:n+1},(_,i)=>from+(to-from)*i/n)}
