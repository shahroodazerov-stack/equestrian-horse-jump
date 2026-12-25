// Where the crowd gets its tea. One stall at the great water of each course,
// built by the people who live there: a striped marquee at Burghley, a wagon
// in Montana, a juice hut in Deodoro, a surf van in Norfolk, a tea stall with
// noren in Karuizawa, a stone bar under vines at Pratoni, a still under canvas
// in the Highlands, an old horse trailer in Kentucky. Beside it stands a flag
// on a bent pole that turns with the wind. x runs along the counter, z towards
// those who queue; the front of every counter lies at z = 0.
import * as T from 'three'
import {rand} from '../mesh'
import {suggested,type Course,type Gate} from '../../content/courses'
import {cast,roster} from '../crowd'
import {Kit,L,type C,type P} from '../wild-houses'
import type {Relief} from '../wild-relief'
import {crafted,form,H,solidOf,withSolid} from './crafted'
import {cask,iron,limb,log,lying,oak,tone,turned,wheel,grey,fresh,white,mix3,blades,swept} from './place-kit'
import {round_} from './wings'
import {dry} from './ashore'
import {flutter} from './banners'
import {breath,windShader} from './wind'
import {print} from './crest'
import {noise} from '../wild-relief'
import {placeProp} from './props'

const {sin,cos,PI,max,min,abs,floor,hypot,sign}=Math,tau=2*PI
type Who=readonly [x:number,z:number,turn:number]
// It draws itself and says who stands where: behind the counter first, then those who wait. turn 0 looks at the counter.
// Real things on and beside it (web/nature/props.ts): written down while it is built, put up when its place is known.
const real:(readonly [name:string,x:number,y:number,z:number,turn:number,size:number])[]=[]
const thing=(name:string,x:number,y:number,z:number,turn=0,size=1)=>{real.push([name,x,y,z,turn,size])}
type Stall=(k:Kit,low:boolean,q:()=>number)=>readonly Who[]
const cream:C=[.62,.585,.49]
// —— Cloth ——
// A roof of canvas over a ridge pole: it hangs between the ridge and the eaves and dips between the side poles.
const canopy=(k:Kit,o:{w:number,d:number,eave:number,rise:number,ridge:number,z?:number,sides:number,stripe?:(u:number)=>C,valance?:number,low:boolean})=>{
 const {w,d,eave,rise,ridge,sides,low}=o,Z=o.z??0,round=.5,edge=(u:number):[number,number]=>{const a=u*tau,c=cos(a),s=sin(a),m=max(abs(c),abs(s)),e=1/(m*(1-round*.35)+round*.35);return [w/2*c*min(1.04,e),d/2*s*min(1.04,e)]}
 const nu=o.stripe?(low?44:88):low?sides*2:sides*8,dip=(u:number)=>.5-.5*cos(u*sides*tau),col=o.stripe??(()=>cream)
 const top=(u:number,v:number):P=>{const [x,z]=edge(u),i=max(-ridge/2,min(ridge/2,x*.75));return [x+(i-x)*v,eave+rise*v**1.42-.15*dip(u)*(1-v)**1.5,Z+z*(1-v)]};form(k,nu,low?4:10,(u,v)=>top(1-u,v),H.cloth,(u,_v)=>col(1-u),true,true)
 // The edge that hangs down, cut in tongues and bound with tape.
 if(o.valance){const h=o.valance;form(k,low?nu:nu*2,2,(u,v)=>{const [x,,z]=top(1-u,0),y=top(1-u,0)[1],f=1-u,t=abs(sin(f*sides*3*PI));return [x*(1.004+.012*sin(f*90)),y-(1-v)*h*(.62+.38*t),Z+(z-Z)*(1.004+.012*sin(f*90))]},H.cloth,(u,v)=>tone(col(1-u),v<.1?.55:.92),true,true)}
 return {top}}
// A wall of canvas, or a curtain. Folds run down from where it is tied.
const drop=(k:Kit,a:P,b:P,h0:number,h1:number,t:C|((u:number,v:number)=>C),low:boolean,folds=9,deep=.06)=>{const dx=b[0]-a[0],dz=b[2]-a[2],m=hypot(dx,dz)||1;form(k,low?8:max(12,folds*5),low?2:5,(u,v)=>{const o=deep*(1.15-v)*(sin(u*folds*tau)+.5*sin(u*folds*tau*1.7+a[0])),y=(a[1]+(b[1]-a[1])*u)+h0+(h1-h0)*v;return [a[0]+dx*u-dz/m*o,y,a[2]+dz*u+dx/m*o]},H.cloth,t,false,true)}
const rope=(k:Kit,a:P,b:P)=>{const n=4;for(let i=0;i<n;i++){const p=(u:number):P=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-.10*sin(u*PI),a[2]+(b[2]-a[2])*u];k.beam(p(i/n),p((i+1)/n),.018,L.plain,[.42,.36,.25])}k.beam([b[0]*1.0,b[1]+.12,b[2]],[b[0]-(b[0]-a[0])*.06,b[1]-.2,b[2]-(b[2]-a[2])*.06],.045,L.boards,fresh)}
// —— What stands on a counter ——
const cup=(k:Kit,x:number,y:number,z:number,t:C,s=1)=>turned(k,x,z,[[.030*s,y],[.044*s,y+.02*s],[.050*s,y+.085*s],[.042*s,y+.085*s],[.036*s,y+.03*s]],8,L.plain,t)
const bottle=(k:Kit,x:number,y:number,z:number,t:C,h=.31)=>turned(k,x,z,[[.040,y],[.042,y+h*.55],[.036,y+h*.66],[.014,y+h*.78],[.014,y+h],[.0,y+h]],9,H.glass,t)
const jarOf=(k:Kit,x:number,y:number,z:number,t:C,r=.10,h=.26)=>{turned(k,x,z,[[r*.9,y],[r,y+.02],[r,y+h*.8],[r*.72,y+h*.92]],12,H.glass,t);turned(k,x,z,[[r*.76,y+h*.90],[r*.78,y+h],[0,y+h+.01]],12,L.plain,[.30,.28,.24])}
const crate=(k:Kit,x:number,y:number,z:number,w:number,h:number,d:number,t:C,fill:readonly C[]|undefined,q:()=>number)=>{for(const s of [-1,1])for(let i=0;i<3;i++){const v=y+h*(i+.5)/3;k.box(x,v,z+s*d/2,w,h/3-.025,.02,L.boards,t,0,.8+.3*q());k.box(x+s*w/2,v,z,.02,h/3-.025,d,L.boards,t,0,.8+.3*q())}k.box(x,y+h*.42,z,w*.94,h*.7,d*.94,L.plain,[.06,.045,.03]);if(fill)for(let i=0;i<5;i++)for(let j=0;j<3;j++){const e=w*.092*(.9+.3*q());round_(k,x-w*.38+w*.19*i,y+h*.9+.03*q(),z-d*.28+d*.28*j,e,e*.94,e,L.plain,tone(fill[floor(q()*fill.length)],.8+.4*q()),7,5)}}
const board=(k:Kit,x:number,z:number,turn:number,q:()=>number)=>{const c=cos(turn),s=sin(turn),p=(a:number,y:number,b:number):P=>[x+a*c+b*s,y,z-a*s+b*c];for(const e of [-1,1]){k.beam(p(e*.32,0,.18),p(e*.28,1.22,0),.045,L.boards,oak);k.beam(p(e*.30,0,-.22),p(e*.27,1.12,-.02),.04,L.boards,oak)}k.face(p(-.29,.32,.15),p(.29,.32,.15),p(.27,1.16,.035),p(-.27,1.16,.035),L.plain,[.028,.034,.032]);for(let i=0;i<5;i++){const y=1.04-.135*i,w=.10+.09*q();k.beam(p(-.20,y,.060+.0*i+(1.1-y)*.14),p(-.20+w*2,y+.004,.060+(1.1-y)*.14),.013,L.plain,[.50,.50,.47],.028)}}
const trestle=(k:Kit,x0:number,x1:number,t:C|undefined,low:boolean)=>{const n=max(2,Math.round((x1-x0)/1.6));for(let i=0;i<=n;i++){const x=x0+.15+(x1-x0-.3)*i/n;for(const e of [-1,1])k.beam([x,0,-.36+e*.30],[x,.88,-.36+e*.12],.05,L.boards,oak)}for(let i=0;i<4;i++)k.box((x0+x1)/2,.90,-.36+(i-1.5)*.18,x1-x0,.035,.17,L.boards,fresh,0,.85+.08*i);if(t){k.box((x0+x1)/2,.925,-.36,x1-x0+.04,.012,.76,H.cloth,t);drop(k,[x0-.02,0,.03],[x1+.02,0,.03],.10,.925,t,low,floor((x1-x0)*3),.028)}}
const urn=(k:Kit,x:number,z:number,s=1,t:C=[.46,.225,.105])=>{const y=.93;turned(k,x,z,[[.10*s,y],[.12*s,y+.03],[.10*s,y+.06*s],[.165*s,y+.12*s],[.175*s,y+.38*s],[.15*s,y+.44*s],[.155*s,y+.46*s],[.09*s,y+.54*s],[.03*s,y+.56*s],[.035*s,y+.61*s],[0,y+.63*s]],16,H.glass,t);k.beam([x,y+.15*s,z+.16*s],[x,y+.15*s,z+.27*s],.028,L.plain,[.40,.30,.10]);for(const e of [-1,1])k.beam([x+e*.17*s,y+.30*s,z],[x+e*.235*s,y+.30*s,z],.03,L.plain,[.05,.04,.03])}

