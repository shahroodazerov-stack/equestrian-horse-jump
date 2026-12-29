// What stands behind the roof of the stands on the left: the concert hall of the music college, white, with slits in groups that
// have no order, and far behind it a round tower whose front is a chequer of glass, pale and grey panels. Their walls come from the
// survey (web/arena/stockholm.ts gives them their heights); this is only what is let into them. Photograph 0056 from the roof of
// the bow; on 0069, taken from the sand, no more than a strip of the hall looks over the roof.
import {rand} from '../mesh'
import type {Body,P3} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {paint} from './surfaces'

type P2=readonly [number,number]
const {hypot,max,round,atan2}=Math
// The long side of the hall that looks at the stadium, and the outline of the tower, as they lie in the survey.
const hall=[[-117.7,51.8],[-137.4,-38.3]] as const,top=18.9
const tower:readonly P2[]=[[-286.8,88.7],[-290.5,92.6],[-291.9,96.5],[-291.9,100.3],[-290.5,104.5],[-287.8,107.7],[-285.1,109.4],[-281.1,110.5],[-278.2,110.4],[-274.2,109],[-271.2,106.6],[-269,103.1],[-268.2,97.8],[-268.6,95.3],[-270.4,91.6],[-273.4,88.7],[-278.6,86.7],[-282.7,86.9]]
export function town(b:Body,low:boolean){
 homes(b,low);sofia(b,low)
 const r=rand(1911),glass=paint('glass',0x2c3336),pale=paint('render',0xd9d4c8),grey=paint('render',0x8b8984),dark=paint('render',0x34363a)
 // A field let into a wall that runs from p to q: from `a` to `c` metres along it, `o` metres before it.
 const field=(m:ReturnType<typeof paint>,p:P2,q:P2,a:number,c:number,y0:number,y1:number,o:number)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],at=(t:number,y:number):P3=>[p[0]+d[0]*t-d[1]*o,y,p[1]+d[1]*t+d[0]*o];b.quad(m,at(a,y0),at(c,y0),at(c,y1),at(a,y1))}
 {
  const [p,q]=hall,l=hypot(q[0]-p[0],q[1]-p[1])
  // Upper row: slits as high as a man can reach twice. Below it taller ones, and between them whole panes.
  for(const [y0,y1,wide] of [[top-4.6,top-1.5,0],[top-10.4,top-5.9,.3]] as const)for(let t=1.6;t<l-3;){
   const n=1+Math.floor(r()*r()*6.9);for(let i=0;i<n&&t<l-2;i++){const w=r()<wide?1.7+r():.42+.2*(wide?1:0);field(glass,p,q,t,t+w,y0,y1,.05);t+=w+.62+.12*r()}t+=1.1+2.2*r()}
 }
 if(low)return
 const floors=[19.5,22.5,25.5,28.5,31.5,34.5,37.5,40.5,43.5]
 for(let i=0;i<tower.length;i++){
  const p=tower[i],q=tower[(i+1)%tower.length],l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/1.75))
  for(let k=0;k<n;k++){const a=l*k/n,c=l*(k+1)/n;for(const [f,y] of floors.entries())field([glass,pale,grey,pale][(k+i+f*(f%3?1:3)+(r()<.15?1:0))%4],p,q,a+.05,c-.05,y+.12,y+(r()<.3?1.7:2.9),.06)
   // The open walk under the roof: posts, and the dark between them.
   field(dark,p,q,a+.22,c-.22,46.7,49.3,.06)}
 }
}

