// What stands behind the roof of the stands on the left: the concert hall of the music college, white, with slits in groups that
// have no order, and far behind it a round tower whose front is a chequer of glass, pale and grey panels. Their walls come from the
// survey (web/arena/stockholm.ts gives them their heights); this is only what is let into them. Photograph 0056 from the roof of
// the bow; on 0069, taken from the sand, no more than a strip of the hall looks over the roof.
import {rand} from '../mesh'
import type {Body,P3} from './body'
import {paint} from './surfaces'

type P2=readonly [number,number]
const {hypot,max,round}=Math
// The long side of the hall that looks at the stadium, and the outline of the tower, as they lie in the survey.
const hall=[[-117.7,51.8],[-137.4,-38.3]] as const,top=18.9
const tower:readonly P2[]=[[-286.8,88.7],[-290.5,92.6],[-291.9,96.5],[-291.9,100.3],[-290.5,104.5],[-287.8,107.7],[-285.1,109.4],[-281.1,110.5],[-278.2,110.4],[-274.2,109],[-271.2,106.6],[-269,103.1],[-268.2,97.8],[-268.6,95.3],[-270.4,91.6],[-273.4,88.7],[-278.6,86.7],[-282.7,86.9]]
export function town(b:Body,low:boolean){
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
