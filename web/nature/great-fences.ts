// One fence of every course is the one people talk about on the way home. It
// has a figure as tall as a house on its left and its small answer on the
// right. Each is built three times: for the last strides, for the run-up, and
// for the eye that finds it from the last bend. x runs outwards from the flag,
// z towards the rider, as in wings.ts; the figure looks at the fence.
import {Kit,L,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {round_,soft,sweep,board,type Site} from './wings'
import {limb,stone,turned,blades,tone,mix3,cask,arched,lime,oak,fresh,grey,iron,ivy} from './place-kit'

const {sin,cos,PI,max,min,abs,floor}=Math,tau=2*PI
export type Great={num:number,name:string,big:(s:Site,d:number)=>void,small:(s:Site,d:number)=>void}
// d: 0 from afar, 1 in the run-up, 2 beside the lens.
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
const ball=(k:Kit,d:number,x:number,y:number,z:number,a:number,b:number,c:number,l:number,t:C)=>round_(k,x,y,z,a,b,c,l,t,of(d,8,14,24),of(d,5,9,15))
// Everything a part has put into the kit since `from`, painted over by a rule: position in, colour out.
const paint=(k:Kit,from:number,f:(x:number,y:number,z:number,c:C)=>C)=>{for(let i=from;i<k.p.length;i+=3){const c=f(k.p[i],k.p[i+1],k.p[i+2],[k.c[i],k.c[i+1],k.c[i+2]]);k.c[i]=c[0];k.c[i+1]=c[1];k.c[i+2]=c[2]}}
// Turned about the upright through x and z, then moved.
const swing=(k:Kit,from:number,a:number,x:number,z:number)=>{const c=cos(a),s=sin(a);for(const v of [k.p,k.n])for(let i=from;i<v.length;i+=3){const X=v[i]-(v===k.p?x:0),Z=v[i+2]-(v===k.p?z:0);v[i]=X*c+Z*s+(v===k.p?x:0);v[i+2]=-X*s+Z*c+(v===k.p?z:0)}}

// —— Burghley: the lion of the bridge ——
// He lies on a pier of the old bridge at the water and looks at whoever jumps in. Three hundred years of rain in his mane.
const lion=(s:Site,d:number)=>{
 const S:C=[.50,.43,.315]
 s.put(3.55,-.4,0,k=>{
  // The pier: courses of ashlar with open joints, a moulded cap, wet and green where it stands in the lake.
  const w=4.9,h=2.1;k.box(0,-.65,0,w+.5,1.9,2.9,L.stucco,tone(S,.72));for(let j=0;j<of(d,1,4,4);j++){const n=of(d,1,4,4),y=.30+(h-.30)*(j+.5)/n;k.box(0,y,0,w,(h-.30)/n-of(d,0,.035,.035),2.4,L.stucco,S,0,.86+.2*noise(j*2.3,1.7));if(d)k.box(0,y,0,w-.09,(h-.30)/n+.01,2.31,L.plain,tone(S,.28))
   if(d>1)for(let i=0;i<4;i++)k.box(-w/2+w*(i+.5+(j%2)*.5)/4.5,y,1.205,.022,(h-.30)/n,.02,L.plain,tone(S,.25))}
  k.box(0,h+.07,0,w+.26,.16,2.64,L.stucco,S,0,1.05);k.box(0,h+.22,0,w+.52,.16,2.90,L.stucco,S,0,1.10);k.box(0,h+.37,0,w-.1,.16,2.2,L.stucco,S)
  const from=k.p.length,y=h+.45,n=of(d,9,18,30),q=of(d,1,3,6)
  sweep(k,[[2.02,y+.62],[1.72,y+.78],[1.05,y+.80],[.25,y+.86],[-.55,y+1.08],[-1.05,y+1.42]],[[.10,.12],[.62,.62],[.64,.56],[.60,.58],[.80,.66],[.60,.50]],n,L.stucco,S,q)
  // Haunch, shoulder, legs laid out before him, every paw with its toes.
  for(const e of [-1,1]){ball(k,d,1.45,y+.62,e*.50,.74,.66,.34,L.stucco,S);ball(k,d,-.62,y+.78,e*.50,.44,.72,.30,L.stucco,S);limb(k,[[1.65,y+.20,e*.62],[1.0,y+.17,e*.76],[.52,y+.17,e*.78]],.20,.17,of(d,5,9,14),S,.04,L.stucco);ball(k,d,.38,y+.17,e*.78,.30,.17,.19,L.stucco,S)
   limb(k,[[-.55,y+.48,e*.46],[-1.0,y+.24,e*.48],[-1.9,y+.19,e*.47]],.25,.18,of(d,6,10,16),S,.04,L.stucco);ball(k,d,-2.05,y+.19,e*.47,.34,.19,.23,L.stucco,S)
   if(d)for(const [x,z] of [[-2.32,.47],[.12,.78]] as const)for(let i=-1;i<2;i++)ball(k,1,x,y+.13,e*z+i*.125,.10,.11,.066,L.stucco,S)}
  // The tail comes round the haunch and ends in a tassel.
  limb(k,[[2.05,y+.55,.0],[2.35,y+.30,.35],[2.15,y+.15,.86],[1.55,y+.12,1.02],[1.0,y+.20,1.06]],.09,.075,of(d,4,7,10),S,.05,L.stucco);ball(k,d,.82,y+.23,1.05,.26,.13,.12,L.stucco,S)
  // The head. He has turned it a little towards the rider.
  const head=k.p.length,X=-1.28,Y=y+2.02;ball(k,d,X,Y,0,.52,.55,.47,L.stucco,S);ball(k,d,X-.42,Y-.16,0,.40,.29,.29,L.stucco,S);ball(k,d,X-.36,Y+.06,0,.36,.17,.15,L.stucco,S);ball(k,d,X-.40,Y-.42,0,.28,.13,.20,L.stucco,S);k.box(X-.79,Y-.03,0,.07,.13,.20,L.plain,tone(S,.36));k.box(X-.58,Y-.32,0,.40,.035,.40,L.plain,tone(S,.18))
  for(const e of [-1,1]){ball(k,d,X-.34,Y+.24,e*.20,.18,.075,.12,L.stucco,S);ball(k,min(d,1),X-.42,Y+.135,e*.215,.07,.055,.06,L.plain,tone(S,.22));ball(k,min(d,1),X-.56,Y-.20,e*.15,.20,.15,.14,L.stucco,S);ball(k,d,X+.06,Y+.52,e*.40,.13,.16,.09,L.stucco,S)}
  // The mane: lock over lock from the brow down to the chest, each with a curl of its own.
  const rows=of(d,3,6,8);for(let j=0;j<rows;j++){const v=j/(rows-1),m=of(d,9,15,21);for(let i=0;i<m;i++){const a=(i+.5*(j%2))/m*tau,r=.50+.36*v,x0=X+.02+.62*v,y0=Y+.03-.42*v,up=cos(a),o=sin(a),l=.40+.32*v+.10*sin(i*2.7+j),p:P=[x0,y0+r*up*1.02,r*o*.92],drop=.22+.30*v,e:P=[x0+l*.72,y0+(r+.10)*up*1.02-drop*l*1.5,(r+.13)*o*.92];limb(k,[p,[(p[0]+e[0])/2-.05,(p[1]+e[1])/2+.10+.05*up,(p[2]+e[2])/2+.05*o],e],of(d,.21,.145,.115),.035,of(d,4,5,6),tone(S,.84+.30*noise(i*1.9,j*2.7)),.10,L.stucco)}}
  swing(k,head,.42,X+.5,0)
  // Rain has washed his back pale and left the hollows dark. Lichen on the shoulders, algae at the water.
  paint(k,from,(x,y_,z,c)=>{const g=.80+.42*noise(x*1.6+3,y_*1.9+z*1.3)*(.75+.5*noise(x*6.1,y_*5.3+z*4)),li=max(0,noise(x*2.3+11,z*2.9+y_)*1.7-1.15);return mix3(tone(c,g),[.46,.40,.17],li*.8)})
  paint(k,0,(_x,y_,_z,c)=>y_<.75?mix3([.045,.055,.030],c,max(0,min(1,(y_-.05)/.70))):c)
  if(d>1)for(let i=0;i<26;i++)blades(k,(s.q()-.5)*4.6,h+.30,1.32,.24,[.12,.16,.05],s.q,4)
 })
 // What is left of the parapet runs back to the bank.
 for(let i=0;i<4;i++)s.put(6.9+i*.95,-.55-.10*i*i,.09*i,k=>{const h=1.45-.22*i;k.box(0,h/2-.7,0,.97,h+1.4,.72,L.rubble,S,0,.92);k.box(0,h+.07,0,1.0,.15,.92,L.stucco,S,0,1.08)})
}
const steps_=(s:Site,d:number)=>{const S:C=[.50,.43,.315];for(let i=0;i<of(d,3,5,5);i++)s.put(1.0+i*.92,-.25,.05*(s.q()-.5),k=>{turned(k,0,0,[[.17,-.7],[.17,.05],[.20,.09],[.10,.16],[.19,.40],[.12,.70],[.10,.80],[.17,.86]],of(d,6,10,16),L.stucco,tone(S,.84+.3*s.q()))});s.put(2.85,-.25,0,k=>{k.box(0,.96,0,4.9,.20,.46,L.stucco,S,0,1.08);k.box(0,-.15,0,4.9,.34,.52,L.stucco,S,0,.9);k.box(2.62,.42,0,.66,1.7,.66,L.stucco,S);ball(k,d,2.62,1.55,0,.30,.30,.30,L.stucco,S)})}

// —— Montana: the bear that fishes ——
// Cut with a chainsaw from one Douglas fir, five metres high, a trout across his jaws.
const fur=(k:Kit,d:number,n:number,at:(u:number,a:number)=>readonly [P,P],long:number,t:C,q:()=>number)=>{if(!d)return;for(let i=0;i<n;i++){const [p,o]=at(q(),q()*tau),w=long*.30,l=long*(.7+.6*q()),sx=-o[2],sz=o[0],m=Math.hypot(sx,sz)||1,A:P=[p[0]-sx/m*w,p[1],p[2]-sz/m*w],B:P=[p[0]+sx/m*w,p[1],p[2]+sz/m*w];k.tri(A,[p[0]+o[0]*long*.30,p[1]-l,p[2]+o[2]*long*.30],B,L.boards,tone(t,.70+.75*q()),[0,.2],[.1,0],[.2,.2])}}
const bear=(s:Site,d:number)=>{
 const B:C=[.225,.130,.068],M:C=[.40,.265,.145],n=of(d,9,16,26),q=of(d,1,3,5)
 s.put(3.0,-.3,.62,k=>{
  // The stump he was cut from, set on stones.
  turned(k,0,0,[[1.95,-1.6],[1.72,-.15],[1.50,.25],[1.46,.62]],n,L.boards,[.13,.095,.065],.3);for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;k.tri([0,.63,0],[1.45*sin(a),.62,1.45*cos(a)],[1.45*sin(b),.62,1.45*cos(b)],L.cut,fresh,[0,0],[sin(a)*1.45,cos(a)*1.45],[sin(b)*1.45,cos(b)*1.45])}
  const f=k.p.length;for(const e of [-1,1]){sweep(k,[[.18,.62],[.16,1.0],[.22,1.7],[.20,2.3]],[[.36,.34],[.36,.33],[.52,.42],[.50,.36]],n,L.boards,B,q,e*.48);ball(k,d,-.22,.78,e*.50,.52,.19,.32,L.boards,B);if(d)for(let i=-2;i<3;i++)k.beam([-.62,.80,e*.50+i*.105],[-.90,.67,e*.50+i*.115],.05,L.plain,[.055,.045,.035])}
  const line:[number,number][]=[[.28,1.55],[.22,2.15],[.16,2.85],[.10,3.50],[-.02,4.05],[-.20,4.45]],size:[number,number][]=[[.55,.62],[.86,.90],[.88,.88],[.78,.84],[.58,.60],[.40,.38]];sweep(k,line,size,n,L.boards,B,q)
  ball(k,d,.42,3.72,0,.56,.55,.60,L.boards,B)
  // Skull, brow, muzzle, ears.
  ball(k,d,-.42,4.72,0,.50,.44,.46,L.boards,B);sweep(k,[[-.52,4.68],[-.86,4.60],[-1.20,4.56],[-1.34,4.55]],[[.32,.32],[.25,.24],[.19,.185],[.06,.09]],n,L.boards,M,q);ball(k,d,-1.33,4.65,0,.10,.085,.12,L.plain,[.018,.015,.013]);k.box(-1.06,4.435,0,.52,.05,.30,L.plain,[.05,.02,.016])
  sweep(k,[[-.60,4.42],[-.92,4.32],[-1.18,4.33]],[[.16,.22],[.10,.16],[.05,.09]],of(d,6,10,14),L.boards,M,q)
  for(const e of [-1,1]){ball(k,d,-.16,5.10,e*.36,.10,.17,.15,L.boards,B);ball(k,min(d,1),-.21,5.09,e*.36,.07,.10,.09,L.boards,M);ball(k,min(d,1),-.80,4.80,e*.215,.05,.055,.045,L.plain,[.010,.008,.007]);ball(k,d,-.68,4.90,e*.22,.20,.08,.12,L.boards,B)
   // One paw is still in the stroke, the other hangs.
   const arm:P[]=e>0?[[-.02,3.72,.72],[-.55,3.20,1.02],[-1.22,3.02,.88],[-1.62,3.22,.66]]:[[.05,3.72,-.74],[-.18,3.02,-1.02],[-.72,2.52,-.98],[-1.10,2.36,-.82]];limb(k,arm,.36,.23,n,B,.06);const h=arm[3];ball(k,d,h[0]-.12,h[1],h[2],.36,.27,.34,L.boards,B);if(d)for(let i=-2;i<3;i++)limb(k,[[h[0]-.38,h[1]+.10,h[2]+i*.125],[h[0]-.62,h[1]+.10,h[2]+i*.14],[h[0]-.84,h[1]-.12,h[2]+i*.15]],.062,.012,of(d,4,5,7),[.34,.29,.20],.02,L.plain);fur(k,d,of(d,0,60,170),(u,a)=>{const g=u*2.6,j=min(2,floor(g)),t=g-j,m=[0,1,2].map(c=>arm[j][c]+(arm[j+1][c]-arm[j][c])*t),r=.35-.12*u;return [[m[0]+r*.4*cos(a),m[1]+r*.6*sin(a),m[2]+r*cos(a)],[.3*cos(a),0,cos(a)]]},.22,B,s.q)}
  // The saw has left the coat in strokes that all run down.
  const ring=(rows:readonly (readonly [number,number,number,number])[])=>(u:number,a:number):readonly [P,P]=>{const g=u*(rows.length-1),i=min(rows.length-2,floor(g)),t=g-i,v=[0,1,2,3].map(j=>rows[i][j]+(rows[i+1][j]-rows[i][j])*t);return [[v[0]+v[2]*.985*cos(a),v[1],v[3]*.985*sin(a)],[cos(a),0,sin(a)]]}
  fur(k,d,of(d,0,300,900),ring(line.map((p,i)=>[p[0],p[1],size[i][0],size[i][1]] as const)),.26,B,s.q);fur(k,d,of(d,0,60,200),(u,a)=>[[.42+.55*cos(a)*sin(.4+2.3*u),3.72+.52*cos(.4+2.3*u),.61*sin(a)*sin(.4+2.3*u)],[cos(a),0,sin(a)]],.24,B,s.q);for(const e of [-1,1])fur(k,d,of(d,0,70,240),(u,a)=>[[.19+.44*cos(a),.95+1.35*u,e*.48+.37*sin(a)],[cos(a),0,sin(a)]],.22,B,s.q)
  paint(k,f,(x,y,z,c)=>{const g=.72+.56*noise(x*2.1+7,y*1.3+z*2.7),belly=max(0,min(1,(-x-.35)*1.8))*max(0,1-abs(y-2.6)/1.3);return mix3(tone(c,g),M,belly*.45)})
  // The trout, still bending.
  const T_:C=[.30,.33,.27],from=k.p.length;sweep(k,[[-1.00,3.25],[-1.02,3.60],[-1.08,4.08],[-1.12,4.62],[-1.05,5.15],[-.92,5.52]],[[.04,.03],[.15,.085],[.235,.13],[.245,.14],[.17,.095],[.03,.03]],of(d,6,12,18),L.shingle,T_,q);board(k,[[-.93,5.44],[-1.24,5.92],[-.88,5.78],[-.52,5.86]],.03,L.boards,T_);for(const v of [k.p,k.n])for(let i=from;i<v.length;i+=3){const o=v===k.p,X=v[i]-(o?-1.05:0),Y=v[i+1]-(o?4.50:0),c=cos(1.36),e=sin(1.36);v[i]=X*c+Y*e+(o?-1.05:0);v[i+1]=-X*e+Y*c+(o?4.50:0)};swing(k,from,1.42,-1.05,0);for(let i=from+1;i<k.p.length;i+=3)k.p[i]-=.02
 })
 s.put(.75,1.3,.3,k=>stone(k,0,-.5,0,.9,.95,.8,[.21,.21,.20],3,0,0,of(d,6,8,12)));s.put(5.35,.6,1.2,k=>stone(k,0,-.6,0,1.7,1.35,1.3,[.23,.225,.21],5.5,0,0,of(d,6,9,14)))
}
const catch_=(s:Site,d:number)=>{s.put(2.1,-.2,.22,k=>{for(const a of [-1,1]){k.beam([a*1.2,-.8,0],[a*1.12,1.75,0],.13,L.boards,grey);k.beam([a*1.2,-.4,.6],[a*1.12,1.5,.02],.10,L.boards,grey)}limb(k,[[-1.5,1.72,0],[0,1.66,0],[1.5,1.73,0]],.07,.055,of(d,5,7,10),fresh);for(let i=0;i<of(d,4,5,6);i++){const x=-.95+i*.40,l=.62+.22*s.q(),t:C=i%2?[.36,.31,.24]:[.27,.30,.25];sweep(k,[[x,1.66-l*1.35],[x,1.66-l*1.1],[x,1.66-l*.6],[x,1.66-l*.2],[x,1.62]],[[.10,.015],[.025,.03],[.085,.055],[.09,.06],[.03,.03]],of(d,6,9,14),L.shingle,t,of(d,1,2,4))}})}