// The student houses across the street, one long bow: five floors in cream render with small balconies, a floor in peach set back
// behind a terrace, and towers in red over the yard. From the sand one sees the peach over the roof of the sunny side (0069), from
// the air all of it (0018, 1061). The outline is the survey's.
const bow:readonly P2[]=[[-206,166],[-190,172],[-177,175],[-158,171],[-149,167],[-141,162],[-135,158],[-130,153],[-119,138],[-113,125],[-111,107],[-112,92],[-114,84],[-126,87]]
export const cream=17.2
function homes(b:Body,low:boolean){
 const R=(c:number)=>paint('render',c),wall=R(0xcdbf9f),peach=[R(0xc7a07e),R(0xbd9173),R(0xcdab88)],red=R(0xa5705d),white=R(0xd8d3c6),glass=paint('glass',0x37424a),dark=R(0x5a463a),deck=paint('zinc',0x6f6c68),iron=paint('steel',0x4b4f52),blind=R(0xd9d5c8),awn=paint('canvas',0xb5452f),plant=paint('canvas',0x4c6335),top=21.1,e=3.25
 for(let i=0;i+1<bow.length;i++){
  const [px,pz]=bow[i],[qx,qz]=bow[i+1],l=hypot(qx-px,qz-pz),f=new Face(b,(px+qx)/2,0,(pz+qz)/2,atan2(-(qz-pz)/l,(qx-px)/l)),n=max(1,round(l/3.05)),d=l/n
  for(let j=0;j<5;j++){const t=.94+.1*lot([i,j,41]);b.hue=[t,t*.99,t*.97];f.sheet(wall,-l/2,j?.4+(j)*e:-2,l/2,.4+(j+1)*e+(j===4?.55:0),.10)}b.hue=undefined
  f.box(white,-l/2-.05,l/2+.05,cream+.02,cream+.34,0,.42,'')
  if(!low)f.box(iron,-l/2,l/2,cream+1.15,cream+1.20,.12,.17,'')
  // The floor set back, its loggias, its flat roof with whatever a flat roof carries.
  const P=peach[(i*2)%3];f.box(P,-l/2-.3,l/2+.3,cream,top,-11,-2.1,'b');f.box(white,-l/2-.4,l/2+.4,top,top+.28,-11.1,-1.85,'b');f.box(deck,-l/2-.2,l/2+.2,top+.28,top+.30,-10.9,-2.1,'b')
  if(i%2){f.box(P,-l*.28,l*.30,top,top+2.6,-9.5,-4.4,'b');f.box(white,-l*.28-.1,l*.30+.1,top+2.6,top+2.8,-9.6,-4.3,'b')}else if(!low){f.box(iron,-1.1,.9,top+.3,top+1.7,-6.6,-5,'b');f.box(white,1.8,2.5,top+.3,top+1.5,-5.6,-5,'b')}
  for(let k=0;k<n;k++){const u=-l/2+(k+.5)*d
   for(let j=0;j<5;j++){const v=.4+j*e+.95,o=lot([i,k,j+9]),q=lot([i,k,j+31]),door=k%3===1&&j>0,w=door?1.5:1.05,v0=door?v-.80:v,g=.45+.8*o
    // The pane lies a hand deep in a frame that casts its own edge of shade; here and there a blind is down or a sash stands open.
    if(low)f.sheet(white,u-w/2-.14,v0-.12,u+w/2+.14,v+1.75,.13);else{f.box(white,u-w/2-.15,u-w/2,v0-.12,v+1.76,.1,.27,'klr');f.box(white,u+w/2,u+w/2+.15,v0-.12,v+1.76,.1,.27,'klr');f.box(white,u-w/2,u+w/2,v+1.62,v+1.76,.1,.27,'kb');f.box(white,u-w/2-.2,u+w/2+.2,v0-.16,v0-.04,.1,.36,'kt')}
    b.hue=[g,g*1.02,g*1.06];f.sheet(glass,u-w/2,v0-.04,u+w/2,v+1.62,.14);b.hue=undefined;if(q<.34)f.sheet(blind,u-w/2,v+1.62-(.5+2.4*q)*(1.1),u+w/2,v+1.62,.155);if(!low)f.box(white,u-.035,u+.035,v0-.04,v+1.62,.14,.19,'klr')
    if(!low&&door&&j>1){f.box(white,u-1.3,u+1.3,v-1.02,v-.84,.1,1.25,'k');for(const h of [.18,.40,.62,.84,1.0])f.box(iron,u-1.27,u+1.27,v-.86+h,v-.83+h,1.19,1.22,'');for(const s of [-1,-.33,.33,1])f.box(iron,u+s*1.25-.02,u+s*1.25+.02,v-.84,v+.17,1.18,1.23,'');for(const s of [-1,1])f.box(iron,u+s*1.26-.015,u+s*1.26+.015,v+.12,v+.17,.1,1.2,'');if(q>.6)f.box(q>.8?awn:plant,u-.7+q,u-.2+q,v-.84,v-.2+.5*o,.5,.9,'')}}
   const o=lot([i,k,77]);f.sheet(o<.4?dark:glass,u-(o<.4?1.05:.62),cream+.35,u+(o<.4?1.05:.62),cream+2.75,-2.06);if(!low){const w=o<.4?1.05:.62;for(const s of [-1,1])f.box(P,u+s*w-.09,u+s*w+.09,cream+.35,cream+2.9,-2.1,-1.86,'k');f.box(P,u-w-.09,u+w+.09,cream+2.75,cream+2.92,-2.1,-1.80,'k')}if(o<.4&&!low)f.box(P,u-.09,u+.09,cream+.3,cream+2.8,-2.1,-1.98,'k')}
 }
 // The towers over the yard: square openings under a flat lid.
 for(const [x,z,yaw,h] of [[-131,132,2.2,24.6],[-128,113,1.7,24.9],[-143,150,2.6,24.2],[-160,158,2.9,24.6]] as const)for(const a of [0,1,2,3]){const g=new Face(b,x,0,z,yaw+a*Math.PI/2);g.sheet(red,-3.3,10,3.3,h,3.3);g.box(white,-3.5,3.5,h,h+.3,3.0,3.5,'');for(const u of [-2,0,2])g.sheet(dark,u-.72,h-3.1,u+.72,h-.7,3.34);b.quad(deck,g.at(-3.4,h+.1,0),g.at(-3.4,h+.1,3.4),g.at(3.4,h+.1,3.4),g.at(3.4,h+.1,0),[0,0,1])}
}
// The old hospital school on the rise to the right, dark red brick under steep tiles, with a tower in the middle that has a cap of copper
// and a pole (1043). The trees hide all but its roof.
function sofia(b:Body,low:boolean){
 const B=paint('brick',0x5e463c),T=paint('tile',0x84503f),C=paint('render',0x7d8f83),W=paint('render',0xb8ab98),D=paint('glass',0x2b3238),f=new Face(b,150.5,2.7,72,-1.42),h=14.2,L=15.4,w=8.6
 f.box(B,-L,L,-1,h,-w,w,'b');f.box(W,-L-.2,L+.2,h-.35,h,-w-.2,w+.2,'b')
 const A=(u:number,v:number,o:number)=>f.at(u,h+v,o),r=5.6;b.quad(T,A(-L-.4,0,w+.4),A(L+.4,0,w+.4),A(L-5,r,0),A(-L+5,r,0));b.quad(T,A(L+.4,0,-w-.4),A(-L-.4,0,-w-.4),A(-L+5,r,0),A(L-5,r,0));b.tri(T,A(-L-.4,0,-w-.4),A(-L-.4,0,w+.4),A(-L+5,r,0));b.tri(T,A(L+.4,0,w+.4),A(L+.4,0,-w-.4),A(L-5,r,0))
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){const u=-L+1.7+i*3.45,v=.8+j*3.3;f.sheet(W,u-.72,v-.12,u+.72,v+1.95,w+.03);f.sheet(D,u-.56,v,u+.56,v+1.8,w+.06)}
 if(!low)for(const u of [-9.5,-5.2,5.4,9.3]){f.box(B,u-.8,u+.8,h+1,h+3.1,3.4,6.4,'b');f.box(paint('zinc',0x596064),u-1,u+1,h+3.1,h+3.3,3,6.7,'b');f.sheet(D,u-.5,h+1.5,u+.5,h+2.8,6.45)}
 // The tower tapers, has a turret at two of its corners, and a cap in two steps.
 const q=(a:number,y:number)=>[[-a,y,a],[a,y,a],[a,y,-a],[-a,y,-a]] as const,ring=(m:ReturnType<typeof paint>,a0:number,y0:number,a1:number,y1:number)=>{const p=q(a0,y0),s=q(a1,y1);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(m,A(...p[i]),A(...p[j]),A(...s[j]),A(...s[i]))}}
 ring(B,4.2,2,3.8,9.4);ring(W,4.0,9.4,4.0,9.75);ring(C,4.0,9.75,2.5,11.5);ring(C,2.5,11.5,1.6,11.9);ring(B,1.6,11.9,1.6,13);ring(C,1.9,13,.05,15.2);for(const u of [-1.8,0,1.8])f.sheet(D,u-.5,h+6,u+.5,h+8,4.05)
 for(const e of [-1,1]){f.box(B,e*4.1-.7,e*4.1+.7,h+4,h+10.8,3.0,4.4,'b');f.box(C,e*4.1-.8,e*4.1+.8,h+10.8,h+11.1,2.9,4.5,'b')}b.pipe(paint('steel',0xcfcfca),[A(0,15,0),A(0,20.5,0)],.09,4)
}
