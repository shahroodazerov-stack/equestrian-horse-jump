// The shape of the great hall, once. The glass, the ribs, the end lights, the
// shadow on the sand and the light in the hall all read it from here.
// Metres in the arena. The nave runs along z, the crossing lies at z 0.
const {sin,cos,PI,sqrt,hypot,asin,max,abs}=Math
export type P3=readonly [number,number,number]

// Skin of glass: half an ellipse that would touch the ground plane of the ribs
// at `spring`, of which only the part above the eaves is there.
export const nave={half:64.6,spring:11,rise:41,eave:20,length:166,chords:32}
// The two rails of a rib. They stand clear of the wall and come down to the floor.
export const ribs={outer:[62.9,40.6],inner:[60.7,38.3],foot:1.25}
// Bays of the long wall and the short one.
export const bay=156/18
// Either side of the crossing a second barrel looks out through a half round window.
export const cross={radius:25,plane:66.2,pier:26,bays:[6,11]}
export const dome={radius:21,spring:53.6,height:14}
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
// Above zero where the nave has its own roof, below it inside the dome and the side barrels.
export const roofed=(x:number,y:number,z:number)=>{const d=hypot(x,z)-dome.radius;return abs(x)<30?d:Math.min(d,hypot(z,y-S)-cross.radius)}
// The curve the lamp probe of the hall follows: distance from the eye at 1.8 m to the skin.
export const sight=(x:number,y:number,eye=1.8)=>{const k=(S-eye)/H,a=(x/A)**2+(y/H)**2,b=k*y/H;return (b+sqrt(b*b+(1-k*k)*a))/a}
// Half the width that the great stair takes out of the stand at the far end.
export const stairRoom=20.8