// —— Deodoro: the toucan ——
const toucan=(s:Site,d:number)=>{
 const K:C=[.012,.013,.016],n=of(d,10,18,30),q=of(d,1,3,6)
 s.put(2.95,-.3,.30,k=>{
  // A buttressed stump, moss on the shoulders, orchids where the rain stands.
  turned(k,0,0,[[1.35,-1.5],[1.08,.2],[.86,1.0],[.80,1.66]],n,L.boards,[.12,.09,.06],.3);for(let i=0;i<of(d,4,7,7);i++){const a=i/of(d,4,7,7)*tau;limb(k,[[.55*cos(a),1.25,.55*sin(a)],[1.15*cos(a),.45,1.15*sin(a)],[1.95*cos(a),-.9,1.95*sin(a)]],.20,.26,of(d,5,8,12),[.115,.085,.055],.18)}
  limb(k,[[-1.35,1.62,.05],[0,1.78,0],[1.7,2.05,-.10],[2.5,2.45,-.2]],.30,.14,of(d,6,11,18),[.14,.10,.065],.16,L.boards,true)
  const y=2.1;sweep(k,[[1.15,y+.18],[.85,y+.40],[.38,y+.86],[-.02,y+1.46],[-.26,y+2.02],[-.40,y+2.46]],[[.12,.15],[.44,.46],[.70,.70],[.72,.72],[.50,.52],[.30,.32]],n,L.plain,K,q)
  // The bib and the two bright places under the tail.
  const bib=(x:number,h:number,r:number,c:C,m=1)=>ball(k,d,x,y+h,0,r,r*1.18*m,r*1.04,L.plain,c);bib(-.36,1.86,.50,[.70,.64,.46]);bib(-.43,1.74,.42,[.74,.47,.06],.86);bib(.98,.30,.30,[.62,.62,.58],.8);bib(1.12,.18,.24,[.56,.030,.020],.8)
  ball(k,d,-.38,y+2.36,0,.50,.46,.46,L.plain,K)
  // The tail: seven boards painted black, one laid over the other.
  for(let i=-3;i<4;i++)if(d||i%2===0){const z=i*.105;k.beam([.98,y+.30,z*.7],[2.05+.10*(3-abs(i)),y-1.05-.07*(3-abs(i)),z*1.5],.17,L.boards,tone(K,1.4),.05)}
  // The beak, as long as the bird: a flame from red to yellow, black at the tip.
  const from=k.p.length;sweep(k,[[-.66,y+2.42],[-1.05,y+2.52],[-1.60,y+2.52],[-2.10,y+2.34],[-2.42,y+1.98],[-2.44,y+1.78]],[[.36,.24],[.38,.235],[.33,.20],[.25,.155],[.13,.10],[.02,.02]],n,L.plain,[.80,.30,.02],q+1)
  paint(k,from,(x,h,z,c)=>{const u=(-x-.66)/1.8,v=(h-(y+2.40)+u*u*.45)/.38;if(u>.86+.05*v)return [.012,.011,.012];if(u<.045)return [.014,.012,.012];const f=.88+.26*noise(x*9,h*4);return tone(mix3(v>0?[.80,.42,.035]:[.74,.17,.018],[.70,.075,.016],max(0,min(1,u*1.25-.12+.09*sin(u*22+z)))),f)})
  for(const e of [-1,1]){const x=-.62,h=y+2.46;ball(k,d,x+.05,h,e*.35,.235,.215,.115,L.plain,[.80,.36,.04]);ball(k,d,x+.03,h+.005,e*.415,.145,.135,.075,L.plain,[.035,.22,.50]);ball(k,min(1,d),x+.02,h+.01,e*.468,.085,.082,.04,L.plain,[.008,.008,.010]);ball(k,min(1,d),x-.02,h+.045,e*.503,.022,.022,.012,L.plain,[.80,.80,.78])
   // Feet that hold the branch, and the folded wing.
   ball(k,d,.42,y+.98,e*.60,.64,.52,.17,L.plain,tone(K,1.5));for(let i=0;i<of(d,2,5,7);i++)k.beam([.35+.08*i,y+.95-.10*i,e*(.70-.015*i)],[1.18-.03*i,y+.42-.11*i,e*(.42+.02*i)],.10,L.boards,tone(K,1.2+.4*(i%2)),.04);for(let i=-1;i<2;i++)limb(k,[[.12+i*.13,y+.32,e*.30],[.02+i*.15,y+.10,e*.34],[.0+i*.17,y-.22,e*.33]],.06,.035,5,[.10,.16,.24],.1)}
  if(d)for(let i=0;i<of(d,0,14,40);i++){const a=s.q()*tau,h=.2+1.35*s.q(),r=1.10-.22*h;round_(k,r*cos(a),h,r*sin(a),.10+.16*s.q(),.05+.05*s.q(),.10+.16*s.q(),L.hedge,tone([.065,.13,.022],.7+.7*s.q()),6,4)}
  if(d>1)for(let i=0;i<30;i++){const a=s.q()*tau;blades(k,1.0*cos(a),.9+.7*s.q(),1.0*sin(a),.42,[.06,.16,.03],s.q,5)}
 });s.bed(.55,1.2,.85,0,1.3);s.bed(4.9,.4,1.1,0,1.5)
}
// Fruit it has not eaten yet.
const papayas=(s:Site,d:number)=>{s.put(1.9,-.15,.15,k=>{for(const [x,z,r,a,c] of [[-.72,.1,.42,.3,[.62,.30,.03]],[.18,-.12,.48,-.5,[.42,.34,.045]],[1.02,.22,.38,1.1,[.66,.22,.025]]] as const){const f=k.p.length;ball(k,d,x,r*.86,z,r*1.45,r*.92,r*.92,L.plain,c);swing(k,f,a,x,z)}
 // One is cut open, black seeds in orange flesh.
 const f=k.p.length,n=of(d,10,18,28),q=(r:number,o:number,a:number):P=>[2.25+r*.40*cos(a),.62+r*.62*sin(a),.40+o];for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;for(const [r0,r1,o0,o1,c] of [[1.06,1,0,.05,[.40,.32,.05]],[1,.52,.05,.03,[.76,.25,.03]],[.52,.02,.03,-.10,[.60,.14,.02]]] as const)k.face(q(r1,o1,a),q(r0,o0,a),q(r0,o0,b),q(r1,o1,b),L.plain,c);k.tri(q(1.06,0,a),q(.55,-.36,a),q(1.06,0,b),L.plain,[.42,.33,.05]);k.tri(q(1.06,0,b),q(.55,-.36,a),q(.55,-.36,b),L.plain,[.42,.33,.05])}for(let i=0;i<of(d,0,18,34);i++){const a=i*2.4,r=.42*Math.sqrt(i/34);ball(k,0,...q(r,.0,a),.05,.05,.04,L.plain,[.014,.012,.012])}swing(k,f,-.25,2.25,.4)})}