// —— The eight ——
const marquee=(green:C=[.040,.110,.060]):Stall=>(k,low,q)=>{
 const w=7.4,d=4.6,z=-1.75,sides=10,stripe=(u:number):C=>floor(u*44)%2?green:cream,{top}=canopy(k,{w,d,eave:2.32,rise:1.75,ridge:3.2,z,sides,stripe,valance:.34,low})
 for(const x of [-1.6,1.6]){limb(k,[[x,-.3,z],[x,4.35,z]],.055,.045,8,fresh,.02,H.wood);round_(k,x,4.42,z,.075,.09,.075,L.plain,[.50,.36,.10],8,6)}
 for(let i=0;i<sides;i++){const [x,y,Z]=top(i/sides,0),o=hypot(x,Z-z);limb(k,[[x,-.3,Z],[x,y+.02,Z]],.036,.032,6,fresh,.02,H.wood);if(!low)rope(k,[x,y,Z],[x+x/o*1.35,0,Z+(Z-z)/o*1.35])}
 // Three sides are laced shut; behind the table one flap is thrown open.
 const B=z-d/2+.05,E=w/2-.10;drop(k,[-E,0,B],[.9,0,B],0,2.25,(u)=>floor(u*11)%2?green:cream,low,8);drop(k,[1.9,0,B],[E,0,B],0,2.25,(u)=>floor(u*5)%2?green:cream,low,4);for(const e of [-1,1])drop(k,[e*E,0,B],[e*E,0,z+.5],0,2.25,(u)=>floor(u*7)%2?green:cream,low,5)
 trestle(k,-2.9,2.6,[.60,.585,.54],low)
 if(!low){urn(k,-2.35,-.42,1.1);urn(k,-1.92,-.45,.9,[.42,.40,.36]);for(let i=0;i<14;i++)cup(k,-1.45+(i%7)*.115,.932+(i>6?.055:0),-.45+.03*(i%2),[.62,.61,.57]);
  // Sponge, scones under a glass, a pie with a slice out of it.
  for(const [x,r,h,t] of [[.05,.17,.13,[.50,.28,.085]],[.55,.16,.07,[.42,.22,.075]],[1.05,.17,.10,[.30,.13,.05]]] as const){turned(k,x,-.42,[[.05,.93],[.03,1.02],[r*1.35,1.04],[r*1.35,1.055],[0,1.056]],14,L.plain,[.62,.61,.57]);turned(k,x,-.42,[[r,1.056],[r*1.02,1.056+h*.45],[r*.98,1.056+h*.5],[r*1.01,1.056+h],[0,1.058+h]],16,L.stucco,t)}
  for(let i=0;i<9;i++)round_(k,1.55+.10*(i%3),.985+.0*i,-.55+.12*floor(i/3),.050,.040,.050,L.stucco,[.46,.29,.12],7,5);for(let i=0;i<4;i++)jarOf(k,2.02+.13*i,.93,-.40,([[.32,.02,.02],[.42,.20,.02],[.10,.015,.05],[.36,.24,.03]] as C[])[i],.05,.13)
  board(k,3.35,.35,-.35,q);thing('crate-apples',3.0,0,-1.0,.1);thing('crate-apples',3.02,.272,-1.02,-.08);for(let i=0;i<2;i++)thing('churn',-3.25+.52*i,0,.25+.1*i,1+i*2);thing('rolls',.05,.94,-.72,.5);thing('jug',2.35,.94,-.62,1.2)
  // Bunting along the front.
  for(let i=0;i<22;i++){const u=i/21,x=-3.5+7*u,y=2.18-.20*sin(((u*3)%1)*PI),c=([[.36,.020,.022],cream,[.030,.070,.20],[.48,.33,.06]] as C[])[i%4];k.tri([x-.10,y,.66],[x+.10,y,.66],[x+.01,y-.23,.68],H.cloth,c)}}
 return [[-1.7,-1.05,PI],[1.0,-1.1,PI],[-1.2,.75,0],[-.75,1.55,.2],[-1.3,2.3,-.1],[1.3,.85,.1],[2.3,1.4,1.9]]}
