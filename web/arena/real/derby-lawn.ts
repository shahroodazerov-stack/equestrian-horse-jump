// What stands in the grass of Falsterbo the whole week, whatever is ridden: the obstacles of the derby. The course
// builder draws them grey on every plan and lays his way round them. A wall of field stones, two ditches and a slanting
// one with boards over them, and the long hollow before the timber stand with a ditch across its middle. At the end of
// each stand thujas, clipped once a year and yellow where the sun gets at them. The places: docs/venues/falsterbo.md.
import * as T from 'three'
import type {P3} from '../body'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {Work} from '../parts'
import type {Leaves} from '../planters-leaves'
import {paint} from '../surfaces'
import {fieldWall} from './field-wall'
import {garden} from './hedge'
import type {Stage} from './stage'
import {thujas,type Thuja} from './thuja'
import {aside} from './yard'

const {PI,sin,cos,round,max,min}=Math
// One thuja. The wind comes from the left all year, and the shears once.
const thuja=(all:Thuja[],x:number,z:number,h:number,w:number,seed:number)=>all.push({x,z,w,h,seed,lean:.03+.05*lot([seed,2,1811]),foot:lot([seed,4,1811])<.4?.07:0})
// The wall itself is in field-wall.ts. Here are the posts of tarred oak at both ends, on which the poles hang in the derby, and the grass that no mower gets at.
function wall(k:Work,l:Leaves,f:Face,s:Stage){
 const {b,low}=k,W=2.02,r=(i:number,j:number)=>lot([i,j,1813]);fieldWall(aside(s),f,low)
 for(const e of [-1,1])for(const o of [-.42,.42])f.box(paint('timber',0x4a3b2d),e*(W+.10)-.06,e*(W+.10)+.06,0,1.56-.06*(o>0?1:0),o-.06,o+.06,'b')
 for(let i=0;i<(low?16:150);i++){const e=i%2?1:-1,p=f.at(-W-.15+(2*W+.3)*r(i,20),0,e*(.31+.17*r(i,21)**1.4));l.tuft('grass',p[0],p[1]-.02,p[2],.13+.10*r(i,22),.08+.17*r(i,23)**2.2,low?2:3,{tint:r(i,26)<.3?new T.Color(1.55+.3*r(i,24),1.18,.62):new T.Color(1.02+.34*r(i,24),.92+.16*r(i,25),.44)})}
}
// A ditch that nobody jumps today: a frame of railway sleepers, and boards over it. They have been wet and dry so often that none lies flat.
function covered(k:Work,f:Face,l:number,w:number,seed:number){
 const {b,low}=k,r=(i:number,j:number)=>lot([i,j,1814+seed]),frame=paint('timber',0x443a30),n=round(l/(low?.7:.235))
 for(const e of [-1,1]){f.box(frame,-l/2-.12,l/2+.12,0,.115,e*w/2-.13,e*w/2+.13,'b');f.box(frame,e*(l/2+.02)-.11,e*(l/2+.02)+.11,0,.10,-w/2,w/2,'b')}
 for(let i=0;i<n;i++){const u=-l/2+l*(i+.5)/n,t=.74+.40*r(i,1),y=.078+.012*r(i,2),d=.010*(r(i,3)-.5);washed(b,[t,t*(.98+.04*r(i,4)),t*.97],()=>b.bar(paint('timber',0x8b8170),f.at(u,y+d,-w/2+.02+.05*r(i,5)),f.at(u,y-d,w/2-.02-.05*r(i,6)),l/n-.018,.045))}
}
// The hollow: a strip of low ground that one rides down into, over the ditch at the bottom, and out again. Seen from the
// stand two rows of short rails with a gap where the horses are led through, and bushes that hold the corners.
function hollow(k:Work,x:number,z:number,half:number,wide:number){
 const {b,low}=k,W=paint('timber',0x6b5a47),r=(i:number,j:number)=>lot([i,j,1816])
 for(const e of [-1,1]){const n=low?4:7;for(let i=0;i<n;i++){if(i===(n>>1))continue;const u0=x-half+1.0+(2*half-2)*i/n+.10,u1=x-half+1.0+(2*half-2)*(i+1)/n-.24,o=z+e*wide+.05*(r(i,e+2)-.5);b.pipe(W,[[u0,.34+.03*r(i,4),o],[u1,.34+.03*r(i,5),o+.03]],.062,low?5:8,.056,true);for(const u of [u0+.22,u1-.22])b.pipe(W,[[u,0,o+.09],[u,.46+.05*r(i,6),o+.09]],.05,low?4:6,.045,true)}}
 covered(k,new Face(b,x,0,z,PI/2),5.4,2.0,3)
}
export const lawn={wall:[-29.6,6.6],long:[27.8,-27.4],slant:[2.8,13.4],far:[4.2,-57.2],hollow:[13.3,44.2]} as const
export function derbyLawn(k:Work,s:Stage){
 const {b,low}=k,g=garden(18,low,81),l=g.l,r=(i:number)=>lot([i,0,1817]),bushes:Thuja[]=[];let n=0
 // Two and two they stand, and no gardener ever planted a pair of the same size.
 const pair=(x:number,z:number,yaw:number,gap:number,h=2.15)=>{n++;for(const e of [-1,1])thuja(bushes,x+e*gap*cos(yaw)+.10*(r(n*4+e)-.5),z-e*gap*sin(yaw)+.10*(r(n*4+e+9)-.5),h*(.90+.20*r(n*7+e)),1.42*(.88+.24*r(n*7+e+3)),n*10+e)}
 const [wx,wz]=lawn.wall;wall(k,l,new Face(b,wx,0,wz,0),s);for(const e of [-1,1])pair(wx+e*2.95,wz,PI/2,.62,e<0?2.3:2.1)
 const [lx,lz]=lawn.long;covered(k,new Face(b,lx,0,lz,0),7.0,3.6,1);for(const e of [-1,1])pair(lx+e*4.15,lz,PI/2,1.15,2.0)
 const [sx,sz]=lawn.slant;covered(k,new Face(b,sx,0,sz,-PI/4),4.4,2.2,2);for(const e of [-1,1])pair(sx+e*2.05,sz+e*2.05,PI/4,.72,1.95)
 const [fx,fz]=lawn.far;covered(k,new Face(b,fx,0,fz,PI/2),4.0,2.2,4);for(const e of [-1,1])pair(fx,fz+e*2.6,0,.66,1.75)
 const [hx,hz]=lawn.hollow;hollow(k,hx,hz,10.6,3.3);for(const x of [-10.3,0,10.3])for(const e of [-1,1])pair(hx+x,hz+e*3.45,e*.2,x?.68:.75,x?2.0:1.8)
 // Under them, where the mower turns away, ferns and long grass have grown together into a skirt (0195, 0115).
 for(const [i,q] of bushes.entries()){const c=(j:number)=>lot([i,j,1818]),full=c(1)<.62,m=low?5:full?17:9;for(let j=0;j<m;j++){const a=6.283*(j+.7*c(j+20))/m,R=q.w/2*(.93+.30*c(j+40)),x=q.x+R*cos(a),z=q.z+R*sin(a);if(full&&c(j+60)<.74)l.tuft('fern',x,-.02,z,.46+.26*c(j+80),.30+.22*c(j+100),low?2:3,{ao:.72,tint:new T.Color(.46+.2*c(j+120),.60+.16*c(j+130),.26),yaw:a});else l.tuft('grass',x,-.02,z,.16+.10*c(j+80),.16+.20*c(j+100),low?2:3,{ao:.80,tint:new T.Color(.74+.26*c(j+120),.76+.16*c(j+130),.26)})}}
 g.end(aside(s));thujas(aside(s),bushes,low)
}
