// Wings in the size of life. A pineapple as tall as a rider is a joke that the land does not tell: beside the fences of
// Deodoro stands what stands in the forest there, and in Kentucky what hangs beside every road in August. The same
// frame as wings.ts: x runs outwards from the flag, z towards the rider who is coming.
import {L,type C,type P} from '../wild-houses'
import type {Kit} from '../wild-houses'
import {noise} from '../wild-relief'
import {limb,mix3,tone,blades} from './place-kit'
import {soft,type Site,type Wing} from './wings'

const {sin,cos,PI,abs,max,min}=Math,tau=2*PI
const n_=(s:Site,rich:number,plain:number)=>s.low?plain:rich
// One leaf like that of a banana: a stalk, then a blade that folds along its rib, bends under its own weight and is torn
// by the wind between the veins.
function blade(k:Kit,q:()=>number,x:number,z:number,a:number,h:number,l:number,w:number,bow:number,t:C,low:boolean){
 const m=low?4:8,ca=cos(a),sa=sin(a),rib=(u:number):P=>{const r=.10*h*u+l*bow*Math.max(0,u-.45)**1.6*1.7,y=h*Math.min(1,u*1.55)*.62+l*(1-bow*.8)*max(0,u-.40)*1.25-l*bow*1.7*max(0,u-.62)**2;return [x+r*ca,y,z+r*sa]}
 let was=rib(0);for(let i=1;i<=3;i++){const e=rib(i/3*.42);k.beam(was,e,.030-.004*i,L.plain,tone(mix3(t,[.16,.20,.07],.6),.9));was=e}
 const at=(u:number,e:number):P=>{const c=rib(u),v=(u-.40)/.60,s=w*Math.pow(max(0,sin(PI*Math.min(1,.04+.96*v**.80))),.72),d=e*s;return [c[0]-sa*d,c[1]+abs(d)*.34,c[2]+ca*d]}
 for(let i=0;i<m;i++){const u=.40+.60*i/m,v=.40+.60*(i+1)/m;for(const e of [-1,1]){const slit=!low&&q()<.30?.06+.06*q():0,A=at(u,0),B=at(v,0),D=at(v-slit*.5,e),E=at(u+slit*.5,e),shade=(e>0?1:.80)*(.82+.30*q());E[1]-=slit*1.2
   k.face(...(e>0?[A,B,D,E]:[B,A,E,D]) as [P,P,P,P],L.plain,t,shade);k.face(...(e>0?[B,A,E,D]:[A,B,D,E]) as [P,P,P,P],L.plain,mix3(t,[.20,.27,.08],.35),shade*.95)}}
}
// The lobster claws themselves: bracts in two ranks along a zigzag stem, scarlet with a yellow edge, green at the tip.
function claws(k:Kit,q:()=>number,x:number,z:number,h:number,a:number,ink:C,edge:C,hang:boolean,low:boolean){
 const ca=cos(a),sa=sin(a),n=low?4:hang?9:7,lean=.16*h,top:P=[x+lean*ca,h,z+lean*sa];k.beam([x,0,z],top,.034,L.plain,[.10,.17,.045])
 const step=hang?.105:.098;for(let i=0;i<n;i++){const e=i%2?1:-1,u=i/n,l=(hang?.15:.18)*(1-.55*u),y=hang?h-.10-step*i:h+step*i,cx=top[0]+(hang?.10+.05*sin(i):.012*e)*ca,cz=top[2]+(hang?.10+.05*sin(i):.012*e)*sa
  // Each bract is a boat: two sides, open above, with the light through its rim.
  const out:P=[cx-sa*e*l,y+(hang?-.02:.11)*(1-.4*u),cz+ca*e*l],keel:P=[cx-sa*e*l*.40,y-.055,cz+ca*e*l*.40],rim=(f:number):P=>[cx-sa*e*l*.42+ca*f*.036,y+.060,cz+ca*e*l*.42+sa*f*.036],root:P=[cx,y-.02,cz],c=tone(ink,.85+.3*q())
  for(const f of [-1,1]){const r=rim(f);k.tri(root,keel,r,L.plain,c);k.tri(root,r,keel,L.plain,c);k.tri(keel,out,r,L.plain,mix3(c,edge,.35));k.tri(keel,r,out,L.plain,mix3(c,edge,.35));if(!low)k.beam(r,out,.010,L.plain,edge)}
  if(i&&!low)k.beam([cx,y-step*(hang?-1:1),cz],[cx,y,cz],.022,L.plain,tone(ink,.8))}
}
const greens:readonly C[]=[[.052,.150,.040],[.070,.185,.046],[.040,.120,.038],[.095,.200,.050]]
// Heliconias: three clumps as tall as a rider in the saddle, the red ones upright, the yellow ones hanging.
export const heliconias=():Wing=>s=>{
 const {q,low}=s,clump=(X:number,Z:number,size:number,red:boolean)=>s.put(X,Z,0,k=>{
  const n=n_(s,15,8);for(let i=0;i<n;i++){const a=i*2.39996+.5*q(),r=.10+.34*Math.sqrt(i/n),h=(1.55+1.05*q())*size;blade(k,q,r*cos(a),r*sin(a),a+.5*(q()-.5),h,(1.05+.45*q())*size,.155+.05*q(),.28+.42*q(),tone(greens[Math.floor(q()*4)],.85+.35*q()),low)}
  for(let i=0;i<n_(s,8,4);i++){const a=i*2.1+q(),r=.34+.26*q();claws(k,q,r*cos(a),r*sin(a),(red?.95+.75*q():1.55+.45*q())*size,a,red?[.62,.045,.022]:[.68,.33,.020],red?[.70,.40,.03]:[.42,.44,.06],!red,low)}
  // Last year's leaves hang dry about the foot.
  for(let i=0;i<n_(s,5,2);i++){const a=q()*tau,r=.30+.2*q(),x=r*cos(a),z=r*sin(a),h=.5+.5*q();k.tri([x*.6,h,z*.6],[x*1.25-.07*sin(a),.03,z*1.25+.07*cos(a)],[x*1.25+.07*sin(a),.05,z*1.25-.07*cos(a)],L.plain,[.22,.155,.075]);k.tri([x*.6,h,z*.6],[x*1.25+.07*sin(a),.05,z*1.25-.07*cos(a)],[x*1.25-.07*sin(a),.03,z*1.25+.07*cos(a)],L.plain,[.20,.14,.07])}
 })
 clump(1.05,.05,1.12,true);clump(2.55,-.45,1.28,false);clump(3.55,.70,.92,true)
}
// A giant that the last storm laid beside the way: the plates of its buttresses stand up by the flag, taller than a man,
// its trunk runs off into the green, and a garden has come to live on its back.
export const buttressed=():Wing=>s=>{
 const {q,low}=s,bark:C=[.128,.102,.078],damp:C=[.050,.082,.024]
 s.put(.95,0,-.16,k=>{
  const long=5.6,n=n_(s,18,9),m=n_(s,16,7),R=(x:number)=>.60-.045*x,mid=(x:number):P=>[x,R(x)*.86+.05*sin(x*1.1),.14*sin(x*.7)],from=k.p.length/3,v=(i:number,j:number):P=>{const a=i/n*tau,x=long*j/m,c=mid(x),r=R(x)*(1+.07*sin(a*3+x*1.3)+.04*sin(a*7-x*2.1));return [x,c[1]+r*sin(a),c[2]+r*cos(a)]}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*tau,up=max(0,sin(a)),moss=min(1,up*1.25*(.35+.9*noise(i*.8+3,j*.9))),g=.72+.55*noise(i*1.9,j*1.6);k.face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),L.boards,tone(mix3(bark,damp,moss),g))}soft(k,from,.5)
  const e=mid(long);for(let i=0;i<n;i++)k.tri(e,v(i,m),v(i+1,m),L.cut,[.26,.185,.105]);
  // The plates: each a wall of wood that sweeps from the trunk out to a point, rough at the edge where it tore out of the ground.
  const plates=n_(s,7,5);for(let b=0;b<plates;b++){const a=-.45+b/(plates-1)*(PI+.9),big=1.05+.75*sin(max(0,min(PI,a)))+.18*sin(b*5.1),t=.055,o=mid(0),N=n_(s,7,4),edge=(u:number,f:number):P=>{const d=R(0)*.55+big*(1-u)**1.7+.05*sin(u*19+b),x=-.55+1.95*u,w=t*(1-.3*u)*f;return [x+.10*sin(b*2.3),max(-.05,o[1]+d*sin(a))+w*cos(a),o[2]+d*cos(a)-w*sin(a)]},inner=(u:number,f:number):P=>{const x=-.38+1.8*u,w=t*1.5*f;return [x,max(-.05,o[1]+.18*sin(a))+w*cos(a),o[2]+.18*cos(a)-w*sin(a)]}
   for(let i=0;i<N;i++){const u=i/N,w=(i+1)/N,g=.7+.5*noise(b*3.1,i*1.3),c=tone(mix3(bark,damp,.55*max(0,sin(a))*noise(b+.4,i*.8)),g);k.face(inner(u,1),edge(u,1),edge(w,1),inner(w,1),L.boards,c);k.face(edge(u,-1),inner(u,-1),inner(w,-1),edge(w,-1),L.boards,tone(c,.82));k.face(edge(u,1),edge(u,-1),edge(w,-1),edge(w,1),L.boards,tone(c,1.25))}
   k.face(inner(0,-1),edge(0,-1),edge(0,1),inner(0,1),L.boards,[.095,.062,.038])}
  // Earth and roots that came up with it.
  for(let i=0;i<n_(s,16,6);i++){const a=-.5+q()*(PI+1),r=.4+1.0*q(),x=-.35-.25*q();limb(k,[[x,max(.05,mid(0)[1]+r*.6*sin(a)),r*.6*cos(a)],[x-.18-.2*q(),max(.03,mid(0)[1]+r*.95*sin(a)-.10),r*.95*cos(a)],[x-.10-.45*q(),max(0,mid(0)[1]+r*1.15*sin(a)-.35),r*1.2*cos(a)]],.035+.03*q(),.010,low?3:5,tone([.115,.075,.045],.7+.5*q()),.15,L.boards)}
  // What lives on it: rosettes that hold the rain, with hearts of scarlet and rose, ferns, and the long beard of moss.
  for(let o=0;o<n_(s,15,7);o++){const x=.55+4.7*(o+.6*q())/n_(s,15,7),a=PI/2+1.7*(q()-.5),c=mid(x),r=R(x),X=x,Y=c[1]+r*.95*sin(a),Z=c[2]+r*.95*cos(a),size=.30+.34*q(),ink=([[.58,.050,.030],[.60,.16,.16],[.64,.28,.03]] as C[])[Math.floor(q()*3)],N=n_(s,15,8),leaf=tone(q()<.3?[.16,.085,.055]:[.062,.165,.050],.85+.4*q()),bloom=q()<.62
   for(let i=0;i<N;i++){const b=i*2.39996,f=i/N,l=size*(1.15-.55*f),w=.040*size/.45,rise=.35+.85*f,ca=cos(b),sa=sin(b),p=(d:number,u:number,g:number):P=>[X+d*ca-sa*w*g,Y+u,Z+d*sa+ca*w*g],A=p(.03,.02,-1),B=p(.03,.02,1),D=p(l*.62,l*.62*rise,1),E=p(l*.62,l*.62*rise,-1),T=p(l*1.05,l*(.62*rise-.10+.25*f),0),t=bloom&&f>.62?tone(ink,.85+.3*q()):leaf;k.face(A,B,D,E,L.plain,t,.75);k.face(B,A,E,D,L.plain,t,.68);k.tri(E,D,T,L.plain,t);k.tri(D,E,T,L.plain,t)}}
  if(!low){for(let i=0;i<46;i++){const x=.4+5*q(),a=PI/2+2.2*(q()-.5),c=mid(x),r=R(x);blades(k,x,c[1]+r*.93*sin(a),c[2]+r*.93*cos(a),.16+.16*q(),[.065,.135,.034],q,6)}
   for(let i=0;i<26;i++){const x=.5+4.8*q(),f=q()<.5?-1:1,c=mid(x),r=R(x),l=.25+.45*q(),z=c[2]+f*r*.98,y=c[1]+.12;k.tri([x-.03,y,z],[x+.03,y,z],[x+.02,y-l,z+f*.05],L.plain,[.15,.18,.085]);k.tri([x+.03,y,z],[x-.03,y,z],[x+.02,y-l,z+f*.05],L.plain,[.13,.16,.075])}}
 })
 s.put(5.1,1.05,0,k=>{for(let i=0;i<n_(s,7,4);i++){const a=i*2.4;blade(k,q,.2*cos(a),.2*sin(a),a,1.5+.6*q(),1.0,.15,.5,greens[i%4],low)}});s.put(1.9,1.15,0,k=>{for(let i=0;i<n_(s,5,3);i++)claws(k,q,.32*cos(i*2.2),.32*sin(i*2.2),.8+.5*q(),i,[.62,.045,.022],[.70,.40,.03],false,low)})
}
// What a family brings down to the road on a Sunday: a plank on two trestles under a sheet of canvas, baskets that one
// person can carry, bananas by the bunch, and crates under the table.
export const roadside=(cloth:C=[.60,.56,.46],fruit:readonly string[]=['basket-lemons','basket-pomegranates','basket-pears']):Wing=>s=>{
 const {q,low}=s
 s.put(1.95,-.15,.05,k=>{
  const oak:C=[.30,.215,.125];for(const e of [-1.30,1.30]){for(const f of [-1,1])k.beam([e-.04,-.05,f*.42],[e+.02,.76,f*.20],.055,L.boards,oak);k.beam([e,.30,-.34],[e,.30,.34],.045,L.boards,oak)}for(let i=0;i<4;i++)k.box(.01*(i%2),.79,-.36+i*.235,3.15,.045,.225,L.boards,tone(oak,.95+.25*q()))
  // Four poles of green wood and a sheet between them that hangs a little in the middle.
  const top=(x:number,z:number):P=>[x,2.42-.16*z-.13*(1-(x/1.62)**2)*(1-(z/1.0)**2*.6)+.025*sin(x*5+z*3),z*1.05],N=low?6:12,M=low?4:8,from=k.p.length/3
  for(const x of [-1.62,1.62])for(const z of [-1.0,1.0])limb(k,[[x,-.3,z*1.05],[x+.04*(q()-.5),1.3,z*1.05],[x,2.50-.16*z,z*1.05]],.042,.032,low?4:7,[.235,.180,.105],.08,L.boards,true)
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const x0=-1.62+3.24*i/N,x1=-1.62+3.24*(i+1)/N,z0=-1+2*j/M,z1=-1+2*(j+1)/M,g=[top(x0,z0),top(x0,z1),top(x1,z1),top(x1,z0)] as [P,P,P,P],c=tone(cloth,.92+.12*noise(i*.9,j*.8));k.face(...g,L.plain,c);k.face(g[1],g[0],g[3],g[2],L.plain,mix3(c,[.52,.42,.26],.25),.78)}soft(k,from,.5)
  for(let i=0;i<N;i++){const x0=-1.62+3.24*i/N,x1=-1.62+3.24*(i+1)/N,A=top(x0,1),B=top(x1,1),d=.17+.03*sin(i*2.1),D:P=[B[0],B[1]-.20,B[2]+.03],E:P=[A[0],A[1]-d,A[2]+.03];k.face(A,E,D,B,L.plain,cloth,.95);k.face(E,A,B,D,L.plain,cloth,.75)}
  // Hands of bananas hang from the front pole, green above and yellow below.
  k.beam([-1.62,2.16,1.02],[1.62,2.16,1.02],.035,L.boards,[.235,.180,.105]);for(const x of [-1.15,-.62,.95]){k.beam([x,2.15,1.02],[x,1.42,1.02],.022,L.plain,[.20,.17,.07]);for(let r=0;r<(low?3:6);r++)for(let i=0,n=low?5:9;i<n;i++){const a=i/n*tau+r*.35,y=2.0-r*.105,ripe:C=mix3([.17,.29,.040],[.66,.46,.040],r/6+.25*q()),b=.075+.012*q();limb(k,[[x+.02*cos(a),y,1.02+.02*sin(a)],[x+b*cos(a),y-.01,1.02+b*sin(a)],[x+b*1.35*cos(a),y+.085,1.02+b*1.35*sin(a)]],.017,.010,low?3:5,ripe,.02,L.plain)}}
 })
 const [a,b,c]=fruit;s.lay(1.95,-.15,.05,p=>{p(a,-1.15,.02,.2,{up:.815});p(b,-.45,-.05,1.2,{up:.815});p(c,.25,.04,.5,{up:.815});p(a,.92,-.02,2.0,{up:.815});p('crate',-1.0,.10,.1);p('crate',-1.0,.10,.16,{up:.272});p('crate-lemons',-.20,.12,-.08);p('crate-pomegranates',.62,.10,.10)})
 s.lay(3.95,.55,.3,p=>{p(b,0,0);p(c,.55,.28,.8);p('crate',.10,-.62,.3)})
}
// Burley tobacco, cut last week and hung on sticks across a scaffold beside the field, where it turns from green to gold
// before it goes up into the barn. In August it stands beside every road of the Bluegrass.
export const burley=():Wing=>s=>{
 const {q,low}=s,oak:C=[.27,.235,.185]
 s.put(2.35,0,.04,k=>{
  const long=3.5;for(const x of [-long/2,0,long/2])for(const z of [-.62,.62]){limb(k,[[x,-.4,z],[x+.03*(q()-.5),1.95,z]],.062,.052,low?5:8,oak,.10,L.boards,true)}for(const z of [-.62,.62])limb(k,[[-long/2-.25,1.92,z],[0,1.90,z],[long/2+.28,1.93,z]],.055,.050,low?5:8,tone(oak,1.1),.08,L.boards,true)
  for(const x of [-long/2])k.beam([x,.15,-.60],[x+1.4,1.85,-.60],.05,L.boards,oak)
  const n=n_(s,15,8);for(let i=0;i<n;i++){const x=-long/2+.12+(long-.24)*i/(n-1)+.04*(q()-.5);k.beam([x,2.0,-.95],[x+.05*(q()-.5),2.0,.95],.026,L.boards,[.40,.31,.18])
   // Six stalks to a stick, heads down, and the leaves hang along them like wet cloth.
   for(let j=0;j<n_(s,6,3);j++){const z=-.80+1.6*j/(n_(s,6,3)-1)+.05*(q()-.5),sway=.05*(q()-.5);k.beam([x,2.06,z],[x+sway,.72,z],.020,L.plain,[.30,.30,.13]);const m=n_(s,9,5);for(let g=0;g<m;g++){const a=g*2.4+i+j,y=1.94-1.05*g/m,l=(.52-.14*g/m)*(.85+.3*q()),w=.095+.035*q(),ripe=min(1,max(0,.25+.55*noise(i*.4,j*.7+g*.3)+.35*(q()-.5))),t=mix3([.155,.215,.048],[.46,.30,.070],ripe),ca=cos(a),sa=sin(a),r=.10+.10*q(),A:P=[x,y,z],T:P=[x+sway+r*1.0*ca,y-l,z+r*1.0*sa],S1:P=[x+r*ca-w*sa,y-l*.48,z+r*sa+w*ca],S2:P=[x+r*ca+w*sa,y-l*.48,z+r*sa-w*ca],M_:P=[x+r*1.35*ca,y-l*.46,z+r*1.35*sa];k.tri(A,M_,S1,L.plain,t);k.tri(A,S1,M_,L.plain,t);k.tri(A,S2,M_,L.plain,tone(t,.86));k.tri(A,M_,S2,L.plain,tone(t,.86));k.tri(M_,T,S1,L.plain,tone(t,1.08));k.tri(M_,S1,T,L.plain,tone(t,.9));k.tri(M_,S2,T,L.plain,tone(t,.8));k.tri(M_,T,S2,L.plain,tone(t,.8))}}}
  // Spare sticks lean against the end.
  for(let i=0;i<n_(s,7,3);i++)k.beam([long/2+.62+.05*i,0,-.35+.10*i],[long/2+.18,1.75+.05*q(),-.30+.09*i],.026,L.boards,[.42,.33,.20])
 })
 for(let i=0;i<4;i++)s.bed(.6+i*.95,1.35,.8)
}