const wagon:Stall=(k,low,q)=>{
 const wood:C=[.235,.155,.090],blue:C=[.085,.145,.155],y=.98,z=-1.35,l=3.7,w=1.35,n=low?6:12
 // The box with its flared sides, four wheels, and the bows that carry the canvas.
 k.box(0,y,z,l,.09,w,L.boards,wood);for(const e of [-1,1])for(let i=0;i<4;i++)k.beam([-l/2-.05*i,y+.13+i*.16,z+e*(w/2+.035*i)],[l/2+.05*i,y+.13+i*.16,z+e*(w/2+.035*i)],.045,L.boards,tone(blue,.8+.12*i),.15);for(const e of [-1,1])for(let i=0;i<4;i++)k.beam([e*(l/2+.02+.05*i*.9),y+.13+i*.16,z-w/2],[e*(l/2+.02+.05*i*.9),y+.13+i*.16,z+w/2],.045,L.boards,tone(blue,.75+.12*i),.15)
 for(const [x,r] of [[-1.18,.50],[1.14,.62]] as const)for(const e of [-1,1])wheel(k,x,r,z+e*(w/2+.16),r,[.40,.13,.055],{low,thick:.08});for(const x of [-1.18,1.14])k.beam([x,.56,z-w/2-.2],[x,.56,z+w/2+.2],.12,L.boards,wood);limb(k,[[-1.2,.62,z],[-2.6,.45,z+.05],[-3.9,.10,z+.15]],.055,.045,7,wood,.05,H.wood)
 const arch=(a:number,x:number):P=>{const lean=x*.055*max(0,1),sagX=.055*sin((x/l+.5)*4*PI)**2;return [x+lean*.6*sin(a)*1.0,y+.62+(1.38-sagX)*sin(a)**.9,z-(w/2+.13-.02*sin(a))*cos(a)]};form(k,low?10:26,low?4:16,(u,v)=>arch(u*PI,-l/2*1.10+l*1.10*v),H.cloth,(u,v)=>tone([.56,.51,.40],.92+.1*noise(u*7,v*9)),false);for(let i=0;i<5;i++){const x=-l/2+.08+(l-.16)*i/4;limb(k,Array.from({length:n},(_,j)=>{const p=arch(j/(n-1)*PI,x);return [p[0],p[1]-.03,z+(p[2]-z)*.975] as P}),.022,.022,5,fresh,.02,H.wood)}
 // The gathered back of the canvas, a shelf that folds down, a coffee pot over the fire.
 trestle(k,-1.7,1.5,undefined,low);for(let i=0;i<(low?0:9);i++)cup(k,-1.45+i*.13,.92,-.34+.06*(i%2),i%2?[.07,.16,.24]:[.50,.49,.45],1.1)
 if(!low){turned(k,.05,-.40,[[.13,.92],[.15,.95],[.105,1.24],[.11,1.26],[.03,1.32],[0,1.33]],14,L.plain,[.055,.10,.15]);k.beam([.16,1.0,-.40],[.30,1.20,-.40],.035,L.plain,[.055,.10,.15]);for(let i=0;i<3;i++)round_(k,.55+.30*i,.99,-.42,.135,.075,.105,L.stucco,[.42,.25,.10],10,7);k.box(1.28,.97,-.40,.26,.09,.34,L.boards,oak);round_(k,1.28,1.06,-.40,.09,.055,.12,L.plain,[.52,.36,.09],10,6)}
 for(let i=0;i<9;i++){const a=i/9*tau;round_(k,3.1+.42*cos(a),.05,.25+.42*sin(a),.13,.10,.11,L.stucco,[.22,.215,.20],7,5)}for(let i=0;i<6;i++){const a=i*1.05;log(k,[3.1+.36*cos(a),.05,.25+.36*sin(a)],[3.1-.02*cos(a),.30,.25-.02*sin(a)],.045,6,[.055,.045,.04])}for(let i=0;i<3;i++){const a=i/3*tau+.3;k.beam([3.1+.72*cos(a),0,.25+.72*sin(a)],[3.1,1.75,.25],.045,L.boards,oak)}k.beam([3.1,1.72,.25],[3.1,.95,.25],.014,L.plain,iron);turned(k,3.1,.25,[[.10,.52],[.20,.58],[.22,.80],[.19,.92],[.21,.94]],12,L.plain,[.028,.028,.028])
 thing('chest',-2.35,0,-.45,.1);thing('cask',2.1,0,-.80,.7,.92);thing('pail',2.72,0,-.35,.4);log(k,[-3.0,.20,1.6],[-1.2,.22,2.1],.20,low?7:12,[.17,.12,.08])
 return [[-.6,-.72,PI],[.35,.70,0],[.95,1.35,.2],[-1.55,.95,-.2],[2.35,1.1,2.1]]}
const hut:Stall=(k,low,q)=>{
 const cane:C=[.40,.31,.135],n=low?10:26,z=-1.2,R=2.45,post=(x:number,Z:number,h:number)=>{limb(k,[[x,-.3,Z],[x+.02,h*.5,Z],[x,h,Z]],.062,.052,low?6:9,cane,.03,H.wood);for(let i=1;i<5;i++)turned(k,x,Z,[[.066,h*i/5-.015],[.074,h*i/5],[.066,h*i/5+.015]],8,L.plain,tone(cane,.6))}
 for(const [x,Z] of [[-1.65,-.12],[1.65,-.12],[-1.65,-2.3],[1.65,-2.3]] as const)post(x,Z,2.45)
 // Palm leaves in three layers, each with a ragged edge.
 for(let j=0;j<3;j++)form(k,n,low?2:5,(u,v)=>{const a=(1-u)*tau,r0=R*(1.02-.29*j),r1=R*(.52-.24*j),r=r0+(r1-r0)*v+(v<.05?.10*(noise(a*11,j*3)-.5):0),y0=2.18+.60*j;return [r*1.12*cos(a),y0+.98*v**.9+(v<.05?-.16*noise(a*13,j*5+2):0),z+r*.86*sin(a)]},L.thatch,(u,v)=>tone([.34,.255,.13],.55+.55*v+.35*noise(u*60,j+v*2)))
 round_(k,0,4.35,z,.10,.17,.10,L.thatch,[.30,.22,.11],8,6)
 for(let i=0;i<(low?10:30);i++)limb(k,[[-1.72+3.44*(i+.5)/(low?10:30),0,-.06],[-1.72+3.44*(i+.5)/(low?10:30),.94,-.04]],low?.10:.055,low?.10:.052,low?5:7,tone(cane,.75+.5*q()),.03,H.wood);for(let i=0;i<4;i++)k.box(0,.97,-.14-.16*i,3.75,.045,.15,L.boards,[.34,.22,.12],0,.85+.1*i);for(const y of [.25,.72])k.beam([-1.75,y,.02],[1.75,y,.02],.05,L.boards,tone(cane,.8))
 if(!low){const heap=(x:number,Z:number,r:number,c:readonly C[])=>{for(let l=0;l<4;l++)for(let i=0;i<(4-l)**2;i++){const m=4-l;round_(k,x+(i%m-(m-1)/2)*r*1.95,1.0+r*.9+l*r*1.45,Z+(floor(i/m)-(m-1)/2)*r*1.95,r,r*.95,r,L.plain,tone(c[floor(q()*c.length)],.8+.35*q()),8,6)}};heap(-1.25,-.42,.052,[[.62,.24,.015],[.66,.30,.02]]);heap(-.62,-.42,.048,[[.24,.36,.04],[.32,.42,.05]])
  for(const x of [.95,1.22,1.47]){turned(k,x,-.42,[[.05,1.0],[.095,1.06],[.105,1.16],[.085,1.27],[.05,1.31]],10,L.shingle,[.40,.23,.045]);for(let i=0;i<7;i++){const a=i*2.4;k.tri([x-.02,1.30,-.42],[x+.02,1.30,-.42],[x+.12*cos(a),1.50+.03*(i%3),-.42+.12*sin(a)],L.plain,[.09,.17,.05])}}
  for(let i=0;i<6;i++){const x=-.05+.13*i;turned(k,x,-.30,[[.030,.995],[.040,1.0],[.045,1.13],[.0,1.128]],9,H.glass,i%2?[.55,.24,.02]:[.46,.06,.06]);k.beam([x+.01,1.08,-.30],[x+.04,1.22,-.29],.008,L.plain,[.55,.52,.45])}
  // Green coconuts hang from the eaves in a net, a hammock at the side.
  for(let i=0;i<7;i++)round_(k,1.85+.10*cos(i*2.4),1.72-.10*i*.8,-.05+.10*sin(i*2.4),.115,.135,.115,L.plain,tone([.16,.24,.05],.8+.4*q()),9,7);k.beam([1.85,2.3,-.05],[1.85,1.7,-.05],.012,L.plain,[.40,.33,.2]);post(4.6,-1.5,1.9);form(k,16,9,(u,v)=>{const x=1.72+2.85*u,s=sin(u*PI);return [x,1.55-.78*s-.10*s*(1-(2*v-1)**2),-1.8+.35*u+(v-.5)*.95*s**.6]},H.cloth,(_u,v)=>floor(v*9)%3===0?[.55,.30,.03]:floor(v*9)%3===1?[.06,.24,.20]:[.55,.49,.36],false,true);board(k,2.55,.35,-.4,q)}
 return [[-.3,-.95,PI],[.9,-1.0,PI],[.15,.70,0],[.75,1.30,.3],[-1.2,.85,-.2],[2.0,1.7,2.2]]}
