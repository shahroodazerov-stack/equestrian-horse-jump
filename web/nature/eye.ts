// An eye that comes out of the sun under a roof of leaves sees nothing at first, and after a breath it sees everything:
// ferns, roots, the green that falls through the crowns. A camera set for the meadow left the floor of every wood at a
// lightness of 14 to 22, and in a photograph of a sunny beech wood the shade lies at 30 to 38. So the lens opens where
// it is dim, and the shade more than the light, or the spots of sun would burn out. How dim it is stands in a map that
// was blurred by as far as a horse gallops in a second and a half: a picture depends on the place alone, never on the
// pictures before it, so a replay sees the same, and nobody sees it happen.
import type * as T from 'three'
import type {Relief} from '../wild-relief'
import type {Mood} from '../light/moods'
import {clip} from '../mesh'

const smooth=(a:number,b:number,x:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
// Cells of two metres to each side, three times over: the curve of an eye, some thirty metres long.
const wide=3
export function dimness(r:Pick<Relief,'chart'|'cx'|'cz'|'x0'|'z0'>){
 const {chart,cx,cz,x0,z0}=r,at=new Float32Array(cx*cz),to=new Float32Array(cx*cz)
 // The crowns overhead (green), and how much sun comes between them (blue).
 for(let n=0;n<at.length;n++){const roof=chart[4*n+1]/255,sun=chart[4*n+2]/255;at[n]=1-(.22+.78*sun)*(1-.55*roof)}
 for(let k=0;k<3;k++)for(const [a,b,n0,n1,step,row] of [[at,to,cz,cx,1,cx],[to,at,cx,cz,cx,1]] as const)
  for(let j=0;j<n0;j++){const o=j*row;let sum=0;for(let i=-wide;i<=wide;i++)sum+=a[o+Math.min(n1-1,Math.max(0,i))*step]
   for(let i=0;i<n1;i++){b[o+i*step]=sum/(2*wide+1);sum+=a[o+Math.min(n1-1,i+wide+1)*step]-a[o+Math.max(0,i-wide)*step]}}
 return (x:number,z:number)=>{
  const u=Math.min(cx-1.001,Math.max(0,(x-x0)/2)),v=Math.min(cz-1.001,Math.max(0,(z-z0)/2)),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,n=j*cx+i
  return (at[n]*(1-f)+at[n+1]*f)*(1-g)+(at[n+cx]*(1-f)+at[n+cx+1]*f)*g
 }
}
// How far the lens opens in the deepest wood: times the light, stops for the shade alone, and how much higher the
// darkest shade lies. `from` and `to` say how dim it is where that begins and where it is done.
export const lids={from:.26,to:.62,open:.24,fill:.62,toe:.60,black:.46,ahead:7}
// How much of that a land needs. Sand and the stony floor of an olive grove throw the light back up: there it is never dark.
export const need:Record<string,number>={shore:.12,lavender:.25,blossom:.55,alps:.80,jungle:.90}
export type Opened=Pick<Mood,'open'|'fill'|'toe'|'punch'>
export const opened=(m:Opened,k:number):Opened=>({open:m.open*(1+lids.open*k),fill:m.fill+lids.fill*k,toe:(m.toe??1.7)-lids.toe*k,punch:[m.punch[0]*(1-.35*k),m.punch[1]*(1-lids.black*k)]})
export function leafEye(sc:T.Object3D,r:Relief){
 const dim=dimness(r),share=need[r.c.land??'']??1;let own:Opened|undefined,row:Mood|undefined,mine:Opened|undefined
 return (camera:T.PerspectiveCamera)=>{
  const mood=sc.userData.mood as Mood|undefined;if(!mood)return
  // The mood belongs to the light. When it has put another one there, or turned this one, that is what we start from.
  if(mood!==row||!mine||mood.open!==mine.open||mood.fill!==mine.fill){row=mood;own={open:mood.open,fill:mood.fill,toe:mood.toe,punch:[...mood.punch]}}
  const m=camera.matrixWorld.elements,l=Math.hypot(m[8],m[10])||1
  // Where he looks, not where he stands: the picture is made of what lies before him.
  mine=opened(own!,share*smooth(lids.from,lids.to,dim(camera.position.x-m[8]/l*lids.ahead,camera.position.z-m[10]/l*lids.ahead)));Object.assign(mood,mine)
 }
}
