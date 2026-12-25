// A bee skep as it was made for a thousand winters: one rope of straw wound up
// in a coil, every turn sewn to the one below with split bramble, a hole to fly
// from, and a tuft on the crown where the last straws were tied off.
import {L,type C,type Kit,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {round} from './gourd'
import {mix3,tone} from './place-kit'

const {sin,cos,PI,max,min,hypot,floor}=Math,tau=2*PI
const chance=(i:number,j:number)=>{const v=sin(i*12.9898+j*78.233)*43758.5453;return v-floor(v)}
// r half its width in metres, y the board it stands on. `fine` is 0 far away, 1 on a small machine, 2 close by.
export function skep(k:Kit,r:number,y:number,t:C,seed:number,fine:0|1|2){
 const h=1.72*r,turns=[13,13,17][fine],n=[16,26,52][fine],bow=[3,3,5][fine],half=h/turns/2,thick=half*1.28,lean=.022*(chance(seed,1)-.5)
 // The dome: upright at the foot, then round, a little narrower where it stands. Hands made it, so it is nowhere quite round.
 const wide=(v:number)=>r*(.945+.055*sin(min(1,v*2.4)*PI/2))*Math.sqrt(max(.0006,1-max(0,(v-.36)/.66)**2.25))
 const spot=(a:number,j:number,b:number,out=0):P=>{const v=(j+.5+.5*sin(b))/turns,R=wide(min(.995,(j+.5)/turns))*(1+.022*(noise(cos(a)*1.7+seed,sin(a)*1.7+j*.21)-.5)+.010*(noise(a*6.+seed,j*1.9)-.5)),sag=.010*r*sin(a*2+seed)*(1-v);return [(R-thick+(thick+out)*cos(b))*sin(a)+lean*v*h,y+v*h+sag,(R-thick+(thick+out)*cos(b))*cos(a)]}
 // Rain has greyed the crown and the foot, and on the shaded side algae have begun.
 const worn=(a:number,j:number,b:number):C=>{const v=(j+.5)/turns,blot=noise(cos(a)*2.1+seed*3,sin(a)*2.1+v*4),own=.86+.26*chance(j+seed,floor(a*3)),grey=min(1,max(0,.9*(v-.62))+max(0,.34-v)*1.1+.35*max(0,blot-.45));let c=mix3(tone(t,own),[.30,.265,.195],.72*grey);c=mix3(c,[.13,.145,.055],.55*max(0,-cos(a-.9))*max(0,.55-v)*blot);return tone(c,.22+.80*cos(b*.92)**.8)}
 const door=(p:P)=>p[2]>0&&hypot(p[0]/(.235*r),(p[1]-y)/(.40*r))<1,from=k.p.length/3,ink:C[]=[],cross=(q:number)=>(q/bow-.5)*PI*.94
 // Turns that would run across the hole end at its edge.
 const upTo=(a:number,j:number,b:number):number=>{const p=spot(a,j,b);if(!door(p))return a;const x=.235*r*Math.sqrt(1-((p[1]-y)/(.40*r))**2),e=Math.asin(min(1,x/hypot(p[0],p[2])));return a>PI?tau-e:e}
 const put=(A:P,B:P,D:P,ua:number[],ub:number[],ud:number[],ca:C,cb:C,cd:C)=>{const was=k.p.length;k.tri(A,B,D,L.thatch,t,ua,ub,ud);if(k.p.length>was)ink.push(ca,cb,cd)}
 for(let j=0;j<turns;j++)for(let i=0;i<n;i++)for(let q=0;q<bow;q++){
  const b=cross(q),d=cross(q+1),a=i/n*tau,e=(i+1)/n*tau,a0=upTo(a,j,b),e0=upTo(e,j,b),a1=upTo(a,j,d),e1=upTo(e,j,d);if([a0-a,e0-e,a1-a,e1-e].every(v=>v!==0))continue
  const A=spot(a0,j,b),B=spot(e0,j,b),D=spot(e1,j,d),E=spot(a1,j,d),u=b*thick*1.6+j*.37,w=d*thick*1.6+j*.37,l=r*1.2
  put(A,B,D,[u,a0*l],[u,e0*l],[w,e1*l],worn(a0,j,b),worn(e0,j,b),worn(e1,j,d));put(A,D,E,[u,a0*l],[w,e1*l],[w,a1*l],worn(a0,j,b),worn(e1,j,d),worn(a1,j,d))
 }
 if(ink.length===k.p.length/3-from)ink.forEach((c,i)=>{const o=3*(from+i);k.c[o]=c[0];k.c[o+1]=c[1];k.c[o+2]=c[2]})
 round(k,from)
 const cane:C=[.30,.185,.075]
 // The stitches: split cane over each turn, all slanting one way, no two the same.
 if(fine)for(let j=0;j<turns;j++){
  const m=max(5,Math.round(wide((j+.5)/turns)*tau/(fine>1?.135:.24))),w=(fine>1?.0085:.013)/max(.2,wide((j+.5)/turns))
  for(let i=0;i<m;i++){
   const q=chance(i+seed,j+9),a=(i+.5*(j%2)+.34*(q-.5))/m*tau,slant=(.55+.25*q)*tau/m*.62;if(door(spot(a-w*3,j,0))||door(spot(a+slant*.5+w*3,j,0))||q>.985)continue
   const on=(g:number,s:number)=>spot(a+slant*(g/bow-.5)+s*w,j,cross(g),(g&&g<bow?.0095:-.002)*r),c=tone(cane,.75+.8*q)
   for(let g=0;g<bow;g++)k.face(on(g,-1),on(g,1),on(g+1,1),on(g+1,-1),L.boards,c,.55+.45*sin((g+.5)/bow*PI))
  }
 }
 // The hole: a rope of its own round the edge, the dark inside, a sill worn pale by feet.
 const ring=[4,8,14][fine],sides=[4,5,8][fine],R=.052*r,edge=(u:number,s:number):P=>{const a=PI*u,c=s*tau,x=.245*r*cos(a),q=.405*r*sin(a),l=hypot(cos(a),sin(a)),face=Math.sqrt(max(0,(.955*r)**2-x*x))-.045*r;return [x+R*cos(c)*cos(a)/l,y+q+R*cos(c)*sin(a)/l,face+R*1.2*sin(c)]},inside=(u:number,d:number):P=>{const a=PI*u,x=.225*r*cos(a);return [x,y+.375*r*sin(a),d>0?.45*r:Math.sqrt(max(0,(.955*r)**2-x*x))-.03*r]}
 for(let i=0;i<ring;i++){const a=i/ring,e=(i+1)/ring;k.face(inside(a,0),inside(a,1),inside(e,1),inside(e,0),L.plain,[.007,.005,.003]);k.tri([0,y,.45*r],inside(a,1),inside(e,1),L.plain,[.003,.002,.001])}
 const rim=k.p.length/3
 for(let i=0;i<ring;i++)for(let s=0;s<sides;s++){const c=tone(t,.62+.36*max(0,sin((s+.5)/sides*tau))),a=i/ring,e=(i+1)/ring,b=s/sides,d=(s+1)/sides,A=edge(a,b),B=edge(a,d),D=edge(e,d),E=edge(e,b);k.tri(A,D,B,L.thatch,c,[b*.3,a],[d*.3,e],[d*.3,a]);k.tri(A,E,D,L.thatch,c,[b*.3,a],[b*.3,e],[d*.3,e])}
 round(k,rim)
 // The tuft, tied twice, and loose ends all over it.
 const top=y+h*.985,blade=(p:P,d:P,l:number,w:number,c:C)=>{const s:P=[d[2]*w,0,-d[0]*w],m:P=[p[0]+d[0]*l*.55,p[1]+d[1]*l*.55,p[2]+d[2]*l*.55],e:P=[p[0]+d[0]*l,p[1]+d[1]*l-.10*l,p[2]+d[2]*l];k.face([p[0]-s[0],p[1],p[2]-s[2]],[p[0]+s[0],p[1],p[2]+s[2]],[m[0]+s[0]*.8,m[1],m[2]+s[2]*.8],[m[0]-s[0]*.8,m[1],m[2]-s[2]*.8],L.thatch,c);k.tri([m[0]-s[0]*.8,m[1],m[2]-s[2]*.8],[m[0]+s[0]*.8,m[1],m[2]+s[2]*.8],e,L.thatch,c)}
 const knot=k.p.length/3,N=[5,8,14][fine],band=(q:number):[number,number]=>[[.115,-.02],[.085,.07],[.060,.12],[.074,.17],[.058,.20]][q] as [number,number],X=lean*h
 for(let q=0;q<4;q++)for(let i=0;i<N;i++){const f=(g:number,l:number):P=>{const [R,H]=band(l),a=g/N*tau;return [X+R*r*sin(a),top+H*r,R*r*cos(a)]},c=q===2?tone(cane,1.1):tone(t,q?.80:.62);k.face(f(i,q),f(i+1,q),f(i+1,q+1),f(i,q+1),q===2?L.boards:L.thatch,c)}
 round(k,knot)
 const many=[6,18,54][fine];for(let i=0;i<many;i++){const a=chance(i,seed+3)*tau,up=.35+1.1*chance(i,seed+4),l=hypot(1,up);blade([X+.045*r*sin(a),top+.185*r,.045*r*cos(a)],[sin(a)/l,up/l,cos(a)/l],r*(.13+.10*chance(i,seed+5)),r*(fine>1?.0065:.014),tone(t,.65+.5*chance(i,seed+6)))}
 if(fine>1)for(let i=0;i<150;i++){const a=chance(i,seed+11)*tau,j=floor(chance(i,seed+12)*turns),p=spot(a,j,.5*(chance(i,seed+13)-.3),0),along=chance(i,seed+14)<.5?-1:1,o=.30+.45*chance(i,seed+15);if(!door(p))blade(p,[along*cos(a)*(1-o)+sin(a)*o,.35*(chance(i,seed+16)-.5),-along*sin(a)*(1-o)+cos(a)*o],r*(.05+.08*chance(i,seed+17)),r*.0036,tone(t,.8+.5*chance(i,seed+18)))}
}