// —— Norfolk: the wreck ——
// The ribs of a collier that came ashore in some winter gale. The tide has worked at her ever since.
const wreck=(s:Site,d:number)=>{
 const W:C=[.105,.088,.070],n=of(d,5,8,11)
 s.put(5.7,-1.1,.16,k=>{
  const f=k.p.length,N=of(d,8,12,12),len=9.8,at=(u:number)=>-len/2+len*u,half=(u:number)=>1.75*Math.pow(sin(PI*(.10+.80*u)),.7),full=(u:number,e:number)=>e>0?2.9+1.1*u-1.6*noise(u*9,2)+(u>.55&&u<.72?-1.6:0):1.7+.9*u-1.1*noise(u*7,9)
  limb(k,[[at(-.02),-.35,0],[at(.5),-.42,0],[at(1),-.12,0]],.21,.19,n,W,.1,L.boards,true);limb(k,[[at(0),-.3,0],[at(-.055),1.5,0],[at(-.10),3.75,0]],.21,.12,n,W,.12);limb(k,[[at(.98),-.2,0],[at(1.07),1.4,0],[at(1.17),2.35,0]],.20,.10,n,W,.16)
  for(let i=0;i<N;i++){const u=(i+.5)/N,w=half(u);for(const e of [-1,1]){const h=max(.5,full(u,e)*(.86+.24*s.q())),p=(v:number):P=>[at(u)+.10*sin(i*3+v*2),-.4+h*v**1.35,e*w*Math.pow(min(1,v*1.45),.62)*(1-.10*max(0,v-.7))],m=of(d,4,6,9);limb(k,Array.from({length:m},(_,j)=>p(j/(m-1))),.155,.075,n,tone(W,.75+.6*s.q()),.24)}}
  // Planks that still hold to the ribs at the turn of the bilge, sprung at one end.
  for(const e of [-1,1])for(let j=0;j<of(d,2,4,5);j++){const v=.30+.105*j,a=.04+.10*j*s.q(),b=min(.98,a+.38+.4*s.q()),p=(u:number,o=0):P=>{const w=half(u);return [at(u),-.4+3.0*v**1.35,e*(w*Math.pow(min(1,v*1.45),.62)+.17+o)]},m=of(d,2,5,8);for(let i=0;i<m;i++)k.beam(p(a+(b-a)*i/m),p(a+(b-a)*(i+1)/m,i===m-1?.28:0),.055,L.boards,tone(W,.8+.6*noise(i,j*3.1)),.25)}
  limb(k,[[at(.30),-.2,.1],[at(.36),2.6,.35],[at(.44),5.55,.75]],.20,.11,n,tone(W,1.5),.10);limb(k,[[at(.18),3.15,-.9],[at(.41),3.95,.52],[at(.66),4.55,1.9]],.075,.05,of(d,4,6,8),tone(W,1.3),.1)
  if(d)for(const [a,b] of [[[at(.44),5.4,.74],[at(-.09),3.6,0]],[[at(.44),5.4,.74],[at(.95),1.9,.5]]] as [P,P][]){const m=9,g=(i:number):P=>{const u=i/m;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-1.5*u*(1-u),a[2]+(b[2]-a[2])*u]};for(let i=0;i<m;i++)k.beam(g(i),g(i+1),.028,L.plain,[.05,.045,.035])}
  // She lies over on her side.
  for(const v of [k.p,k.n])for(let i=f;i<v.length;i+=3){const y=v[i+1],z=v[i+2],c=cos(.20),t=sin(.20);v[i+1]=y*c-z*t;v[i+2]=y*t+z*c}
  // Weed and barnacles up to the tide mark, salt above it. Iron has bled from every bolt.
  paint(k,f,(x,y,z,c)=>{const m=1.05+.4*noise(x*1.1,z*2),low=max(0,min(1,(m-y)/.45)),g=noise(x*3.3,y*3.9+z),salt=max(0,min(1,(y-2.0)/1.8))*.55;return mix3(mix3(tone(c,.7+.7*g),[.30,.28,.25],salt),g>.62?[.27,.27,.24]:[.030,.046,.016],low*.75)})
  if(d>1)for(let i=0;i<110;i++){const u=s.q(),e=s.q()<.5?1:-1,w=half(u),x=at(u),y=.45+.55*s.q(),z=e*w*.72,l=.35+.45*s.q();k.tri([x-.04,y,z],[x+.04,y,z],[x+.12*(s.q()-.5),y-l,z+e*.14],L.plain,tone([.045,.060,.016],.7+.8*s.q()))}
 })
}
const flotsam=(s:Site,d:number)=>{const W:C=[.15,.125,.10];s.put(1.5,-.1,.30,k=>{const n=of(d,5,8,12);limb(k,[[-.3,-.35,0],[.1,.95,.05],[.75,1.55,.0],[1.3,1.62,-.05]],.15,.08,n,W,.22);limb(k,[[.8,.10,.55],[2.0,.16,.30],[3.1,.12,.62]],.14,.10,n,tone(W,1.35),.16,L.boards,true);cask(k,2.35,-.22,-.55,.36,.86,of(d,10,16,22),tone(oak,.8))});s.put(3.6,.65,1,k=>{ball(k,d,0,.27,0,.33,.33,.33,L.plain,[.66,.17,.02])
  for(let i=0;i<of(d,0,12,20);i++){const u=i/20;k.beam([.3+u*1.5,.05,.4*sin(u*7)],[.3+(u+.05)*1.5,.05,.4*sin((u+.05)*7)],.05,L.thatch,[.40,.31,.18])}})}

