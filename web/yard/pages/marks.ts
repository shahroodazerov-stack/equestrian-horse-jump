// The ten kinds of work as somebody draws them on a sheet with a pen: what one
// would sketch for a person who has no time to read. The order is the order of
// content/yard/work.ts. And the pen itself, which presses harder here and there.
const drawn:readonly string[]=[
 // Field: grass, and the sun over it.
 'M3 30c8-2 14 1 22-1s13 1 20-1M9 29c0-4-1-6-3-8m3 8c1-4 2-7 5-9m7 10c0-3-1-5-2-7m2 7c1-4 3-6 5-8m9 7c0-3 0-5-2-7m2 7c1-3 3-5 5-6M31 11.500a5.500 5.200 0 1 1-.2-.9M25.500 2.600v-1.400M16.800 11h-1.600M36 11h-1.800M19.600 4.800l-1.200-1.200M32 4.900l1.200-1.300',
 // Hand walk: a head in a halter, and the rope.
 'M27 6L10 21c-2.500 2-2.500 5 0 6.500 2 1.200 4.500 .5 6-1l7-4.500c2.500 3.500 2 7 1 11M27 6l1.500-4.500L31 6c6 3 10 12 12 25M14 17.500l6 6.500M17.500 21L29 9.500M19.500 24.500c-1 5-6 9-15 8.500M24.500 12.500l.6 .6',
 // Flatwork: the arena and a figure of eight in it.
 'M4 5.500c13-.5 27-.3 40 0 .3 8 .2 17 0 25-13 .4-27 .3-40 0-.3-8-.2-17 0-25zM24 18c3-6 15-8 15 0s-12 6-15 0-15-8-15 0 12 6 15 0',
 // Gallop: strides that grow.
 'M2 30c1-6 6-6 7 0M9 30c1-11 10-11 12 0M21 30c2-19 19-21 24-3M45 27l-4.500-2.500M45 27l1.500-5M3 8h11M8 13h9M5 3.500h7',
 // Poles and grids: three low crosses in a row.
 'M3 31V19M13 31V19M3 29.500l10-8M3 21.500l10 8M19 31V17M29 31V17M19 28.500l10-9M19 19.500l10 9M35 31V15M45 31V15M35 21h10M35 27l10-1',
 // Hill: up in short lines, down in one.
 'M2 31C12 30 19 7 28 7c8 0 11 16 18 23M9 25l1.500 4M14 18l3 3.500M19.500 11l3.500 3.500M34 13l-1 0M37.500 19l1 0M41 25h1',
 // A course at home: one big fence with wings.
 'M8 32V6c3 0 4 2 4 5v21M40 32V6c-3 0-4 2-4 5v21M5 32h10M33 32h10M12 13c8 1 16 1 24 0M12 19.500c8 .8 16 .8 24 0M12 26c8 .8 16 .8 24 0M20 13.500v6M28 13.500v6',
 // Lunge: a circle, and somebody in the middle of it.
 'M41 14c5 7-2 16-17 16S2 23 5 15 27 3 38 10.500M38 10.500l-5-.5M38 10.500l-1-4.500M23 20a1.800 1.800 0 1 1 .1-.1M24.500 17.500C31 14 37 12 41 14',
 // Hack: a tree, and a lane that goes over the hill.
 'M9 32V17M9 24l4-4M9 19c-6 1-8-5-5-8-1-6 6-8 8-5 5-1 6 5 4 7 1 4-3 7-7 6M16 33c2-10 17-9 15-15-.6-2-2-3-2-5M39 33c0-8 4-11-1-15-2-2-5-3-5-5M19 13c8-3 18-3 27 0M24 33v-1M30 28l2-1.500M35 21v-1',
 // A day off in the box: the door, and nobody looks out.
 'M10 4h28v28H10zM10 17.500h28M15.500 4v13.500M20.500 4v13.500M25.500 4v13.500M31.500 4v13.500M10 32l28-14.500M10 17.500L38 32M7 32.500h34'
]
export const mark=(k:number)=>`<svg class="pic" viewBox="0 0 48 36" aria-hidden="true"><path d="${drawn[k]??drawn[0]}"/></svg>`

export type Dot=[x:number,y:number]
// A soft line through a few points that never goes higher or lower than they do.
export function soft(p:readonly Dot[],each=9):Dot[]{
 const n=p.length,d=p.slice(1).map((q,i)=>(q[1]-p[i][1])/(q[0]-p[i][0])),m=p.map((_,i)=>i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])),out:Dot[]=[p[0] as Dot]
 for(let i=0;i<n-1;i++){const h=p[i+1][0]-p[i][0];for(let k=1;k<=each;k++){const t=k/each,a=t*t*(3-2*t);out.push([p[i][0]+h*t,p[i][1]*(1-a)+p[i+1][1]*a+h*(m[i]*t*(1-t)*(1-t)-m[i+1]*t*t*(1-t))])}}
 return out
}
const sway=(i:number,seed:number)=>Math.sin(i*.73+seed)*.55+Math.sin(i*.31+seed*2.3)*.45
const n1=(v:number)=>v.toFixed(1)
// The line as a pen leaves it: a shape with two edges, broader where the hand is slow.
export function pen(p:readonly Dot[],wide:number,seed=1):string{
 const left:string[]=[],right:string[]=[]
 p.forEach(([x,y],i)=>{
  const [ax,ay]=p[Math.max(0,i-1)],[bx,by]=p[Math.min(p.length-1,i+1)],l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l
  const w=wide*(.5+.13*sway(i,seed))*(i<2?.6+.2*i:1),o=.55*sway(i*1.4,seed+4),cx=x+nx*o,cy=y+ny*o
  left.push(n1(cx+nx*w)+' '+n1(cy+ny*w));right.push(n1(cx-nx*w)+' '+n1(cy-ny*w))
 })
 return 'M'+left.join('L')+'L'+right.reverse().join('L')+'Z'
}
// A ring round a number, drawn in one go and not quite closed.
export const ring=(x:number,y:number,r:number)=>pen(Array.from({length:34},(_,i):Dot=>{const a=-2.2+i*.206,q=r*(1+.012*i/3-.03*Math.sin(a*2));return [x+q*1.12*Math.cos(a),y+q*Math.sin(a)]}),r*.12,2)
// Pencil strokes that lie side by side, for a surface.
export function strokes(w:number,h:number,gap:number):string{let out='';for(let x=-h,i=0;x<w;x+=gap,i++){const a=sway(i*1.9,3)*gap*.28,b=sway(i*2.7,7)*gap*.32;out+=`M${n1(x+a)} ${n1(h)}L${n1(x+h*.62+b)} 0`}return out}
