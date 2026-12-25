// Which carved logs the country has, and a number for each drawing. relief.ts writes the numbers down beside the
// pictures it has cut, and tests/nature/carved-logs.test.ts looks whether a drawing has changed since.
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {countryJump,skins} from '../../web/country-fence'
import {front,note,type Cut} from '../../web/nature/fence-relief'
export function cutsOf(only:readonly string[]=[]){
 const cuts:Cut[]=[],warn=console.warn;console.warn=()=>{};note(cuts)
 for(const c of trails){const skin=skins();for(const g of c.g)if(g.k===3){const n=new T.Group();n.position.y=groundAt(c,...g.p);countryJump(n,g,false,skin,c)}}
 note();console.warn=warn
 return cuts.filter((c,i)=>(!only.length||only.includes(c.name))&&cuts.findIndex(d=>d.name===c.name)===i)
}
export function sealOf(c:Cut){
 const at=front(c.figures,c.W,c.R,c.h,c.l);let s=0
 for(let j=0;j<24;j++)for(let i=0;i<160;i++){const p=at(-c.W+2*c.W*(i+.5)/160,(j+.5)/24),l=p.o.l,k=1+i*.37+j*1.91;s+=k*p.rise;if(l){const q=typeof l.c==='function'?l.c(p.o.t,p.o.q,p.lx,p.ly):l.c;s+=k*(q[0]+q[1]*1.7+q[2]*2.3)}}
 return +(s+c.ground[0]*31+c.ground[1]*57+c.ground[2]*91).toFixed(2)
}