// Bodies of sheet metal: a section that is rounded at its corners, drawn along x.
const shell=(k:Kit,l:number,w:number,y0:number,h:number,z:number,front:(s:number)=>number,colour:(x:number,y:number,side:number)=>readonly [number,C],low:boolean)=>{const N=low?24:72,M=low?16:44,at=(u:number,v:number):P=>{const s=v*2-1,a=u*tau,c=cos(a),e=sin(a),p=.34,r=1/((abs(c)**(1/p)+abs(e)**(1/p))**p),shrink=1-front(s);return [l/2*sign(s)*abs(s)**.86,y0+h/2+h/2*e*r*(e>0?1-.30*(1-shrink):shrink),z+w/2*c*r*shrink*(e>0?1-.10*e*r:1)]}
 const from=k.p.length;form(k,N,M,at,L.plain,(_u,_v,p)=>colour(p[0],p[1],p[2]-z)[1]);for(let i=from/3;i<k.p.length/3;i+=6){const x=(k.p[3*i]+k.p[3*i+6])/2,y=(k.p[3*i+1]+k.p[3*i+7])/2,b=(k.p[3*i+2]+k.p[3*i+8])/2-z,[m,c]=colour(x,y,b);for(let j=0;j<6;j++){k.m[3*(i+j)+2]=m;for(let e=0;e<3;e++)k.c[3*(i+j)+e]=c[e]}}for(const e of [-1,1]){const n=low?10:22,v=e<0?0:1,c:P=[e*l/2,y0+h/2,z];for(let i=0;i<n;i++){const a=at(i/n,v),b=at((i+1)/n,v);k.tri(c,e>0?b:a,e>0?a:b,L.plain,colour(e*l/2,y0+h/2,0)[1])}}}
const tyre=(k:Kit,x:number,z:number,r:number,low:boolean)=>{const n=low?12:24,ring=(rows:readonly [number,number][],l:number,t:C)=>{for(let j=0;j+1<rows.length;j++)for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,p=(w:number,q:readonly [number,number]):P=>[x+q[0]*cos(w),r+q[0]*sin(w),z+q[1]];k.face(p(a,rows[j]),p(b,rows[j]),p(b,rows[j+1]),p(a,rows[j+1]),l,t)}};for(const e of [-1,1])ring([[r*.62,e*.085],[r*.95,e*.09],[r,e*.05]],L.plain,[.022,.022,.022]);ring([[r,-.05],[r,.05]],L.plain,[.020,.020,.020]);for(const e of [-1,1]){ring([[r*.62,e*.075],[r*.30,e*.05]],L.plain,[.50,.48,.42]);ring([[r*.32,e*.06],[r*.12,e*.11],[.001,e*.12]],H.glass,[.34,.34,.33])}}
const awning=(k:Kit,x0:number,x1:number,y:number,z:number,out:number,a:C,b:C,low:boolean)=>{const n=max(4,Math.round((x1-x0)/.27));form(k,n*(low?1:2),low?2:6,(u,v)=>[x0+(x1-x0)*u,y-.34*(1-v)-.055*sin(v*PI)*(1+.4*sin(u*PI)),z+out*(1-v)],H.cloth,(u)=>floor(u*n)%2?a:b,false,true);form(k,n*(low?2:4),1,(u,v)=>[x0+(x1-x0)*u,y-.34-(1-v)*.17*(.55+.45*abs(sin(u*n*PI))),z+out+.01],H.cloth,(u)=>tone(floor(u*n)%2?a:b,.9),false,true);for(const x of [x0+.03,x1-.03])k.beam([x,y-.95,z+.02],[x,y-.37,z+out-.03],.026,L.plain,[.45,.44,.41])}
const van:Stall=(k,low,q)=>{
 const sea:C=[.105,.255,.285],top:C=[.60,.575,.49],z=-1.0,l=4.3,open=(x:number,y:number,s:number)=>s>.5&&x>-.95&&x<.85&&y>1.02&&y<1.78
 shell(k,l,1.72,.36,1.72,z,s=>s<0?.055*abs(s)**9:.03*abs(s)**9,(x,y,s)=>{if(open(x,y,s))return [L.plain,[.030,.026,.022]];const glass=y>1.26&&y<1.72&&(abs(s)>.6?(x<-1.15&&x>-1.85||x>1.05&&x<1.75):abs(s)<.66&&abs(s)>.05&&abs(x)>1.95);if(glass)return [H.glass,[.030,.045,.050]];return y>1.16||y>1.02+.12*cos(x*.7)&&x<-1.4?[H.paint,top]:[H.paint,sea]},low)
 for(const x of [-1.36,1.34])for(const e of [-1,1])tyre(k,x,z+e*.74,.325,low);k.box(-l/2-.07,.50,z,.09,.15,1.62,L.plain,[.50,.49,.45]);k.box(l/2+.07,.50,z,.09,.15,1.62,L.plain,[.50,.49,.45]);for(const e of [-1,1]){const n=14;for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,p=(w:number,r:number,o:number):P=>[-l/2-o,.90+r*sin(w),z+e*.56+r*cos(w)];k.tri(p(0,0,.075),p(b,.095,.045),p(a,.095,.045),H.glass,[.46,.45,.40]);k.face(p(a,.095,.05),p(b,.095,.05),p(b,.125,.02),p(a,.125,.02),L.plain,[.50,.49,.45])}}
 // The side is open: a shelf, a stove with two kettles, boards that dry against the van.
 k.box(-.05,.99,-.02,1.95,.045,.42,L.boards,fresh);awning(k,-1.08,.98,2.12,-.10,1.05,[.56,.33,.045],cream,low);if(!low){for(let i=0;i<8;i++)cup(k,-.85+.115*(i%8),1.012,.03+.04*(i%2),i%3?[.58,.56,.50]:[.10,.24,.26]);urn(k,.62,-.10,.62);for(let i=0;i<5;i++)jarOf(k,.05+.12*i,1.25,-.62,([[.36,.20,.06],[.12,.05,.02],[.50,.40,.22]] as C[])[i%3],.045,.13);for(let i=0;i<12;i++)round_(k,-1.0+1.9*i/11,1.72-.05*sin(i/11*PI*3)**2,-.12,.022,.028,.022,L.paper,[.60,.48,.28],6,5)}
 const surf=(x:number,Z:number,h:number,lean:number,spin:number,t:C,s:C,flat=false)=>{form(k,low?8:18,low?6:20,(u,v)=>{const a=u*tau,w=.27*sin(PI*min(1,v*.94+.045))**.62*(1-.12*v),X=w*cos(a),Y=h*v,O=.035*sin(a)+.10*(2*v-1)**4*(v>.5?1:.3);return flat?[x+Y-h/2,2.20+O,Z+X]:[x+X*cos(spin)+O*sin(spin),.03+Y*cos(lean),Z-X*sin(spin)+O*cos(spin)-Y*sin(lean)]},H.paint,(u)=>abs(cos(u*tau))<.16?s:t)};surf(-.2,z-.34,2.7,0,0,[.56,.53,.44],[.40,.06,.03],true);surf(-.1,z+.30,2.5,0,0,[.52,.20,.035],[.58,.55,.46],true);surf(1.45,.28,2.35,.17,.25,[.55,.52,.43],[.06,.16,.22]);surf(2.02,.40,2.05,.20,-.1,[.10,.26,.27],[.58,.55,.46]);for(const x of [-1.0,.7])k.box(x,2.13,z,.05,.07,1.45,L.plain,[.40,.40,.38])
 thing('crate',-1.9,0,.35,.1);thing('crate-lemons',-1.88,.272,.34,-.05);board(k,-2.55,.55,.35,q);for(let i=0;i<2;i++){const x=2.9+i*.95;k.box(x,.40,1.35,.55,.04,.50,H.cloth,i?[.52,.30,.04]:[.09,.22,.24]);k.face([x-.27,.42,1.12],[x+.27,.42,1.12],[x+.27,.98,.92],[x-.27,.98,.92],H.cloth,i?[.52,.30,.04]:[.09,.22,.24]);for(const a of [-.27,.27]){k.beam([x+a,0,1.55],[x+a,.62,1.05],.03,L.boards,fresh);k.beam([x+a,0,1.05],[x+a,.42,1.58],.03,L.boards,fresh)}}
 return [[.05,.95,0],[-.45,1.65,.2],[.35,2.35,-.1],[-1.6,1.4,.6],[2.4,2.3,2.6]]}
