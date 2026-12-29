// The fences of a schooling ring: a pair of white wings with slats and long feet, steel cups on a perforated strip, plain poles whose paint is
// worn where they lie in the cups. They are the oldest a show owns, so no pole is quite as clean as the next.
import type {P3} from '../body'
import {Face} from '../joinery'
import {paint} from '../surfaces'
import {lot} from './garden'
import type {Works} from './works'
const {max,min,sign}=Math
type Ink=number|undefined
// One pole in five fields. Without a colour it is bare wood. `tip` lifts the far end.
function pole(k:Works,f:Face,u0:number,u1:number,v:number,o:number,ink:Ink,tip=0,seed=1){
 const {b,low}=k,n=5,bend=.012*(lot(seed,3)-.5),at=(t:number):P3=>f.at(u0+(u1-u0)*t,v+tip*t-bend*4*t*(1-t),o)
 for(let i=0;i<n;i++){const g=.80+.24*lot(i,seed);b.hue=[g,g*.99,g*.96];b.pipe(paint('steel',ink===undefined?0xb0936a:i%2?ink:0xedebe2),[at(i/n),at((i+1)/n)],.05,low?5:10)}
 b.hue=undefined;if(!low)for(const t of [0,1]){const p=at(t),q=at(t?1.012:-.012);b.pipe(paint('timber',0x8c7454),[p,q],.043,8)}
}
function wing(k:Works,f:Face,u:number,o:number,seed:number){
 const {b,low}=k,W=paint('timber',0xeceae1),s=sign(u),e=u+s*.62,box=(m:Parameters<typeof b.slab>[0],a:number,c:number,v0:number,v1:number,t:number,skip='')=>f.box(m,min(a,c),max(a,c),v0,v1,o-t,o+t,skip)
 const g=.88+.14*lot(seed,2);b.hue=[g,g*.99,g*.95];box(W,u-.045,u+.045,.05,1.72,.045,'b');box(W,e-.035,e+.035,.05,1.16,.035,'b');b.bar(W,f.at(u,1.69,o),f.at(e,1.13,o),.045,.085,false);box(W,u,e,.12,.21,.03,'lr')
 if(!low)for(let i=1;i<5;i++){const t=i/5,x=u+s*.62*t;box(W,x-.028,x+.028,.21,1.66-.56*t,.014,'tb')}else box(W,u,e,.55,.75,.02,'lr')
 for(const q of [u,e])box(W,q-.045,q+.045,0,.075,.36,'b');b.hue=undefined
 if(!low){const Z=paint('zinc',0x9aa0a2);box(Z,u-s*.045,u-s*.052,.30,1.66,.02,'tb');for(const v of [.3,.6,.9,1.2,1.5])box(paint('steel',0x2b2d2e),u-s*.052,u-s*.055,v,v+.04,.008,'k')}
}
export type Practice={/** heights of the poles, from the top down */h?:readonly number[],/** how far behind the front each of them lies */back?:readonly number[],ink:readonly Ink[],/** two poles crossed, as high as this at the wings */cross?:number,wide?:number}
export function practice(k:Works,x:number,z:number,turn:number,o:Practice){
 const f=new Face(k.b,x,0,z,turn),w=(o.wide??3.6)/2,h=o.h??[],back=o.back??h.map(()=>0),cup=(u:number,v:number,q:number)=>{if(!k.low){const Z=paint('zinc',0x8d9395);f.box(Z,min(u,u-Math.sign(u)*.07),max(u,u-Math.sign(u)*.07),v-.075,v-.05,q+.04,q+.15,'');f.box(Z,min(u,u-Math.sign(u)*.012),max(u,u-Math.sign(u)*.012),v-.07,v+.05,q+.03,q+.12,'')}}
 for(const [i,q] of [...new Set(o.cross?[0]:back)].entries())for(const s of [-1,1])wing(k,f,s*(w+.07),q,i*2+s+x)
 h.forEach((v,i)=>{pole(k,f,-w,w,v,(back[i]??0)+.095,o.ink[i%o.ink.length],0,i+x);for(const s of [-1,1])cup(s*(w+.02),v,back[i]??0)})
 if(o.cross){const c=o.cross;pole(k,f,-w,w,.16,.095,o.ink[0],c-.16,x);pole(k,f,-w,w,c,.20,o.ink[0],.16-c,z)}
 // A pole on the sand before it tells the horse where to take off.
 pole(k,f,-w-.05,w-.05,.05,.8,o.ink[o.ink.length>1?1:0],0,z)
}
// A heap of poles beside the rail, two layers, laid down in a hurry.
export function spare(k:Works,x:number,z:number,yaw:number,n:number,inks:readonly Ink[]){const m=Math.ceil(n*.6);for(let i=0;i<n;i++){const f=new Face(k.b,x+.115*(i<m?i:i-m+.5),0,z+.25*(lot(i,x)-.5),yaw+.03*(lot(i,2)-.5));pole(k,f,-1.75,1.75,i<m?.05:.142,0,inks[i%inks.length],0,i)}}
