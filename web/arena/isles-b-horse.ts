// A horse of a roundabout, carved from lime wood and painted eleven times: about 1.4 m from chest to tail.
// Three ways to gallop, so that no two that stand together were cut from one pattern.
import {arc,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {loft} from './gate-things'
import {dice,steps} from './isles-b-ground'
const {PI,sin,cos,hypot}=Math
type Knot=[number,number,number,number,number]
export type Mount={coat:number,mane:number,cloth:number,trim:number,neck:number,tuck:number,legs:0|1|2,spots?:number,plume?:number}
// Knees and hocks of the three gaits: [x, y] from shoulder and hip down to the pastern.
const fore:P2[][]=[[[.40,-.20],[.58,-.24],[.655,-.28],[.62,-.43],[.55,-.54]],[[.44,-.17],[.63,-.15],[.72,-.17],[.85,-.29],[.92,-.39]],[[.36,-.24],[.47,-.40],[.52,-.46],[.40,-.56],[.29,-.58]]]
const hind:P2[][]=[[[-.36,-.20],[-.50,-.36],[-.60,-.42],[-.69,-.61],[-.64,-.75]],[[-.27,-.24],[-.38,-.42],[-.48,-.47],[-.44,-.68],[-.36,-.79]],[[-.42,-.18],[-.60,-.27],[-.71,-.29],[-.88,-.42],[-.96,-.53]]]
const gait=[[0,1,0,2],[1,2,2,0],[0,2,1,0]] as const
export function mount(k:Craft,o:Mount,seed:number){
 const low=k.low,body=painted(o.coat,{rough:.30,wear:.75}),mane=painted(o.mane,{rough:.35,wear:.55}),strap=painted(o.trim,{rough:.3,wear:.6}),cloth=painted(o.cloth,{rough:.35,wear:.7}),gold=M('brass',0xb18a3e,{rough:.42,metal:.85,wear:.9}),hoof=painted(0x2b231d,{rough:.35,wear:.6}),black=M('glaze',0x120d0a,{rough:.12,wear:0})
 const L=(m:Mat,a:Knot[],n:number,s=2)=>loft(k,m,a,low?5:n,low?1:s)
 L(body,[[-.56,.02,0,.04,.06],[-.52,.03,0,.15,.17],[-.36,.04,0,.205,.215],[-.12,-.02,0,.182,.198],[.12,-.03,0,.188,.215],[.32,.02,0,.180,.235],[.46,.08,0,.115,.175],[.50,.09,0,.04,.06]],14)
 // Neck and head: high and tucked, or thrown up against the bit.
 const up=o.neck,px=.60-.16*(up-.6),py=.34+.58*up,q=-1.12+o.tuck,at=(d:number,side=0):P2=>[px+d*cos(q)-side*sin(q),py+d*sin(q)+side*cos(q)]
 L(body,[[.27,.08,0,.14,.23],[.41,.30,0,.108,.185],[(.41+px)/2+.06,(.30+py)/2+.02,0,.086,.150],[px-.03,py-.05,0,.076,.112],[px-.02,py+.02,0,.03,.05]],14)
 const h=(d:number,z:number,y:number,s=0):Knot=>{const p=at(d,s);return [p[0],p[1],0,z,y]};L(body,[h(-.07,.03,.04),h(-.03,.070,.085),h(.08,.082,.112,-.01),h(.19,.070,.092,-.005),h(.31,.050,.062),h(.40,.053,.058,-.004),h(.445,.044,.046,-.006),h(.465,.018,.02,-.008)],12)
 for(const e of [-1,1]){const a=at(-.045,.075),b=at(-.13,.13),c=at(-.20,.135);L(body,[[a[0],a[1],e*.045,.022,.028],[b[0],b[1],e*.055,.022,.030],[c[0],c[1],e*.050,.004,.005]],7);if(low)continue;const i=at(.085,.034),n=at(.425,.018),j=at(.445,-.035);k.ball(black,i[0],i[1],e*.075,[.021,.021,.012],9);k.ball(body,i[0]-.004,i[1]+.021,e*.072,[.028,.010,.015],7);k.ball(M('glaze',0x3a1614),n[0],n[1],e*.045,[.014,.016,.010],7);k.ball(M('glaze',0x7a2c28,{wear:.4}),j[0],j[1],e*.030,[.020,.010,.016],6)}
 for(const [i,z] of [[0,.12],[1,-.12],[2,.135],[3,-.135]] as const){
  const p=(i<2?fore:hind)[gait[o.legs][i]],s=i<2?[.31,-.04,.085,.15]:[-.36,.0,.115,.19],w=i<2?[[.062,.088],[.043,.054],[.044,.046],[.029,.031],[.034,.037]]:[[.083,.122],[.049,.066],[.049,.056],[.031,.034],[.035,.038]],a:Knot[]=[[s[0],s[1],z*.82,s[2],s[3]],...p.map(([x,y],j)=>[x,y,z,w[j][0],w[j][1]] as Knot)];L(body,a,8)
  const e=p[4],f=p[3],l=hypot(e[0]-f[0],e[1]-f[1]),dx=(e[0]-f[0])/l,dy=(e[1]-f[1])/l;k.rod(hoof,[e[0],e[1],z],[e[0]+dx*.085,e[1]+dy*.085,z],.038,.056,low?5:11);if(!low)k.rod(gold,[e[0]-dx*.03,e[1]-dy*.03,z],[e[0]-dx*.008,e[1]-dy*.008,z],.044,.044,10)
 }
 // Mane in carved locks that all blow one way, and a tail of real length.
 const n=low?4:9,side=seed%2?1:-1;for(let i=0;i<n;i++){const t=i/(n-1),x=px-.05-(px-.24)*t,y=py+.08-(py-.22)*t**.9,r=.75+.5*dice(i,seed),s=low?1.6:1;L(mane,[[x+.02,y,0,.022*s,.040*s],[x-.055*r,y+.012,side*.052,.026*s,.050*s],[x-.13*r,y-.075-.03*t,side*.100,.021*s,.040*s],[x-.21*r,y-.105-.06*r*t,side*.088,.006,.010]],6)}
 {const a=at(-.05,.09),b=at(.06,.13),c=at(.14,.11);L(mane,[[a[0],a[1],0,.022,.026],[b[0],b[1],side*.012,.026,.028],[c[0],c[1],side*.03,.006,.008]],7)}
 const T=.62+.25*dice(seed,3);for(const [i,z] of (low?[0]:[0,.05,-.045,.015]).entries()){const w=1-.12*i,v=T*(1-.16*i);L(mane,[[-.52,.12,z*.3,.030,.036],[-.63,.15-.02*i,z,.044*w,.054*w],[-.74,.02,z*1.5,.050*w,.060*w],[-.78,.02-.45*v,z*1.7,.042*w,.050*w],[-.86,.02-.80*v,z*1.4,.020,.026],[-.93,.02-.98*v,z*1.2,.004,.005]],8)}
 // Saddle, cloth with a gilt hem, girth, and a breast strap with roses. The gilt has gone where knees rub it.
 const over=(m:Mat,a:number,b:number,r:number,g:number,t:number)=>k.skin(m,low?6:14,low?1:3,(u,v)=>{const x=a+(b-a)*v,w=(u-.5)*2*g;return [x,-.015+(.208+r)*cos(w),(.190+r)*sin(w)]},{t});over(cloth,-.27,.17,.010,1.72,.010);if(!low)for(const x of [-.27,.17])k.in(x,-.015,0,()=>k.bar(gold,arc(0,0,.200,.220,PI/2-1.72,PI/2+1.72,16),0,.014,.016),{ry:PI/2});over(strap,-.21,.12,.024,1.12,.012)
 L(strap,[[-.23,.285,0,.10,.055],[-.17,.245,0,.112,.036],[-.05,.212,0,.100,.030],[.06,.235,0,.088,.034],[.115,.285,0,.045,.042]],11);if(low)return
 k.in(-.02,-.015,0,()=>k.bar(strap,arc(0,0,.196,.216,0,2*PI,20).slice(0,-1),0,.045,.014,true),{ry:PI/2});for(let i=0;i<9;i++){const a=-.9+1.8*i/8,x=.40+.075*cos(a*1.1),z=.205*sin(a);k.ball(i%4===2?painted(0xe8d9b8,{wear:.5}):i%2?strap:painted(o.spots??0xb23a42,{wear:.4}),x,.06-.05*cos(a*2),z,[.030,.034,.024],7);if(i){const b=-.9+1.8*(i-1)/8;k.rod(strap,[.40+.070*cos(b*1.1),.06-.05*cos(b*2),.198*sin(b)],[.40+.070*cos(a*1.1),.06-.05*cos(a*2),.198*sin(a)],.012,.012,5)}}
 for(const [d,r] of [[.31,.062],[-.0,.098]] as const){const p=at(d,-.004);k.in(p[0],p[1],0,()=>k.bar(strap,arc(0,0,r,r*1.14,0,2*PI,16).slice(0,-1).map(([a,b])=>[a*.78,b] as P2),0,.020,.012,true),{ry:PI/2,rz:0,rx:-(q+PI/2)*1})}
 for(const e of [-1,1]){const a=at(.31,.02),b=at(.02,.055),c=at(.33,-.03);k.rod(strap,[a[0],a[1],e*.060],[b[0],b[1],e*.082],.008,.008,5);k.ball(gold,b[0],b[1],e*.086,.019,8);k.ball(gold,c[0],c[1],e*.062,.015,8);const s:P3[]=steps(0,1,5).map(t=>[c[0]+(.10-c[0])*t,c[1]+(.30-c[1])*t-.07*sin(PI*t),e*(.062+.07*sin(PI*t*.6))]);for(let i=1;i<s.length;i++)k.rod(strap,s[i-1],s[i],.008,.008,5)
  k.bar(gold,arc(-.03,-.27,.045,.058,0,2*PI,12).slice(0,-1),e*.222,.02,.012,true);k.rod(strap,[-.03,-.02,e*.216],[-.03,-.215,e*.226],.010,.010,5)}
 if(o.plume!==undefined){const p=at(-.07,.09);L(painted(o.plume,{wear:.5}),[[p[0],p[1],0,.012,.012],[p[0]-.02,p[1]+.10,0,.034,.030],[p[0]-.09,p[1]+.20,0,.038,.030],[p[0]-.17,p[1]+.20,0,.010,.010]],8)}
}