const tea:Stall=(k,low,q)=>{
 const wood:C=[.155,.098,.058],indigo:C=[.026,.040,.105],red:C=[.36,.026,.018],z=-1.05
 for(const [x,Z] of [[-1.75,-.05],[1.75,-.05],[-1.75,-2.05],[1.75,-2.05]] as const){k.box(x,1.22,Z,.13,2.5,.13,L.boards,wood);k.box(x,.02,Z,.30,.16,.30,L.stucco,[.24,.24,.22])}for(const Z of [-.05,-2.05])k.beam([-2.05,2.42,Z],[2.05,2.42,Z],.12,L.boards,wood,.15);for(const x of [-1.75,1.75])k.beam([x,2.32,-2.3],[x,2.32,.2],.11,L.boards,wood,.14)
 swept(k,{z,w:4.7,d:3.3,y:2.48,rise:1.05,crown:.10,lift:.16,l:L.shingle,t:[.115,.080,.055],under:[.17,.115,.07],edge:[.10,.07,.045],thick:.10,low});k.beam([-.85,3.60,z],[.85,3.60,z],.17,L.boards,tone(wood,.8),.15)
 // Noren: five cloths side by side on one rod, white rings printed on three of them.
 for(let i=0;i<5;i++){const x0=-1.62+i*.65,x1=x0+.63;form(k,low?6:18,low?4:16,(u,v)=>[x0+(x1-x0)*u,1.62+.66*v,.06+.05*(1-v)*sin(u*5+i*2)+.06*(1-v)*sin(i*1.7)],H.cloth,(u,v)=>{const r=hypot((u-.5)*.63,(v-.48)*.66);return i%2===0&&r<.17&&r>.125||i%2===0&&r<.055?[.58,.56,.50]:indigo},false)}k.beam([-1.75,2.30,.06],[1.75,2.30,.06],.035,L.boards,[.36,.29,.13])
 for(let i=0;i<6;i++)k.box(-1.45+.58*i,.47,-.06,.55,.92,.03,L.boards,[.25,.165,.095],0,.8+.09*(i%3));for(let i=0;i<3;i++)k.box(0,.95,-.10-.20*i,3.7,.045,.19,L.boards,[.33,.225,.13],0,.9+.06*i);drop(k,[-1.7,.0,-2.0],[1.7,0,-2.0],.5,2.3,[.42,.38,.29],low,6)
 if(!low){turned(k,-1.2,-.36,[[.10,.975],[.17,1.02],[.185,1.12],[.12,1.20],[.05,1.215],[.02,1.245],[0,1.25]],14,L.stucco,[.035,.034,.033]);for(const e of [-1,1])k.beam([-1.2+e*.15,1.16,-.36],[-1.2+e*.11,1.36,-.36],.018,L.plain,iron);k.beam([-1.31,1.36,-.36],[-1.09,1.36,-.36],.020,L.plain,iron);for(let i=0;i<9;i++)cup(k,-.75+.15*i,.975,-.24+.07*(i%2),([[.10,.17,.13],[.30,.13,.06],[.52,.50,.44]] as C[])[i%3],1.25);for(let i=0;i<3;i++){for(let j=0;j<3;j++)round_(k,.85+.24*i,1.0+.0*j,-.44+.075*j,.034,.034,.034,L.plain,([[.55,.30,.34],[.60,.57,.50],[.20,.30,.09]] as C[])[j],8,6)}for(const x of [-1.95,1.95]){round_(k,x,2.02,.20,.155,.20,.155,L.paper,[.52,.085,.045],14,10);for(const y of [1.83,2.21])turned(k,x,.20,[[.09,y-.02],[.095,y],[.09,y+.02]],10,L.plain,[.03,.025,.02])}}
 // A bench under red felt in the shade of a paper umbrella as wide as a room.
 for(const [x,Z,s] of [[4.1,.35,1.45],[-3.9,1.2,1.25]] as const){const n=low?12:30,y=2.45*s*.80;limb(k,[[x-.35,-.2,Z-.15],[x-.12,y*.6,Z-.05],[x,y+.25,Z]],.034,.030,7,[.34,.27,.12],.03,H.wood);form(k,n*(low?1:2),low?2:7,(u,v)=>{const a=(1-u)*tau,r=1.05*s*(1-v),rib=.018*(1-v)*abs(sin(a*n/2));return [x+r*cos(a)-.0,y-.44*s*(1-v)**1.35+.12*r*cos(a)*.5-rib,Z+r*sin(a)]},H.cloth,(u,v)=>v>.30&&v<.37?[.55,.52,.45]:tone(red,floor(u*n*2)%2?.82:1.05));if(!low)for(let i=0;i<n;i++){const a=i/n*tau;k.beam([x+.95*s*cos(a),y-.41*s+.06*s*cos(a),Z+.95*s*sin(a)],[x,y-.02,Z],.012,L.boards,[.38,.30,.14])}
  k.box(x,.41,Z+.15,1.75,.05,.78,L.boards,wood);for(const a of [-.75,.75])for(const b of [-.2,.5])k.box(x+a,.2,Z+b,.07,.42,.07,L.boards,wood);k.box(x,.445,Z+.15,1.70,.022,.74,H.cloth,red);drop(k,[x-.85,0,Z+.53],[x+.85,0,Z+.53],.14,.45,red,low,4,.012)}
 return [[-.4,-.95,PI],[.8,-1.0,PI],[-.55,.80,0],[.05,1.35,.2],[1.15,.85,-.2],[2.35,1.7,2.6]]}
