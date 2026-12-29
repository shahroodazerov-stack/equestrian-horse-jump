// The tent of the hosts at Port Hercule (photographs 0059, 0062, 0119): no frame of aluminium but one sheet of heavy cloth, drawn up to a
// point over the middle of its front and let down towards the back. Its front hangs over the terrace as a band that is a hand wide at the
// corners and as high as a man under the point, cut to a flat arch. Set out on a Face like the others in marquee.ts, front at o 0.
import type {P3} from '../body'
import type {Face} from '../joinery'
import {lot} from '../lived'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {curtain,skin} from './marquee'

const {sin,PI,max,min,hypot}=Math
export type Arch={w:number,d:number,v:number,
 // Over the floor: the corners, the point, and what is left of them at the back.
 eave:number,point:number,back?:number,
 // Where along the front the point stands, and the arch under the band: at the corners, in the middle.
 at?:number,arch?:readonly [number,number],over?:number,cloth?:number,inner?:number,
 // Black props under the arch, as parts of the front.
 props?:readonly number[],walls?:string,wall?:number}
const shade=(h:number,k:number)=>((h>>16&255)*k<<16)|((h>>8&255)*k<<8)|(h&255)*k
export function archTent(k:Work,f:Face,q:Arch){
 const {b,low}=k,{w,d,v}=q,at=w*(q.at??.485),[a0,a1]=q.arch??[2.3,4.9],back=q.back??.16,over=q.over??.7,A=paint('canvas',q.cloth??0xdedcd6),B=paint('canvas',q.inner??0xdcd4c8),white=paint('timber',0xe9e8e2),black=paint('steel',0x17191b)
 // The front edge: two straight falls, slack in between, rounded where the mast pushes from below.
 const line=(u:number)=>{const s=u<at?u/at:(w-u)/(w-at),x=max(0,min(1,s)),r=.045,p=1-hypot(1-x,r)+r;return q.eave+(q.point-q.eave)*(p-.055*sin(PI*x))}
 const under=(u:number)=>a0+(a1-a0)*sin(PI*max(.0001,min(.9999,u/w)))**.78,fall=(o:number)=>{const t=max(0,min(1,-o/d));return 1-(1-back)*(t*t*(3-2*t)*.55+t*.45)}
 const top=(u:number,o:number)=>v+q.eave+(line(u)-q.eave)*fall(o)-.07*sin(PI*max(0,min(1,-o/d)))*sin(PI*u/w)
 const cuts=(n:number,x0:number,x1:number)=>Array.from({length:n+1},(_,i)=>x0+(x1-x0)*i/n),/* closer together towards the point, where the cloth turns over the mast */close=(n:number)=>[...Array.from({length:n+1},(_,i)=>at*(1-(1-i/n)**1.6)),...Array.from({length:n},(_,i)=>at+(w-at)*((i+1)/n)**1.6)],us=close(low?3:11),os=cuts(low?3:8,-d,over)
 // Panels of two metres twenty, sewn: the seam is a shade darker, and every panel has been washed on another day.
 const panel=(u:number)=>Math.floor((u-at)/2.2+100)
 skin(k,f,{us,os,h:top,cloth:A,inner:B,tone:(u,o)=>(.982+.018*lot([panel(u),7,41]))*(.988+.012*lot([Math.round(o*2),panel(u),42]))})
 if(!low)for(let i=-6;i<=6;i++){const u=at+i*2.2*.98;if(u<.3||u>w-.3)continue;for(let j=1;j<os.length;j++)b.bar(paint('canvas',q.inner===undefined?0xb9b2a7:shade(q.inner,.80)),f.at(u,top(u,os[j-1])-.045,os[j-1]),f.at(u,top(u,os[j])-.045,os[j]),.035,.012,false)}
 // The band in front, both faces, in lengths that hang a little apart, with the dirt of a season along its lower edge.
 const n=low?10:44,along=close(n/2),F=(u:number,y:number,o=0):P3=>f.at(u,y,over+o+.030*sin(u*.83)+.010*sin(u*2.1))
 for(let i=0;i<n;i++){const u0=along[i],u1=along[i+1],t=.988+.012*lot([i,43,2]),y0=top(u0,over),y1=top(u1,over),l0=v+under(u0),l1=v+under(u1),hem=.10
  const lay=(m:number,g0:number,g1:number)=>{const was=b.hue;b.hue=[m,m*.99,m*.965];b.leaf(A,F(u0,l0+(y0-l0)*g0),F(u1,l1+(y1-l1)*g0),F(u1,l1+(y1-l1)*g1),F(u0,l0+(y0-l0)*g1));b.hue=was}
  lay(t*.86,0,hem);lay(t,hem,1)}
 for(let i=0;i<(low?8:36);i++){const m=low?8:36,u0=w*i/m,u1=w*(i+1)/m;b.bar(paint('canvas',0xc6c3bb),F(u0,v+under(u0),.015),F(u1,v+under(u1),.015),.05,.02,false)}
 // Posts at the corners, guy straps at the sides, two black props under the arch.
 for(const u of [0,w]){f.box(white,u-.09,u+.09,v,v+a0+.35,over-.24,over-.06,'b');f.box(white,u-.07,u+.07,v,v+q.eave-.05,-d,-d+.14,'b');for(let i=1;i<4;i++){const o=over-(d+over)*i/4;f.box(white,u-.055,u+.055,v,top(u,o)-.06,o-.055,o+.055,'bt')}
  const s=u?1:-1;b.leaf(A,f.at(u+s*.02,top(u,over)-.42,over),f.at(u+s*.02,top(u,-d)-.42,-d),f.at(u+s*.02,top(u,-d),-d),f.at(u+s*.02,top(u,over),over))}
 // A strip of the lining hangs inside along both eaves: between wall and roof the lamps outside shone in through a gap a finger wide.
 for(const u of [0,w]){const s=u?1:-1,P=paint('canvas',shade(q.wall??0xdad5cb,.62)),y=(o:number)=>top(u,o)-.012;for(let i=0,m=low?2:9;i<m;i++){const o0=over-.02-(d+over-.02)*i/m,o1=over-.02-(d+over-.02)*(i+1)/m,x=(o:number)=>u-s*(.075+.02*sin(o*4.1)),l=(o:number)=>.60+.03*sin(o*2.3+u);b.leaf(P,f.at(x(o0),y(o0)-l(o0),o0),f.at(x(o1),y(o1)-l(o1),o1),f.at(u-s*.03,y(o1),o1),f.at(u-s*.03,y(o0),o0))}}
 for(const t of q.props??[]){const u=w*t;b.pipe(black,[f.at(u,v,over-.3),f.at(u,top(u,over-.3)-.05,over-.3)],.045,low?4:7);if(!low)f.box(black,u-.16,u+.16,v,v+.02,over-.46,over-.14,'b')}
 const W=paint('canvas',q.wall??0xdad5cb);if((q.walls??'').includes('k'))curtain(k,f,0,w,v+.03,u=>top(u,-d)-.05,-d,W,1.6)
 for(const [c,u,s] of [['l',0,-1],['r',w,1]] as const)if((q.walls??'').includes(c))curtain(k,f.turned(u,0,-d/2,s*PI/2),-d/2,d/2,v+.03,v+q.eave-.08,0,W,1.6)
 return {top,under:(u:number)=>v+under(u)}
}
// A lamp of woven cane under a tent: the basket, and how far it hangs down.
export function cane(k:Work,p:P3,r:number,drop:number){
 const {b,low}=k,C=paint('fibre',0xa9824a);b.pipe(paint('steel',0x2a2622),[[p[0],p[1]+drop,p[2]],[p[0],p[1]+r*.55,p[2]]],.008,3)
 b.turn(C,p[0],p[2],[[r*.16,p[1]+r*.62],[r*.62,p[1]+r*.40],[r,p[1]-.02],[r*.92,p[1]-r*.42],[r*.86,p[1]-r*.42],[r*.93,p[1]-.02],[r*.55,p[1]+r*.36]],low?7:14)
}