// —— Karuizawa: the folded crane ——
// One sheet of white, folded along forty lines, a pattern of waves printed on the back of its wings.
const crane=(k:Kit,d:number,z_:number,paper:C,print:C,seal:C,poles=false)=>{
 const p=(x:number,y:number,z:number):P=>[x*z_,y*z_,z*z_],put=(a:P,b:P,c:P,t:C,v:number)=>k.tri(a,b,c,L.plain,tone(t,v),[a[0],a[1]],[b[0],b[1]],[c[0],c[1]])
 const nose=p(-1.0,1.45,0),tail=p(1.0,1.45,0),keel=p(0,.62,0),top=p(0,2.02,0);for(const e of [-1,1]){const h=p(0,1.20,e*.42);put(nose,keel,h,paper,.80);put(keel,tail,h,paper,.74);put(nose,h,top,paper,.96);put(h,tail,top,paper,.90)
  // Neck and beak forward, tail back: a fold down the middle of each.
  put(p(-.62,1.18,e*.20),p(-1.05,1.42,0),p(-1.98,3.15,0),paper,.95);put(p(-.62,1.18,e*.20),p(-1.98,3.15,0),p(-.58,1.62,0),paper,.82);put(p(-1.98,3.15,0),p(-1.80,2.80,e*.045),p(-2.62,2.72,0),seal,1);put(p(-1.98,3.15,0),p(-2.62,2.72,0),p(-1.80,2.80,-e*.045),seal,.8)
  put(p(.62,1.18,e*.20),p(2.32,3.02,0),p(1.05,1.40,0),paper,.92);put(p(.62,1.18,e*.20),p(.58,1.62,0),p(2.32,3.02,0),paper,.80)
  // The wing: two leaves that meet in one crease and lift at the tip.
  const A=p(-1.02,1.60,e*.10),B=p(1.05,1.60,e*.10),M=p(0,1.86,e*.20),T0=p(.16,3.42,e*3.05),mid=p(.05,2.46,e*1.42),l1=p(-.62,2.40,e*1.44),l2=p(.70,2.36,e*1.52);put(A,M,mid,paper,1.02);put(A,mid,l1,paper,.98);put(M,B,mid,paper,.88);put(B,l2,mid,paper,.85);put(l1,mid,T0,paper,1.04);put(mid,l2,T0,paper,.90)
  // The sheet is printed on its other side: where an edge is turned over, a band of it shows, and a thin line beside it.
  if(d){const band=(a:P,b:P,in_:P,from:number,to:number)=>{const f=(q:P,u:number):P=>[q[0]+(in_[0]-q[0])*u,q[1]+(in_[1]-q[1])*u+.012*z_,q[2]+(in_[2]-q[2])*u];for(const o of [0,-.026*z_]){const up=(q:P):P=>[q[0],q[1]+o,q[2]];k.face(up(f(a,from)),up(f(b,from)),up(f(b,to)),up(f(a,to)),L.plain,print)}};for(const [f,t] of of(d,[],[[0,.13]],[[0,.13],[.18,.21]]) as [number,number][]){band(A,l1,mid,f,t);band(l1,T0,mid,f,t);band(B,l2,mid,f*.7,t*.7)}}
 }
 // Two steel rods nobody notices.
 if(poles)for(const x of [-.34,.34])k.beam([x*z_,-1.6,0],[x*z_,1.05*z_,0],.07,L.plain,[.20,.21,.22])
}
const crane_=(s:Site,d:number)=>{s.put(3.75,-.5,.98,k=>{crane(k,d,1.42,[.80,.79,.76],[.05,.10,.30],[.60,.045,.03],true)});s.put(3.5,-.4,0,k=>{for(const [x,z,w] of [[-1.7,.7,1.5],[.4,.95,1.1],[1.9,-.2,1.7],[-.4,-1.0,1.3]] as const)stone(k,x,-.55,z,w,.80,w*.75,[.17,.175,.165],x*3+z,0,0,of(d,6,9,14))})}
const chicks=(s:Site,d:number)=>{for(const [x,z,e,a,c,p_] of [[1.15,.35,.34,.4,[.62,.050,.032],[.80,.62,.28]],[2.35,-.35,.42,-.2,[.035,.085,.26],[.72,.70,.64]],[3.75,.25,.30,.7,[.66,.42,.055],[.55,.04,.03]]] as const)s.put(x,z,a,k=>{const o=k.p.length;crane(k,min(d,1),e,c,p_,[.76,.74,.68]);for(let i=o+1;i<k.p.length;i+=3)k.p[i]+=.30;stone(k,0,-.75,0,.95,1.08,.8,[.19,.195,.18],x*2,0,0,of(d,6,9,14))})}