const bar:Stall=(k,low,q)=>{
 const stone_:C=[.42,.345,.235],pale_:C=[.55,.50,.40],post:C=[.25,.185,.12],leaf:C=[.085,.135,.028]
 for(let i=0;i<5;i++)k.box(-1.6+.8*i,.46,-.20,.82,1.0,.50,L.rubble,stone_,0,.88+.24*noise(i*2.1,3));k.box(0,1.0,-.18,4.3,.09,.72,L.stucco,pale_);k.box(-2.05,.46,-.95,.50,1.0,1.1,L.rubble,stone_,0,.95);k.box(-2.05,1.0,-.95,.66,.09,1.3,L.stucco,pale_)
 // Chestnut poles, forked where they carry the beams, and a vine that is older than the bar.
 const P_:readonly [number,number][]=[[-2.7,.55],[2.7,.55],[-2.6,-2.6],[2.6,-2.6]];for(const [x,Z] of P_)limb(k,[[x,-.3,Z],[x+.05,1.2,Z],[x-.02,2.55,Z]],.10,.075,low?6:11,post,.18,H.wood);for(const Z of [.55,-2.6])limb(k,[[-3.2,2.56,Z],[0,2.62,Z+.03],[3.2,2.58,Z]],.085,.075,low?6:10,post,.14,H.wood,true);for(let i=0;i<(low?5:9);i++){const x=-2.8+5.6*i/(low?4:8);limb(k,[[x,2.70,-3.0],[x+.04*sin(i),2.72,-1],[x,2.70,1.0]],.045,.035,low?5:7,post,.16,H.wood,true)}
 limb(k,[[-2.95,-.2,.75],[-2.85,.8,.60],[-2.60,1.7,.70],[-2.55,2.6,.50],[-1.6,2.80,.1],[-.2,2.78,-.4]],.085,.030,low?6:10,[.16,.115,.075],.3,H.wood);for(let i=0;i<(low?16:70);i++){const x=-3+6*q()*(.55+.45*q()),Z=-2.9+3.8*q();if(low||noise(x*.9+4,Z*.9)>.38)k.tuft(x,2.80+.10*q(),Z,.26+.20*q(),mix3(leaf,[.24,.17,.03],q()*.35),i*1.7,.55)}for(let i=0;i<(low?0:13);i++){const x=-2.6+5.2*q(),Z=-2.4+3*q(),y=2.52-.05*q();for(let j=0;j<14;j++){const v=j/14;round_(k,x+.055*(1-v)*cos(j*2.4),y-.26*v,Z+.055*(1-v)*sin(j*2.4),.026,.028,.026,H.horn,[.075,.020,.070],6,4)}}
 if(!low){for(let i=0;i<7;i++)bottle(k,-1.75+.125*i,1.045,-.30+.05*(i%2),i%3===1?[.30,.17,.03]:[.020,.045,.016]);for(let i=0;i<8;i++){const x=-.55+.12*i,Z=-.12+.07*(i%2);turned(k,x,Z,[[.035,1.046],[.006,1.052],[.006,1.12],[.036,1.15],[.040,1.21],[.032,1.235]],9,H.glass,i%2?[.16,.012,.022]:[.50,.42,.20])}k.box(.85,1.075,-.22,.52,.05,.30,L.boards,oak);round_(k,.75,1.14,-.22,.12,.06,.09,L.stucco,[.52,.36,.17],10,7);turned(k,1.0,-.20,[[.10,1.10],[.105,1.16],[0,1.165]],14,L.plain,[.58,.48,.24]);jarOf(k,1.35,1.045,-.25,[.10,.11,.03],.075,.20);lying(k,-2.05,1.05,-1.05,.24,.62,16,oak,.0)}
 thing('crate-lemons',2.40,0,.05,.1);thing('crate',2.42,0,-.45,.04);thing('basket-lemons',3.05,0,.30,.6);cask(k,1.75,0,1.55,.33,.92,low?10:18);if(!low){bottle(k,1.68,.90,1.50,[.020,.045,.016]);cup(k,1.86,.90,1.62,[.44,.18,.08])}for(let i=0;i<3;i++){const x=-1.35+.85*i,Z=.52;turned(k,x,Z,[[.17,.66],[.18,.70],[0,.705]],10,L.boards,post);for(let j=0;j<3;j++){const a=j/3*tau+i;k.beam([x+.20*cos(a),0,Z+.20*sin(a)],[x+.09*cos(a),.67,Z+.09*sin(a)],.04,L.boards,post)}}board(k,-3.35,.9,.3,q)
 return [[-.6,-.95,PI],[.9,-1.0,PI],[.55,.62,0],[1.25,1.0,-.6],[2.2,1.95,-1.9],[-.2,1.45,.1]]}
const dram:Stall=(k,low,q)=>{
 const cloth:C=[.29,.245,.155],copper:C=[.52,.215,.095],z=-1.7,n=low?14:30
 // A sheet of waxed canvas over a ridge pole that rests on two crossed pairs; its front is thrown up on two staves.
 for(const x of [-2.6,2.6])for(const e of [-1,1])limb(k,[[x+.05*e,-.3,z+e*1.95],[x,1.6,z+e*.82],[x-.03*e,3.15,z-e*.25]],.060,.045,low?5:9,[.22,.165,.11],.12,H.wood);limb(k,[[-3.1,2.92,z],[0,2.80,z],[3.1,2.94,z]],.060,.050,low?6:9,[.22,.165,.11],.12,H.wood,true);const sag=(x:number)=>.13*(1-(x/2.9)**2)
 form(k,low?8:24,low?4:12,(u,v)=>{const x=2.95-5.9*u,y=.35+(2.86-.35)*v**.9;return [x+.05*sin(v*9+x),y-sag(x)*v-.05*sin(v*PI),z-2.05*(1-v)-.08*sin(v*PI)+.04*sin(x*5)*(1-v)]},H.cloth,(u,v)=>tone(cloth,.86+.22*noise(u*8,v*6)),false);form(k,low?8:24,low?4:12,(u,v)=>{const x=-2.95+5.9*u,out=1-v;return [x,2.86-sag(x)*v-.62*out-.16*sin(out*PI)-.05*sin(u*4*PI)**2*out,z+2.35*out]},H.cloth,(u,v)=>tone(cloth,.90+.22*noise(u*8+5,v*6)),false);for(const x of [-2.8,2.8]){limb(k,[[x,-.3,z+2.42],[x,2.28,z+2.35]],.035,.030,7,[.26,.20,.13],.1,H.wood);if(!low){rope(k,[x,2.24,z+2.35],[x*1.28,0,z+3.6]);rope(k,[x,.38,z-2.0],[x*1.1,0,z-2.6])}}
 // The still: a copper pot on a ring of stones, its neck bends into the worm tub.
 turned(k,-1.35,z-.15,[[.46,.52],[.70,.62],[.78,.86],[.70,1.14],[.40,1.36],[.25,1.52],[.18,1.78],[.13,2.05]],n,H.glass,copper);limb(k,[[-1.35,2.02,z-.15],[-1.32,2.24,z-.15],[-1.10,2.36,z-.15],[-.70,2.26,z-.15],[-.25,1.72,z-.15],[-.10,1.42,z-.15]],.125,.050,low?8:16,copper,.0,H.glass);for(const y of [1.36,.74])turned(k,-1.35,z-.15,y>1?[[.415,1.33],[.43,1.36],[.40,1.39]]:[[.775,.71],[.795,.74],[.785,.77]],n,H.glass,tone(copper,.72));for(let i=0;i<12;i++){const a=i/12*tau;round_(k,-1.35+.66*cos(a),.24,z-.15+.66*sin(a),.21,.27,.18,L.stucco,tone([.23,.225,.215],.8+.4*q()),7,5)}cask(k,.05,0,z-.15,.52,1.35,low?10:20)
 // Two casks and a plank are the counter.
 for(const x of [-.9,1.6])thing('cask',x,0,-.28,x*2);for(let i=0;i<3;i++)k.box(.35,.92,-.10-.19*i,3.7,.055,.185,L.boards,[.27,.185,.11],0,.85+.12*i);lying(k,2.15,0,z-.6,.36,.95,low?10:18,oak,.2);lying(k,2.95,0,z-.5,.36,.95,low?10:18,tone(oak,.85),-.1);lying(k,2.55,.62,z-.55,.36,.95,low?10:18,tone(oak,1.1),.05)
 if(!low){for(let i=0;i<5;i++)bottle(k,-1.15+.15*i,.95,-.36,[.33,.145,.015],.30);for(let i=0;i<10;i++){const x=-.2+.115*i;turned(k,x,-.16+.06*(i%2),[[.026,.95],[.034,.96],[.038,1.02],[.030,1.055]],9,H.glass,[.40,.20,.03])}turned(k,1.45,-.25,[[.06,.95],[.085,1.0],[.075,1.10],[.055,1.15],[.065,1.17]],12,L.stucco,[.32,.27,.20]);for(let j=0;j<5;j++)for(let i=0;i<6-j;i++)k.box(-2.75+(i-(5-j)/2)*.21,.055+j*.10,-.35+.03*q(),.20,.09,.42,L.thatch,[.055,.037,.024],.08*(q()-.5),.8+.5*q());drop(k,[1.25,0,.02],[2.05,0,.02],.30,.95,(u,v)=>(floor(u*9)%3===0)!==(floor(v*7)%3===0)?[.030,.060,.045]:floor(u*18)%7===0||floor(v*14)%6===0?[.36,.045,.035]:[.035,.045,.095],low,3,.02)}
 return [[-.1,-.95,PI],[.25,.72,0],[.85,1.15,.2],[-.75,.9,-.3],[1.7,1.9,2.8]]}
