// The shape of the great hall, once. The glass, the ribs, the end lights, the
// shadow on the sand and the light in the hall all read it from here.
// Metres in the arena. The hall stands round the ring that content/small.ts gives it:
// eighteen metres from every rail to the wall, so the nave runs along z and its middle,
// where the crossing lies, is the middle of the ring at z 9.
import {floorAt} from '../../content/small'
const {sin,cos,PI,sqrt,hypot,asin,max,abs}=Math
export type P3=readonly [number,number,number]

const field=floorAt(5),room=18
// The rail of the ring: x to either side, z of the far end and of the end with the gate.
export const ring={x:field.half+1,far:-field.north-1,near:field.south+1,gate:field.gate}
const wide=ring.x+room,far=room-ring.far,near=ring.near+room,long=(far+near)/2
// The wall with its gallery: side 0 is the far end, 1 the left as one rides in, 2 the gate
// end, 3 the right. d: how far it stands from x 0 or z 0. half: how far it reaches to either
// side of its own middle, which is x 0 at the ends and z `mid` on the long sides. bays: arches.
export const gallery={floor:10.42,rail:1.05,mid:(near-far)/2,d:[far,wide,near,wide],half:[wide,long,wide,long],bays:[10,16,10,16],
 // Where a pair of ribs comes down through the balcony of both long sides (z), and how much of it they take.
 ribs:[] as number[],ribWide:3.2,
 // Half of what the great stair takes of the balcony at the far end, and the back of the screen on that wall.
 stair:10.4,screen:{x:-27,z:.95-far,half:6.4,low:8.3}}
// A point of a side: u along it from its middle, o in front of the wall.
export const onSide=(side:number,u:number,y:number,o:number):P3=>{const a=side*PI/2,q=gallery.d[side]-o;return [-q*sin(a)+u*cos(a),y,-q*cos(a)-u*sin(a)+(side%2?gallery.mid:0)]}
export const bay=2*long/gallery.bays[1]

// Skin of glass: half an ellipse that would touch the ground plane of the ribs
// at `spring`, of which only the part above the eaves is there. z: the middle of it.
export const nave={half:wide+1.6,spring:11,rise:34,eave:20,length:2*long+10,chords:24,z:gallery.mid}
// The two rails of a rib. They stand clear of the wall and come down to the floor.
export const ribs={outer:[wide-.1,33.6],inner:[wide-2.3,31.3],foot:1.25}
// Either side of the crossing a second barrel looks out through a half round window.
export const cross={radius:25,plane:wide+3.2,pier:3*bay,bays:[5,10]}
export const dome={radius:21,spring:46.6,height:14}
// The piers that carry a pair of ribs, from the crossing. The first pair is the great one.
export const paired=[-4,-2,0].map(j=>j*bay-cross.pier).concat([0,2,4].map(j=>cross.pier+j*bay))
gallery.ribs.push(...paired.map(z=>nave.z+z))
// Trusses that the show has hung under the vault: two long ones over each rail, one across
// either half. No two hang at the same height. The lamps of the evening burn on them.
export const rig:[P3,P3][]=[[[-21.4,27.6,-39],[-21.4,27.6,3]],[[-22.1,28.1,19],[-22.1,28.1,55]],[[21.2,28.0,-37.4],[21.2,28.0,.6]],[[21.8,27.4,17],[21.8,27.4,57]],[[-11.5,30.4,-25.3],[11.5,30.4,-25.3]],[[-9.4,31.1,45.6],[12.2,31.1,45.6]]]
const {half:A,spring:S,rise:H,eave}=nave
export const start=asin((eave-S)/H)

// Height of the glass over x, and how far out it lies at a height.
export const height=(x:number)=>S+H*sqrt(max(0,1-(x/A)**2))
export const reach=(y:number)=>A*sqrt(max(0,1-((y-S)/H)**2))
// The angle at t from 0 to 1 along the skin, eaves to eaves.
export const angle=(t:number)=>start+(PI-2*start)*t
export const skin=(t:number):[number,number]=>{const a=angle(t);return [A*cos(a),S+H*sin(a)]}
// Outward normal of the skin over x.
export const outward=(x:number,y:number):[number,number]=>{const u=x/A**2,v=(y-S)/H**2,l=hypot(u,v)||1;return [u/l,v/l]}
export const rail=(which:'outer'|'inner',a:number,more=0):[number,number]=>{const [q,h]=ribs[which];return [(q-more*.55)*cos(a),S+(h-more)*sin(a)]}
// Half the width of the side barrel at a height.
export const mouth=(y:number)=>sqrt(max(0,cross.radius**2-(y-S)**2))
// How far from the middle the crown of a side barrel meets the nave.
export const groin=reach(S+cross.radius)
// Above zero where the nave has its own roof, below it inside the dome and the side barrels.
// z here is counted from the crossing, as in all that is drawn round it.
export const roofed=(x:number,y:number,z:number)=>{const d=hypot(x,z)-dome.radius;return abs(x)<(dome.radius+groin)/2?d:Math.min(d,hypot(z,y-S)-cross.radius)}
// The curve the lamp probe of the hall follows: distance from the eye at 1.8 m to the skin.
export const sight=(x:number,y:number,eye=1.8)=>{const k=(S-eye)/H,a=(x/A)**2+(y/H)**2,b=k*y/H;return (b+sqrt(b*b+(1-k*k)*a))/a}
// Half the width that the great stair takes out of the stand at the far end.
export const stairRoom=20.8