// —— Pratoni: the aqueduct that stops in the pond ——
const aqueduct=(s:Site,d:number)=>{
 const R:C=[.40,.225,.135],T_:C=[.47,.375,.26],n=of(d,8,14,22)
 s.put(6.1,-1.5,.13,k=>{
  const f=k.p.length,tops=[6.35,6.15,4.3];let x0=-4.9
  for(let i=0;i<3;i++){const w=3.55,c=x0+w/2+.15,broken=i===2,top=(x:number)=>broken?tops[2]-(x-x0)*.95+.7*noise(x*2.7,3)-.2:tops[i]+.22*noise(x*3.1+i,5)-(i===1?max(0,x-(x0+2.4))*.55:0)
   if(!broken)arched(k,{x0,x1:x0+w,c,a:1.16,spring:2.55,rise:1.16,foot:-1.6,top,z:0,d:1.55,l:L.rubble,t:tone(R,.92+.12*i),ring:T_,n,ends:true})
   else{k.box(x0+.42,1.15,0,.86,5.5,1.55,L.rubble,R,0,.96);for(let j=0;j<of(d,2,5,7);j++){const u=j/7*1.05,p=(r:number,a:number):P=>[x0+.60+1.16-(1.16+r)*cos(a),2.75+(1.16+r)*sin(a),0];k.beam(p(.24,u),p(.24,u+.16),.5,L.stucco,T_,1.5)}}
   // Piers have a foot of travertine and a band where the arch springs.
   k.box(x0+.37,-.35,0,1.15,1.5,1.95,L.stucco,T_,0,.95);k.box(x0+.37,2.50,0,1.0,.20,1.78,L.stucco,T_,0,1.08);x0+=w}
  k.box(-4.9+1.6,6.75,0,3.2,.55,1.05,L.rubble,R,0,.9)
  // Weather: black where water ran, ochre where the plaster was, plants in every joint.
  paint(k,f,(x,y,z,c)=>{const g=.62+.72*noise(x*1.9+2,y*2.4+z*3),run=max(0,noise(x*3.7,1.3)-.55)*max(0,y-2.5)*.55;return mix3(mix3(tone(c,g),[.10,.085,.065],min(.7,run)),[.050,.062,.030],max(0,min(.8,(.55-y)*1.3)))})
  if(d)for(let i=0;i<of(d,0,60,210);i++){const u=s.q(),x=-4.8+6.6*u,y=6.0-3.9*s.q()*(1-u*.5),l=.16+.20*s.q(),e=s.q()<.75?1:-1;if(noise(x*1.1+9,y*.7)<.46)continue;const zz=e*(.80+.05*s.q());for(let j=0;j<3;j++){const a=s.q()*tau;k.tri([x,y,zz],[x+l*cos(a),y+l*sin(a),zz+e*.09],[x+l*cos(a+.9),y+l*sin(a+.9),zz+e*.04],L.plain,tone(ivy,.7+.9*s.q()))}}
  if(d>1)for(let i=0;i<36;i++)blades(k,-4.8+6.2*s.q(),6.25,(s.q()-.5)*1.2,.55,[.22,.23,.08],s.q,7)
 })
 for(const [x,z,w,e] of [[1.0,1.0,1.0,2],[9.4,.4,1.35,5],[8.4,-2.2,1.0,8]] as const)s.put(x,z,s.q()*3,k=>{stone(k,0,-.75,0,w,1.05,w*.8,R,e,0,.1,of(d,5,8,12))})
}
const column=(s:Site,d:number)=>{const T_:C=[.56,.49,.38],n=of(d,10,20,32),drum=(k:Kit,h:number)=>{const o=new Kit(),rows:[number,number][]=[[.44,-h/2],[.46,-h/2+.05],[.44,h/2-.05],[.42,h/2]];turned(o,0,0,rows,n,L.stucco,T_,.2);if(d)for(let i=0;i<o.p.length;i+=3){const a=Math.atan2(o.p[i],o.p[i+2]),r=1-.045*(cos(a*n/2)>0?1:0);o.p[i]*=r;o.p[i+2]*=r}for(const e of [-1,1])for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;o.tri([0,e*h/2,0],[.43*sin(a),e*h/2,.43*cos(a)],[.43*sin(b),e*h/2,.43*cos(b)],L.stucco,tone(T_,.9))}for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i+1],o.p[i]+.40,o.p[i+2]);k.n.push(o.n[i+1],o.n[i],o.n[i+2])}k.m.push(...o.m);k.c.push(...o.c)}
 s.put(1.5,.0,.12,k=>drum(k,1.55));s.put(3.15,-.30,.42,k=>drum(k,1.05))
 // The capital has rolled a little further: two rows of leaves under a square slab.
 s.put(4.6,.45,-.5,k=>{const f=k.p.length;turned(k,0,0,[[.40,-.1],[.44,.45],[.60,.80]],n,L.stucco,T_);k.box(0,.88,0,1.24,.16,1.24,L.stucco,T_,0,1.08);for(let j=0;j<2;j++)for(let i=0;i<of(d,4,8,8);i++){const a=(i+.5*j)/8*tau,y=.02+.34*j,r=.47+.05*j,p=(u:number,o:number,h:number):P=>[(r+o)*sin(a+u),y+h,(r+o)*cos(a+u)];k.face(p(-.32,0,0),p(.32,0,0),p(.24,.07,.34),p(-.24,.07,.34),L.stucco,T_,.95);k.tri(p(-.24,.07,.34),p(.24,.07,.34),p(0,.24,.36),L.stucco,T_,[0,0],[.3,0],[.1,.2],1.1)}for(const v of [k.p,k.n])for(let i=f;i<v.length;i+=3){const y=v[i+1],z=v[i+2];v[i+1]=y*.94-z*.34+(v===k.p?.16:0);v[i+2]=y*.34+z*.94}})}