const trailer=(low_:C,high:C,stripe:C,tins:readonly C[]):Stall=>(k,low,q)=>{
 const z=-1.12,l=3.5,open=(x:number,y:number,s:number)=>s>.4&&x>-1.05&&x<1.05&&y>1.24&&y<2.0
 shell(k,l,1.78,.52,1.98,z,s=>s<0?.09*abs(s)**5:.03*abs(s)**9,(x,y,s)=>open(x,y,s)?[L.plain,[.034,.026,.020]]:[H.paint,tone(y>1.20?high:low_,abs(y-1.20)<.03||s>.4&&floor(y*9.1)%1===0&&fract_(y*9.1)<.10?.45:1)],low)
 for(const x of [-.36,.36])for(const e of [-1,1])tyre(k,x,z+e*.92,.30,low);for(const e of [-1,1])form(k,low?8:18,2,(u,v)=>{const a=u*PI;return [.86*cos(a),.32+.46*sin(a)**.6,z+e*(.86+.24*v)]},H.paint,stripe,false)
 for(const e of [-1,1])k.beam([-l/2+.1,.50,z+e*.5],[-l/2-1.35,.48,z],.075,L.plain,[.05,.05,.05]);round_(k,-l/2-1.38,.52,z,.075,.075,.075,L.plain,[.28,.28,.27],9,6);k.beam([-l/2-1.0,.0,z+.05],[-l/2-1.0,.95,z+.05],.05,L.plain,[.30,.30,.29]);for(const x of [-1.5,1.5])k.beam([x,0,z+.7],[x,.54,z+.7],.06,L.plain,[.30,.30,.29]);for(let i=0;i<2;i++)k.box(1.05,.13+.22*i,.22-.22*i,.75,.05,.28,L.boards,oak)
 k.box(0,1.20,-.02,2.35,.045,.46,L.boards,fresh);awning(k,-1.22,1.22,2.42,-.22,1.15,stripe,cream,low)
 // The hatch stands open on two stays, its inside painted black for the prices.
 if(!low){for(let i=0;i<5;i++)jarOf(k,-.92+.26*i,1.222,-.06,tins[i%tins.length],.092,.27);for(let i=0;i<10;i++)turned(k,.42+.10*(i%5),-.10+.13*floor(i/5),[[.028,1.222],[.036,1.23],[.043,1.32],[.034,1.32]],8,H.glass,[.42,.42,.40]);for(let i=0;i<9;i++)k.tuft(.44+.12*(i%5),1.36,-.09+.12*floor(i/5),.055,[.07,.16,.035],i*2.1);round_(k,1.02,1.27,.02,.075,.07,.075,L.plain,[.62,.46,.05],9,6)
  for(let i=0;i<16;i++){const u=i/15;round_(k,-1.7+3.4*u,2.50-.10*sin(u*3*PI)**2,.0-.10,.024,.030,.024,L.paper,[.62,.50,.30],6,5)}
  k.box(-1.95,.30,.55,.50,.60,.50,L.boards,grey);jarOf(k,-1.95,.60,.55,[.50,.42,.14],.15,.42);board(k,2.35,.45,-.4,q);for(let i=0;i<2;i++)k.box(-3.0+.15*i,.20+.40*i,.9-.05*i,1.0,.40,.48,L.thatch,[.44,.335,.145],.2*i)}
 return [[.05,.98,0],[.45,1.65,.2],[-.15,2.35,-.1],[-1.35,1.15,.4],[2.4,2.0,2.6]]}
const fract_=(v:number)=>v-floor(v)

const own:Record<string,readonly Stall[]>={
 autumn:[marquee(),trailer([.16,.022,.026],[.56,.53,.45],[.16,.022,.026],[[.40,.10,.02],[.34,.18,.03],[.24,.04,.03]])],alps:[wagon],jungle:[hut],shore:[van],blossom:[tea],lavender:[bar],heather:[dram],
 bluegrass:[trailer([.045,.105,.075],[.57,.55,.47],[.045,.105,.075],[[.52,.46,.18],[.42,.18,.03],[.50,.22,.16]]),marquee([.30,.024,.024])]}
// Side of the ride, metres before the fence, metres beyond the rope. web/people/crowd-field.ts leaves these rows open.
const places:readonly (readonly [number,number])[]=[[1,17],[-1,17],[1,24],[-1,24],[1,-24],[-1,-24],[1,-30],[-1,-30]]
const dyes:Record<string,readonly [field:C,sleeve:C,mark:C]>={autumn:[[.030,.075,.045],[.50,.36,.09],[.58,.55,.46]],alps:[[.40,.10,.030],[.05,.07,.06],[.58,.54,.44]],jungle:[[.50,.30,.020],[.020,.13,.085],[.020,.13,.085]],shore:[[.075,.21,.25],[.58,.56,.49],[.58,.56,.49]],blossom:[[.56,.53,.46],[.36,.025,.020],[.30,.022,.018]],lavender:[[.105,.050,.19],[.50,.33,.08],[.56,.51,.40]],heather:[[.030,.055,.105],[.10,.12,.13],[.56,.55,.50]],bluegrass:[[.030,.085,.055],[.56,.54,.47],[.56,.54,.47]]}

export function stalls(root:T.Object3D,r:Relief,low:boolean){
 const {c}=r,set=own[c.land??''];if(!set)return
 const lane=[...suggested(c),...suggested(c,true)],waters=c.fords?.length?c.fords:[7,14],q=rand(c.g.length*331+7),flags:Flag[]=[]
 set.forEach((build,i)=>{const g=c.g.find(g=>g.num===waters[i]&&!g.alt&&g.part<2);if(!g)return
  // It wants dry ground under all of it, and nobody rides through a queue.
  const spot=[...places.slice(i),...places.slice(0,i)].flatMap(([s,z])=>[15.2,17.4,20].map(x=>[s,z,x] as const)).find(([s,z,x])=>[-4,0,4].every(a=>[-3,0,3].every(b=>{const [X,V]=at(g,s*(x+b),z+a);return dry(r,X,V,.8)&&lane.every(p=>hypot(p[0]-X,p[1]-V)>6.5)})));if(!spot)return
  const [s,z,x]=spot,[X,V]=at(g,s*x,z),[ax,av]=at(g,0,z*.55),turn=Math.atan2(ax-X,-(av-V)),cs=cos(turn),sn=sin(turn),own=new Kit(),all=new Kit(),solid=solidOf(all);own.far=low;real.length=0;const who=build(own,low,q)
  // The ground is never level: what stands on it follows, what hangs keeps its height.
  const world=(a:number,b:number)=>[X+a*cs+b*sn,-V-a*sn+b*cs] as const,base=r.height(X,V),Y=(a:number,b:number)=>{const [u,w]=world(a,b);return r.height(u,-w)}
  for(let i=0;i<own.p.length;i+=3){const [a,y,b]=[own.p[i],own.p[i+1],own.p[i+2]],[u,w]=world(a,b),foot=max(0,1-max(0,y)/1.4);all.p.push(u,base+y+(foot>0?(Y(a,b)-base)*foot:0),w);solid.push(a,y,b);all.n.push(own.n[i]*cs+own.n[i+2]*sn,own.n[i+1],-own.n[i]*sn+own.n[i+2]*cs)}for(const v of own.m)all.m.push(v);for(const v of own.c)all.c.push(v)
  for(const [name,a,y,b,spin,size] of real){const [u,w]=world(a,b);placeProp(root,name,u,y>0?base:Y(a,b),w,turn+spin,{up:y,size})}
  const geo=withSolid(all),o=new T.Mesh(geo,crafted(.35));o.name='Stall '+g.num;o.castShadow=o.receiveShadow=true;geo.computeBoundingSphere();o.userData.far=low?150:260;root.add(o)
  who.slice(0,low?3:9).forEach(([a,b,t],i)=>{const [u,w]=world(a,b),yaw=turn+PI+t;roster.push({x:u,y:r.height(u,-w),z:w,yaw,size:.95+.08*q(),phase:q()*6.28,shade:1,stand:true,who:cast.country[(g.num*3+i*5)%12],dyed:true})})
  for(const [a,b,h] of i?[[-4.6,.9,4.6]]:[[4.9,1.3,5.3],[-5.4,.2,4.7]]){const [u,w]=world(a,b);flags.push({x:u,y:r.height(u,-w),z:w,h,seed:q()})}
 })
 if(flags.length)fly(root,c.land!,flags,low)
}
const at=(g:Gate,x:number,z:number)=>[g.p[0]+x*g.d[1]-z*g.d[0],g.p[1]-x*g.d[0]-z*g.d[1]] as const

