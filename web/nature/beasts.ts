// The bear of Montana, the mallard of Kentucky and the water horse of the
// Highlands. The first is cut with a chainsaw and scorched, the second is a
// decoy as they whittle them on the Ohio, only as long as a boat, the third is
// built from what the loch has thrown ashore.
import {Kit,L,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {H,form} from './crafted'
import {round_} from './wings'
import {limb,mix3,tone} from './place-kit'
import {along,clip,ease,fract,lap,loft,stump} from './carvings'

const {sin,cos,PI,max,min,abs,exp,hypot,sqrt}=Math,tau=2*PI
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
type Rows=readonly (readonly [number,number,number,number])[]
// The same body, but through points in space: [x, y, z, radius up, radius across].
const tube=(k:Kit,nu:number,nv:number,rows:readonly (readonly [number,number,number,number,number])[],l:number,t:C|((a:number,v:number,p:P)=>C),push:(a:number,v:number)=>number=()=>0)=>form(k,nu,nv,(u,v)=>{
 const a=u*tau,g=(j:number,w=v)=>along(rows,max(0,min(1,w)),j),x=[g(0,v+.01)-g(0,v-.01),g(1,v+.01)-g(1,v-.01),g(2,v+.01)-g(2,v-.01)],m=hypot(...x)||1,T=x.map(e=>e/m)
 // Across lies level unless the limb stands upright.
 let s=[T[2],0,-T[0]],w=hypot(...s);if(w<.05){s=[0,0,1];w=1}s=s.map(e=>e/w);const n=[T[1]*s[2]-T[2]*s[1],T[2]*s[0]-T[0]*s[2],T[0]*s[1]-T[1]*s[0]],r=max(0,g(3)),q=max(0,g(4)),o=r+q<1e-3?0:push(a,v);return [g(0)+(r+o)*cos(a)*n[0]+(q+o)*sin(a)*s[0],g(1)+(r+o)*cos(a)*n[1]+(q+o)*sin(a)*s[1],g(2)+(r+o)*cos(a)*n[2]+(q+o)*sin(a)*s[2]]},l,typeof t==='function'?(u,v,p)=>t(u*tau,v,p):t)

// —— The bear ——
export const bear=(k:Kit,d:number)=>{
 const coat:C=[.345,.210,.108],pale:C=[.52,.375,.215],burnt:C=[.075,.050,.032],fine=d>0
 // Tufts, as the tip of the saw leaves them: long, uneven, scorched in the cuts and sanded on the ridge.
 const tuft=(x:number,y:number)=>lap(x+.35*noise(x*.9,y*.8),y+.8*noise(x*.6+7,y*.5)),fur=(q:number,c:C=coat)=>q<.16?burnt:tone(c,.55+.72*q)
 const nu=of(d,12,34,58)
 stump(k,d,1.42,.60,[.150,.108,.072],3.4,.5,1.7,7)
 const body:Rows=[[.24,.80,.10,.30],[.25,1.05,.52,.66],[.25,1.55,.80,.86],[.21,2.15,.90,.94],[.15,2.80,.83,.89],[.17,3.35,.80,.90],[.13,3.78,.66,.76],[.02,4.15,.48,.52],[-.10,4.50,.40,.42],[-.16,4.80,.20,.24]]
 loft(k,nu,of(d,12,46,92),body,H.wood,(a,v)=>{const s=abs(a>PI?a-tau:a),q=tuft(a/.27,(1-v)*13);return fur(q,mix3(coat,pale,.62*exp(-((s/.62)**2))*exp(-(((v-.48)/.26)**2))+.55*exp(-(((v-.80)/.035)**2+((s-.35)/.45)**2))))},(a,v)=>fine?.085*tuft(a/.27,(1-v)*13)-.03:0)
 for(const e of [-1,1]){
  const leg:Rows=[[.12,.62,.30,.30],[.17,1.0,.36,.33],[.22,1.5,.50,.42],[.24,2.0,.46,.36],[.25,2.35,.20,.16]];loft(k,of(d,8,22,38),of(d,4,14,28),leg,H.wood,(a,v)=>fur(tuft(a/.4+e,(1-v)*5)),(a,v)=>fine?.06*tuft(a/.4+e,(1-v)*5)-.02:0,e*.50)
  loft(k,of(d,8,18,30),of(d,4,10,18),[[.40,.78,0,0],[.25,.80,.18,.26],[-.10,.80,.21,.31],[-.45,.76,.17,.31],[-.62,.72,0,0]],H.wood,(a,v)=>tone(coat,.7+.4*sin(v*9+a)),()=>0,e*.50);if(fine)for(let i=-2;i<3;i++)limb(k,[[-.48,.80,e*.50+i*.115],[-.68,.76,e*.50+i*.125],[-.80,.63,e*.50+i*.130]],.050,.012,of(d,3,5,8),[.050,.042,.034],.03,H.horn)
  // The near paw is still in the stroke, the far one hangs.
  const arm=(e>0?[[.10,3.72,.62,.10,.10],[-.10,3.62,.78,.36,.33],[-.50,3.26,1.00,.31,.28],[-.98,3.05,1.02,.26,.23],[-1.40,3.18,.84,.25,.24],[-1.70,3.36,.70,.24,.27],[-1.88,3.42,.64,0,0]]:[[.12,3.72,-.62,.10,.10],[-.02,3.58,-.80,.36,.33],[-.20,3.10,-1.02,.32,.28],[-.52,2.66,-1.04,.26,.23],[-.92,2.44,-.92,.24,.24],[-1.18,2.34,-.84,.22,.27],[-1.34,2.28,-.80,0,0]]) as [number,number,number,number,number][]
  tube(k,of(d,8,22,36),of(d,6,26,50),arm,H.wood,(a,v)=>fur(tuft(a/.45+e,v*7)),(a,v)=>fine?.055*tuft(a/.45+e,v*7)-.015:0);const h=arm[5];if(fine)for(let i=-2;i<3;i++)limb(k,[[h[0]-.06,h[1]+.05,h[2]+i*.095],[h[0]-.24,h[1]+.09,h[2]+i*.110],[h[0]-.36,h[1]+.02,h[2]+i*.116],[h[0]-.41,h[1]-.10,h[2]+i*.118]],.066,.012,of(d,3,5,8),[.050,.042,.034],.03,H.horn)
  // Ears, a deep small eye under the brow.
  form(k,of(d,6,12,20),of(d,3,6,10),(u,v)=>{const a=u*tau,r=.155*cos(v*PI/2)**.7;return [-.18+r*.55*cos(a)+.05*v,5.02+.24*v,e*(.335+.05*v)-r*sin(a)]},H.wood,(u,v)=>cos(u*tau)<-.45&&v<.75?burnt:tone(coat,.9+.4*v))
  round_(k,-.735,4.865,e*.200,.050,.050,.040,H.glass,[.008,.006,.005],of(d,5,9,14),of(d,4,6,9));if(fine)limb(k,[[-.80,4.90,e*.13],[-.72,4.955,e*.215],[-.58,4.92,e*.30]],.040,.026,of(d,3,5,8),tone(coat,.72),.05,H.wood)}
 // One head from the nape to the nose: a high brow, the step down to the muzzle, a jaw that is open.
 const face=(a:number,v:number)=>{const q=tuft(a/.42,v*8),m=ease(.50,.80,v+.05*q);return mix3(fur(q),tone(pale,.62+.30*noise(a*4,v*30)),m)}
 loft(k,of(d,12,30,48),of(d,8,28,56),[[.30,4.66,0,0],[.14,4.74,.32,.34],[-.14,4.82,.41,.43],[-.42,4.82,.385,.405],[-.68,4.75,.29,.32],[-.88,4.685,.215,.235],[-1.12,4.665,.180,.195],[-1.34,4.665,.155,.170],[-1.47,4.67,0,0]],H.wood,face,(a,v)=>fine&&v<.60?.05*tuft(a/.42,v*8)-.02:0)
 loft(k,of(d,8,18,28),of(d,4,10,18),[[-.45,4.50,0,0],[-.62,4.40,.12,.22],[-.90,4.29,.085,.165],[-1.14,4.25,.060,.120],[-1.24,4.27,0,0]],H.wood,tone(pale,.80));round_(k,-1.455,4.735,0,.085,.075,.110,H.horn,[.030,.024,.022],of(d,6,12,18),of(d,4,8,10));if(fine)for(const e of [-1,1]){for(const [x,y,h] of [[-1.24,4.52,-.13],[-1.10,4.31,.11]] as const)limb(k,[[x,y,e*.095],[x-.01,y+h*.6,e*.095],[x-.03,y+h,e*.085]],.026,.006,of(d,3,4,7),[.50,.44,.32],.02,H.horn)}
 // The trout lies across the jaws and still fights. Cut from the pale wood below the bark.
 const fish:[number,number,number,number,number][]=[[-1.03,4.02,-1.00,0,0],[-1.05,4.10,-.94,.085,.045],[-1.08,4.24,-.70,.165,.090],[-1.10,4.40,-.34,.215,.115],[-1.10,4.44,.05,.205,.110],[-1.08,4.36,.42,.150,.080],[-1.04,4.19,.72,.075,.042],[-1.02,4.08,.86,.055,.022],[-1.02,4.04,.90,0,0]];tube(k,of(d,8,20,32),of(d,8,26,52),fish,H.wood,(a,v)=>{const q=lap(a/.36,v*22),up=cos(a);return tone(up>.35?[.30,.27,.20]:[.56,.47,.33],(.72+.38*q)*(up>.0&&noise(a*5+3,v*34)>.66?.45:1))},(a,v)=>fine&&v>.2&&v<.85?.012*lap(a/.36,v*22):0)
 if(fine){for(const s of [-1,1])k.tri([-1.02,4.08,.84],[-1.00+s*.02,4.08+s*.24,1.16],[-1.02,4.02,1.06],H.wood,[.42,.35,.24]);k.tri([-1.10,4.62,-.10],[-1.10,4.60,.22],[-1.10,4.80,.18],H.wood,[.36,.30,.21]);round_(k,-1.135,4.20,-.86,.024,.024,.024,H.glass,[.01,.01,.01],8,6);round_(k,-.985,4.20,-.86,.024,.024,.024,H.glass,[.01,.01,.01],8,6)}
}

// —— The mallard and her young ——
// A wing of a bird that rests: S the shoulder, E the tip, f the side, w how wide. Small feathers above, long ones below.
const wing=(k:Kit,d:number,S:P,E:P,w:number,f:number,out:number,l:number,c:(x:number,v:number)=>C)=>{const dx=E[0]-S[0],dy=E[1]-S[1],m=hypot(dx,dy),q=(x:number,v:number)=>v<.44?lap(x*2.2,v*10):1-fract((x+1)*2.4+v*.8);form(k,of(d,5,18,32),of(d,5,24,48),(u,v)=>{const a=u*tau,x=cos(a),o=max(0,sin(a)),W=w*sin(PI*min(1,.12+v*.90)**.85)**.72,r=d&&o>.2?.050*q(x,v)-.02:0;return [S[0]+dx*v+dy/m*W*x,S[1]+dy*v-dx/m*W*x,S[2]+(E[2]-S[2])*v+f*(out*sin(PI*min(1,.14+v*.84))**.7*(.25+o)+r)]},l,(u,v)=>{const x=cos(u*tau);return tone(c(x,v),.60+.62*q(x,v))})}
export type Feather={head:C,ring:C,breast:C,flank:C,back:C,rump:C,bill:C}
export const duck=(k:Kit,d:number,e:number,y:number,o:Feather,child=false)=>{
 const from=k.p.length,nu=of(d,12,38,68),nv=of(d,14,54,110)
 const rows:Rows=child?[[1.42,1.10,0,0],[1.22,1.02,.24,.30],[.80,.86,.52,.62],[.15,.80,.72,.80],[-.45,.92,.72,.76],[-.82,1.28,.52,.56],[-.98,1.70,.43,.45],[-1.05,2.06,.49,.50],[-1.10,2.36,.47,.48],[-1.13,2.58,.37,.38],[-1.14,2.71,.20,.21],[-1.14,2.745,0,0]]
  :[[2.12,1.42,0,0],[1.96,1.30,.10,.20],[1.58,1.06,.32,.44],[1.0,.86,.58,.74],[.25,.78,.76,.90],[-.48,.88,.76,.84],[-.93,1.24,.56,.60],[-1.09,1.70,.36,.38],[-1.13,2.08,.285,.300],[-1.21,2.40,.325,.325],[-1.40,2.65,.355,.345],[-1.64,2.665,.255,.275],[-1.80,2.61,0,0]]
 // Where the colours meet, one runs into the other in the points of the feathers.
 const colour=(a:number,v:number):C=>{const s=abs(a>PI?a-tau:a),q=lap(a/.24,v*24),w=v+.014*q,g=.70+.42*q;if(child)return tone(w>.60&&s>2.2?o.back:s>2.1&&w>.12?o.back:o.head,.80+.28*q)
  if(w>.635)return tone(o.head,g*(.72+.5*max(0,sin(a*1.5+v*14))));if(w>.605)return tone(o.ring,.8+.25*q);if(w>.415+.03*cos(a))return tone(s>2.3?mix3(o.breast,o.back,.5):o.breast,g);if(w<.19)return s<1.2&&w<.13?tone(o.ring,.8*g):tone(o.rump,g)
  // Fine wavy lines across the flanks, as the drake wears them.
  return s>2.05?tone(o.back,g):tone(o.flank,(.84+.18*q)*(1-.24*(sin(v*330+3*sin(a*9))>.35&&d>1?1:0)))}
 loft(k,nu,nv,rows,H.paint,colour,(a,v)=>d?(child?.020:.034)*lap(a/.24,v*24)*ease(1,.90,v)*(v>.60?.4:1):0)
 // The bill: broad and flat, a hollow behind the nail, the line where it opens.
 const B=child?[-1.52,2.26,.62]:[-1.66,2.56,1];loft(k,of(d,8,22,34),of(d,5,16,30),[[B[0]+.10*B[2],B[1]+.03,.15*B[2],.17*B[2]],[B[0]-.12*B[2],B[1]-.01*B[2],.150*B[2],.175*B[2]],[B[0]-.40*B[2],B[1]-.13*B[2],.100*B[2],.185*B[2]],[B[0]-.68*B[2],B[1]-.20*B[2],.070*B[2],.200*B[2]],[B[0]-.86*B[2],B[1]-.215*B[2],.045*B[2],.150*B[2]],[B[0]-.93*B[2],B[1]-.22*B[2],0,0]],H.paint,(a,v)=>{const s=abs(a>PI?a-tau:a);return abs(s-1.42)<.09?tone(o.bill,.30):v>.90&&s>2.5?[.05,.045,.035]:tone(o.bill,.82+.25*noise(v*12,a*2))},(a)=>{const s=abs(a>PI?a-tau:a);return d?-.022*B[2]*exp(-(((s-1.42)/.08)**2)):0})
 for(const f of [-1,1]){const E:P=child?[-1.40,2.40,f*.345]:[-1.53,2.755,f*.292];round_(k,E[0],E[1],E[2],child?.058:.052,child?.062:.056,.034,H.glass,[.010,.008,.006],of(d,6,10,16),of(d,4,7,10));if(d&&!child)round_(k,-2.02,2.50,f*.125,.055,.022,.018,H.paint,[.05,.04,.02],8,5)
  if(child)wing(k,min(1,d),[.02,1.18,f*.66],[.78,1.06,f*.56],.20,f,.12,H.paint,()=>o.back)
  else{wing(k,d,[-.34,1.22,f*.70],[1.66,1.32,f*.24],.37,f,.20,H.paint,(x,v)=>x>-.75&&x<.20&&v>.46&&v<.68?v<.485||v>.655?o.ring:[.024,.045,.125]:x>.2?mix3(o.back,o.flank,.35):o.back)}}
 if(!child&&d)for(const f of [-.06,.06])limb(k,Array.from({length:9},(_,i)=>{const a=-.9+i*.50,r=.20-.009*i;return [1.72+r*cos(a),1.56+r*sin(a),f] as P}),.070,.020,of(d,4,6,10),o.rump,.05,H.paint)
 for(let i=from;i<k.p.length;i++)k.p[i]=k.p[i]*e+(i%3===1?y:0)
}

// —— The water horse ——
// Neck and head of a horse that comes up out of the loch, laid of driftwood over a dark core: every stick runs the
// way a muscle does. e: size, more sticks near the lens.
export const kelpie=(k:Kit,d:number,e:number,q:()=>number,part=1)=>{
 const from=k.p.length,core:C=[.045,.038,.030],drift:readonly C[]=[[.40,.355,.29],[.33,.285,.225],[.46,.42,.355],[.27,.215,.155],[.36,.33,.29]]
 const neck:Rows=[[1.72,-1.3,1.05,.62],[1.34,.05,1.00,.58],[.90,1.20,.84,.46],[.52,2.25,.63,.345],[.27,3.10,.47,.275],[.10,3.72,.37,.225],[-.02,4.02,.20,.15]]
 const head:Rows=[[.16,4.10,0,0],[.02,4.05,.27,.21],[-.26,3.86,.47,.275],[-.55,3.60,.455,.265],[-.88,3.30,.335,.215],[-1.22,2.98,.250,.175],[-1.50,2.72,.235,.180],[-1.68,2.55,.185,.150],[-1.79,2.45,0,0]]
 const back:Rows=[[2.2,-1.3,.5,.4],[2.75,-.35,.62,.58],[3.60,.10,.72,.72],[4.60,.22,.80,.78],[5.35,-.35,.70,.66],[5.60,-1.3,.4,.4]]
 const on=(rows:Rows,a:number,v:number,out:number):P=>{const x=along(rows,v,0),y=along(rows,v,1),h=max(0,along(rows,v,2)),w=max(0,along(rows,v,3)),dx=along(rows,min(1,v+.01),0)-along(rows,max(0,v-.01),0),dy=along(rows,min(1,v+.01),1)-along(rows,max(0,v-.01),1),m=hypot(dx,dy)||1;return [x-dy/m*(h+out)*cos(a),y+dx/m*(h+out)*cos(a),(w+out)*sin(a)]}
 const lay=(rows:Rows,n_:number,r:number,long:number,seen:(a:number,v:number)=>boolean=()=>true,l0=0,l1=1)=>{const n=k.far?Math.ceil(n_*.42):n_;if(k.far)r*=1.5;for(let i=0;i<n;i++){
  // Spread evenly round and along, then a little out of order, or it would look like a barrel.
  const a0=(i*.61803%1)*tau+.3*(q()-.5),v0=l0+(l1-l0)*((i+.5*q())/n),L_=long*(.55+.9*q()),v1=min(l1,v0+L_),turn=(q()-.5)*.55,m=of(d,3,4,6),w=r*(.55+.95*q()*q()),lift=.02+.075*q()
  if(!seen(a0,v0))continue;const p=Array.from({length:m},(_,j)=>{const u=j/(m-1);return on(rows,a0+turn*u+.10*sin(u*5+i),v0+(v1-v0)*u,lift+.06*sin(u*PI)*(q()-.2)+(j===m-1&&q()<.3?.10*q():0))});limb(k,p,w,w*(.35+.4*q()),of(d,3,5,8),tone(drift[i%5],.70+.55*q()),.26,H.wood,true)}}
 const S=(rows:Rows,nu:number,nv:number)=>loft(k,nu,nv,rows,H.wood,(a,v)=>tone(core,.7+.6*noise(a*3,v*9)),(a,v)=>-.02+.03*noise(a*4,v*12));S(neck,of(d,10,18,24),of(d,6,14,20));S(head,of(d,10,18,24),of(d,8,16,24))
 lay(neck,of(d,36,96,170),.095,.30);lay(neck,of(d,10,44,90),.050,.16);lay(head,of(d,16,60,104),.055,.34,(a,v)=>!(abs(abs(a>PI?a-tau:a)-2.05)<.5&&v>.30&&v<.44));lay(head,of(d,0,26,60),.030,.18,(a,v)=>!(abs(abs(a>PI?a-tau:a)-2.05)<.5&&v>.30&&v<.44))
 if(part){S(back,of(d,10,16,22),of(d,6,12,18));lay(back,of(d,26,70,120),.090,.34)}
 for(const f of [-1,1]){
  // The eye: a wet black stone in the hollow of a bough, a root for the brow. The nostril is a knot hole.
  const E=on(head,f*2.02,.365,.0);round_(k,E[0],E[1],E[2]*.98,.080,.075,.050,H.glass,[.010,.010,.012],of(d,6,12,18),of(d,4,8,11));limb(k,[[E[0]+.17,E[1]+.02,E[2]+f*.015],[E[0]+.06,E[1]+.125,E[2]+f*.055],[E[0]-.10,E[1]+.085,E[2]+f*.045],[E[0]-.24,E[1]-.05,E[2]+f*.01]],.050,.022,of(d,4,6,9),drift[2],.2,H.wood);limb(k,[[E[0]+.13,E[1]-.06,E[2]+f*.02],[E[0]+.0,E[1]-.110,E[2]+f*.04],[E[0]-.15,E[1]-.06,E[2]+f*.02]],.032,.018,of(d,3,5,8),drift[0],.2,H.wood)
  const N=on(head,f*2.05,.86,.015);round_(k,N[0],N[1],N[2],.045,.070,.030,L.plain,[.006,.005,.005],of(d,6,10,14),of(d,4,6,8));if(d)limb(k,Array.from({length:7},(_,j)=>{const a=j/6*5.2+.4;return [N[0]+.075*cos(a),N[1]+.100*sin(a),N[2]+f*.020] as P}),.024,.018,of(d,3,5,8),drift[2],.15,H.wood)
  // The ear: two shells of bark, a point that bends inwards.
  form(k,of(d,6,12,20),of(d,4,8,14),(u,v)=>{const a=u*tau,r=.115*sin(PI*min(1,.28+.72*v))**.8*(1-.15*v);return [.00-.10*v+r*.75*cos(a)*(cos(a)<0?.35:1),4.10+.52*v,f*(.135+.10*v-.13*v*v)-r*sin(a)]},H.wood,(u,v)=>tone(cos(u*tau)<-.2?core:drift[1],.8+.4*v))}
 // Jaw line, windpipe: two long roots that everybody who knows horses looks for.
 for(const f of [-1,1])limb(k,[on(head,f*1.05,.24,.03),on(head,f*.70,.34,.05),on(head,f*.75,.50,.04),on(head,f*1.0,.70,.03),on(head,f*1.1,.88,.02)],.070,.035,of(d,4,6,10),drift[0],.2,H.wood)
 // The mane: roots and torn rope that the water has combed back, longer towards the shoulder, wrack hanging in it.
 for(let i=0;i<of(d,10,34,64);i++){const v=.12+.80*(i+q())/of(d,10,34,64),f=q()<.72?1:-1,p=on(neck,PI+f*(.05+.45*q()),v,.03),l=(.45+1.05*q()*q())*(1.2-.5*v),a=(q()-.5)*1.5,g=.6+.8*q();limb(k,[p,[p[0]+.20*l,p[1]+(.14+.10*a)*l,p[2]+f*.06*g],[p[0]+(.46+.12*a)*l,p[1]-(.02-.16*a)*l,p[2]+f*.17*g],[p[0]+(.62+.20*a)*l,p[1]-(.34-.20*a)*l,p[2]+f*.25*g],[p[0]+(.66+.34*a)*l,p[1]-(.80-.24*a)*l,p[2]+f*.27*g]],.030+.035*q()*q(),.008,of(d,3,4,6),q()<.22?[.085,.070,.022]:tone(drift[i%5],.55+.5*q()),.2,H.wood)}
 if(d)limb(k,[[-.02,4.18,.02],[-.32,4.20,.06],[-.62,3.92,.05],[-.80,3.62,.02]],.055,.012,of(d,3,5,8),drift[3],.2,H.wood)
 // Weed at the waterline, thrown over the lowest boughs.
 for(let i=0;i<of(d,0,30,90);i++){const a=q()*tau,p=on(neck,a,.16+.13*q(),.12),l=.3+.5*q();k.tri([p[0]-.03,p[1],p[2]],[p[0]+.03,p[1],p[2]+.02],[p[0]+.1*(q()-.5),p[1]-l,p[2]*1.05],L.plain,tone([.060,.070,.018],.6+.8*q()))}
 for(let i=from;i<k.p.length;i++)k.p[i]*=e
}