// —— Blair Atholl: what lives in the loch ——
const beast=(k:Kit,d:number,e:number,t:C)=>{
 const n=of(d,9,18,28),q=of(d,2,4,7),from=k.p.length,p=(v:readonly (readonly [number,number])[])=>v.map(([x,y])=>[x*e,y*e] as const),body=(a:readonly (readonly [number,number])[],b:readonly (readonly [number,number])[],z:number)=>sweep(k,p(a),p(b),n,L.shingle,t,q,z*e)
 body([[.95,-1.3],[.72,-.1],[.30,1.25],[-.02,2.55],[-.12,3.55],[-.42,4.25],[-1.05,4.42],[-1.62,4.20],[-1.92,3.98]],[[1.05,.95],[.92,.82],[.60,.54],[.42,.38],[.35,.31],[.37,.32],[.39,.35],[.28,.28],[.08,.13]],0)
 body([[-1.05,4.14],[-1.45,3.98],[-1.80,3.86]],[[.16,.24],[.13,.21],[.05,.10]],0)
 // Two humps and the tip of the tail, each further out in the loch.
 body([[2.0,-1.1],[2.35,.15],[3.15,1.10],[4.0,.95],[4.65,-.1],[4.9,-1.1]],[[.5,.45],[.72,.62],[.80,.72],[.78,.70],[.68,.60],[.5,.4]],-1.2);body([[5.4,-1.0],[5.75,.05],[6.30,.62],[6.85,.45],[7.25,-.2],[7.5,-1.0]],[[.4,.35],[.52,.46],[.56,.50],[.52,.46],[.45,.40],[.3,.3]],-2.4)
 if(d)limb(k,[[8.05*e,-.9*e,-3.3*e],[8.3*e,.35*e,-3.45*e],[8.75*e,.95*e,-3.5*e],[9.25*e,1.0*e,-3.45*e]],.22*e,.03*e,of(d,5,9,14),t,.05,L.shingle)
 // A crest of fins from the brow to the last hump.
 const fin=(x:number,y:number,z:number,h:number,lean:number)=>{const w=h*.55;k.tri([(x-w)*e,(y-.08)*e,z*e],[(x+w)*e,(y-.08)*e,z*e],[(x+lean)*e,(y+h)*e,z*e],L.boards,tone(t,.62),[0,0],[.3,0],[.1,.4])};if(d){for(let i=0;i<9;i++){const u=i/8;fin(.18+.62*(1-u)**1.4+.30*(1-u),3.95-3.2*(1-u)-.0,0,.34,.24)}for(let i=0;i<6;i++){const a=.5+i*.42;fin(3.38-1.35*cos(a)*.95,.55+1.30*sin(a),-1.2,.36,.18)}for(let i=0;i<4;i++){const a=.7+i*.5;fin(6.35-.95*cos(a),.10+1.05*sin(a),-2.4,.28,.14)}}
 for(const f of [-1,1]){ball(k,d,-1.10*e,4.60*e,f*.27*e,.17*e,.14*e,.10*e,L.shingle,t);ball(k,min(1,d),-1.18*e,4.58*e,f*.325*e,.085*e,.085*e,.05*e,L.plain,[.62,.50,.10]);ball(k,min(1,d),-1.20*e,4.58*e,f*.37*e,.040*e,.060*e,.02*e,L.plain,[.008,.008,.008]);ball(k,min(1,d),-1.84*e,4.10*e,f*.085*e,.03*e,.025*e,.025*e,L.plain,[.01,.01,.01]);limb(k,[[-.74*e,4.68*e,f*.18*e],[-.60*e,5.02*e,f*.24*e]],.07*e,.05*e,of(d,4,6,9),tone(t,.8),.05);ball(k,min(1,d),-.59*e,5.05*e,f*.245*e,.085*e,.085*e,.085*e,L.boards,tone(t,.7))}
 // Dark on the back, pale down the throat, weed and wet at the waterline.
 paint(k,from,(x,y,z,c)=>{if(c[0]>.4||c[0]<.02)return c;const X=x/e,Y=y/e,g=.66+.62*noise(X*2.6+1,Y*3.1+z*2),throat=X<1.1&&Y<3.9?max(0,min(1,(.55-Y*.17-X-.32)*2.6)):0;return mix3(mix3(tone(c,g),[.34,.33,.20],throat*.75),[.020,.030,.018],max(0,min(.85,(.40-y)*2)))})
}
const loch=(s:Site,d:number)=>{s.put(3.3,-.5,.26,k=>beast(k,d,1.12,[.060,.115,.085]))}
const young=(s:Site,d:number)=>{s.put(1.55,-.3,.45,k=>beast(k,min(d,1),.33,[.085,.150,.095]))}