// —— The flag on a bent pole ——
// The pole is a whip of ash: straight to two thirds, then it leans over under the pull of the cloth. All of them
// stand with the wind, as flags do.
type Flag={x:number,y:number,z:number,h:number,seed:number}
const whip=(v:number,h:number):[number,number]=>{const b=max(0,(v-.50)/.50);return [.20*h*b**2.1,h*(v-.105*b**2.6)]}
function fly(root:T.Object3D,land:string,all:readonly Flag[],low:boolean){
 const p:number[]=[],uv:number[]=[],own:number[]=[],idx:number[]=[],pole=new Kit(),n=low?5:12,m=low?12:36,a=Math.atan2(-breath.value.y,breath.value.x)
 for(const f of all){const turn=a+(f.seed-.5)*.35,cs=cos(turn),sn=sin(turn),put=(x:number,y:number):P=>[f.x+x*cs,f.y+y,f.z-x*sn]
  limb(pole,[[f.x,f.y-.4,f.z],...Array.from({length:low?7:14},(_,i)=>put(...whip(i/(low?6:13),f.h)))],.034,.012,low?5:8,[.36,.27,.15],.02,L.plain)
  const base=p.length/3;for(let j=0;j<=m;j++){const v=j/m,s=.24+.755*v,[x,y]=whip(s,f.h),w=.92*(f.h/5)*min(1,.70+v*1.1)*(1-ease_(.62,1,v)**1.5*.97);for(let i=0;i<=n;i++){const u=i/n;p.push(...put(x+w*u,y-.10*u*w-(1-v)**4*.30*u));uv.push(u*w,v*f.h*.755);own.push(u,f.seed,cs,sn);if(i<n&&j<m){const k=base+j*(n+1)+i;idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===2?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('own',new T.Float32BufferAttribute(own,4));g.setIndex(idx);g.computeBoundingSphere();g.boundingSphere!.radius+=1
 const [field,sleeve,mark]=dyes[land]??dyes.autumn,v3=(c:C)=>`vec3(${c.map(n=>n.toFixed(4)).join(',')})`
 const wave=`attribute vec4 own;uniform float flutter;varying vec2 m_;varying vec2 across_;${windShader}
  float swell(vec2 m,float u,float t,float g){float a=5.1*t-3.6*m.x-1.05*m.y+own.y*40.,b=9.3*t-7.5*m.x+1.9*m.y+own.y*71.;return g*u*(.15*sin(a)+.055*sin(b))+.030*u*sin(m.y*2.6+own.y*9.+1.3*sin(t*.7))+.05*u*(1.-g)*sin(m.x*7.+m.y*.6);}
`
 const bend=(shade:boolean)=>(s:{vertexShader:string,uniforms:Record<string,T.IUniform>})=>{s.uniforms.flutter=flutter;s.uniforms.breath=breath;s.vertexShader=wave+s.vertexShader.replace('#include <beginnormal_vertex>',shade?'#include <beginnormal_vertex>':`float g_=clamp(.25+gustAt(position.xz,flutter)*1.3,0.,1.2),z0_=swell(uv,own.x,flutter,g_);vec3 out_=vec3(own.w,0.,own.z),al_=vec3(own.z,0.,-own.w);
    float dx_=(swell(uv+vec2(.03,0.),own.x+.04,flutter,g_)-z0_)/.03,dy_=(swell(uv+vec2(0.,.03),own.x,flutter,g_)-z0_)/.03;vec3 objectNormal=normalize(out_-al_*dx_-vec3(0.,1.,0.)*dy_);`).replace('#include <begin_vertex>',`m_=uv;across_=vec2(own.x,own.y);${!shade?'':'float g_=clamp(.25+gustAt(position.xz,flutter)*1.3,0.,1.2),z0_=swell(uv,own.x,flutter,g_);vec3 out_=vec3(own.w,0.,own.z);'}vec3 transformed=position+out_*z0_;`)}
 const sheet=typeof document==='undefined'?undefined:new T.CanvasTexture(print(256));if(sheet)sheet.anisotropy=low?1:8
 const lit=new T.MeshStandardMaterial({name:'Stall flags',side:T.DoubleSide,roughness:.84});lit.onBeforeCompile=s=>{bend(false)(s);s.uniforms.print_={value:sheet};s.fragmentShader='uniform sampler2D print_;varying vec2 m_;varying vec2 across_;\n'+s.fragmentShader.replace('#include <map_fragment>',`{
   // A sleeve sewn round the pole, the field, the mark of the show, a hem along the free edge.
   vec3 col=mix(${v3(field)},${v3(sleeve)},1.-smoothstep(.085,.092,m_.x));float low_=smoothstep(.42,.435,m_.y);col=mix(${v3(sleeve)},col,low_);vec2 h=vec2((gl_FrontFacing?1.:-1.)*(m_.x-.50),m_.y-2.05)/.62;if(max(abs(h.x),abs(h.y))<.5)col=mix(col,${v3(mark)},texture2D(print_,vec2(h.x+.5,.5+h.y)).r*.92);
   col*=1.-.25*smoothstep(.975,.98,across_.x);col*=.94+.08*sin(m_.y*31.)*sin(m_.x*17.);diffuseColor.rgb=col;}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   {float back=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(.86))*directionalLights[0].color*RECIPROCAL_PI*back*.42;}
   #endif`)};lit.customProgramCacheKey=()=>'stall flags '+land
 const cloth=new T.Mesh(g,lit),shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});shade.onBeforeCompile=bend(true);shade.customProgramCacheKey=()=>'stall flags shade';cloth.customDepthMaterial=shade;cloth.name='Stall flags';cloth.castShadow=!low;cloth.receiveShadow=true;cloth.userData.far=low?170:300;root.add(cloth)
 const G=withSolid(pole),P_=new T.Mesh(G,crafted(.35));P_.name='Stall flag poles';P_.castShadow=!low;G.computeBoundingSphere();P_.userData.far=low?170:300;root.add(P_)
}
const ease_=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export const kinds=own
export type {Course}