// —— Kentucky: the mallard and her three ——
const duck=(k:Kit,d:number,e:number,y:number,paint_:readonly [head:C,neck:C,breast:C,flank:C,wing:C,bill:C],child=false)=>{
 const [head,neck,breast,flank,wing,bill]=paint_,n=of(d,10,20,32),q=of(d,1,4,7),from=k.p.length,p=(v:readonly (readonly [number,number])[])=>v.map(([a,b])=>[a*e,b*e] as const)
 sweep(k,p([[2.05,1.22],[1.62,1.02],[1.0,.82],[.20,.72],[-.62,.78],[-1.10,1.02],[-1.26,1.30]]),p([[.06,.10],[.32,.42],[.62,.76],[.80,.92],[.78,.86],[.55,.62],[.34,.38]]),n,L.boards,flank,q)
 paint(k,from,(x,h,z,c)=>{const X=x/e,Y=h/e,g=.84+.30*noise(X*3+z,Y*7);return X<-.52-.22*(Y-.8)?tone(breast,g):X>1.36?tone(child?flank:[.022,.024,.026],g):tone(c,g*(.86+.24*abs(sin(X*19+Y*5))))})
 sweep(k,p([[-1.0,1.18],[-1.16,1.72],[-1.20,2.18],[-1.34,2.52]]),p([[.40,.42],[.27,.28],[.27,.28],[.32,.30]]),n,L.plain,head,q);if(!child)turned(k,-1.15*e,0,[[.30*e,1.60*e],[.325*e,1.64*e],[.325*e,1.74*e],[.29*e,1.78*e]],n,L.plain,neck)
 ball(k,d,-1.42*e,2.60*e,0,.44*e,.38*e,.36*e,L.plain,head);ball(k,d,-1.58*e,2.44*e,0,.33*e,.25*e,.28*e,L.plain,head)
 // The bill: broad, flat, a nail at its tip, a line where it opens.
 sweep(k,p([[-1.74,2.52],[-2.02,2.42],[-2.30,2.36],[-2.46,2.36]]),p([[.16,.20],[.11,.20],[.075,.21],[.03,.12]]),of(d,8,14,20),L.plain,bill,q);sweep(k,p([[-1.74,2.38],[-2.04,2.30],[-2.36,2.27]]),p([[.08,.17],[.055,.17],[.03,.13]]),of(d,6,12,18),L.plain,tone(bill,.72),q);k.box(-2.43*e,2.38*e,0,.07*e,.05*e,.10*e,L.plain,[.03,.025,.02])
 for(const f of [-1,1]){ball(k,min(1,d),-1.60*e,2.70*e,f*.285*e,.062*e,.068*e,.045*e,L.plain,[.008,.008,.009]);if(d)ball(k,0,-1.625*e,2.725*e,f*.325*e,.018*e,.018*e,.010*e,L.plain,[.80,.80,.78])
  // Wings: rows of feathers cut into the board, and the blue mirror between two white bars.
  ball(k,d,.50*e,1.02*e,f*.66*e,1.12*e,.44*e,.24*e,L.boards,wing);if(!child&&d)for(let j=0;j<3;j++)for(let i=0;i<of(d,0,7,10);i++){const m=of(d,1,7,10),x=(-.36+1.55*i/m+.09*j)*e,h=(1.26-.19*j-.10*i/m)*e,w=.16*e,on=(a:number,b:number,o=.012):P=>{const u=(a/e-.50)/1.12,v=(b/e-1.02)/.44;return [a,b,f*(.66+.24*Math.sqrt(max(0,1-u*u-v*v))+o)*e]};k.tri(on(x-w,h+.06*e),on(x+w*.8,h+.10*e),on(x+w*1.7,h-.13*e,.045),L.boards,tone(wing,.72+.5*((i+j)%2)),[0,0],[.2,0],[.2,.2])}
  if(!child){k.box(.92*e,.98*e,f*.865*e,.50*e,.17*e,.03*e,L.plain,[.030,.060,.36],-f*.12);for(const h of [.115,-.115])k.box(.92*e,(.98+h)*e,f*.868*e,.52*e,.05*e,.03*e,L.plain,[.74,.73,.69],-f*.12);for(let i=0;i<of(d,2,4,5);i++)k.beam([(1.35+.08*i)*e,(1.12-.06*i)*e,f*(.40-.03*i)*e],[(2.25-.10*i)*e,(1.30-.10*i)*e,f*(.13+.03*i)*e],.12*e,L.boards,tone(wing,.55),.03*e)}}
 // The curl on a drake's tail.
 if(!child&&d)for(const f of [-.05,.05])limb(k,[[1.72*e,1.24*e,f*e],[1.95*e,1.55*e,f*e],[1.80*e,1.78*e,f*e],[1.60*e,1.66*e,f*e]],.07*e,.02*e,of(d,4,6,9),[.018,.020,.022],.05,L.plain)
 for(let i=from+1;i<k.p.length;i+=3)k.p[i]+=y
}
const mallard=(s:Site,d:number)=>{s.put(3.5,-.35,.24,k=>{duck(k,d,1.52,.0,[[.014,.120,.060],[.72,.71,.67],[.155,.058,.028],[.46,.44,.40],[.215,.165,.115],[.62,.46,.05]]);for(const x of [-.5,1.0])k.beam([x,-1.7,0],[x,.35,0],.26,L.boards,grey)});for(const [x,z,w] of [[.8,1.0,.9],[6.7,.4,1.3]] as const)s.put(x,z,1,k=>stone(k,0,-.6,0,w,.88,w*.8,[.30,.29,.26],x,0,0,of(d,6,9,13)));for(let i=0;i<of(d,20,60,130);i++){const a=i*2.4,r=.7*Math.sqrt(s.q());s.put(7.4+r*cos(a),-.4+r*sin(a),0,k=>{const h=1.3+.9*s.q(),o=.30*(s.q()-.3);k.tri([-.028,-.8,0],[.028,-.8,0],[o,h,.1*(s.q()-.5)],L.plain,tone([.13,.19,.05],.7+.7*s.q()));if(i%5===0)turned(k,o*.9,0,[[.03,h-.35],[.042,h-.3],[.042,h-.08],[.01,h-.04]],6,L.plain,[.16,.075,.03])})}}
const ducklings=(s:Site,d:number)=>{const Y:C=[.70,.47,.06],o=[Y,Y,Y,tone(Y,.86),[.33,.21,.05],[.62,.30,.03]] as const;for(const [x,z,e,a] of [[1.25,.25,.42,.55],[2.75,-.30,.40,.10],[4.25,.10,.37,.38]] as const)s.put(x,z,a,k=>{duck(k,min(d,1),e,.0,o,true);k.beam([0,-1.5,0],[0,.15,0],.14,L.boards,grey)})}

// The water of each course is where the crowd stands, so most of them are there. In Norfolk it lies on the open beach.
export const greats:Record<string,Great>={
 autumn:{num:7,name:'The lion of the bridge',big:lion,small:steps_},
 alps:{num:8,name:'The fishing bear',big:bear,small:catch_},
 jungle:{num:7,name:'The toucan',big:toucan,small:papayas},
 shore:{num:7,name:'The wreck',big:wreck,small:flotsam},
 blossom:{num:7,name:'The folded crane',big:crane_,small:chicks},
 lavender:{num:7,name:'The broken aqueduct',big:aqueduct,small:column},
 heather:{num:7,name:'What lives in the loch',big:loch,small:young},
 bluegrass:{num:7,name:'The mallard',big:mallard,small:ducklings}
}
export {soft,lime,iron}
