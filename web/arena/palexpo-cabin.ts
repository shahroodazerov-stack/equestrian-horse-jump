// The cabin on the turf beside the pond of Geneva, off photographs 0059 and 0085: three paces long, a stage hand's own
// joinery. Lapped boards on the walls, longer ones on a steep roof that comes down almost to the knee, wadding of the
// decorator's trade tacked along the gable for snow, a stove pipe that leans, a door in green, and red tinsel hung from
// the eaves on the side towards the ring.
import {Body,type P3} from './body'
import {paint} from './surfaces'

const {cos,sin,max}=Math
export function cabin(b:Body,X:number,Z:number,yaw:number,low:boolean,r:()=>number){
 const c=cos(yaw),q=sin(yaw),p=(u:number,y:number,v:number):P3=>[X+u*c+v*q,.09+y,Z-u*q+v*c]
 const wood=paint('timber',0xc79a66),roof=paint('timber',0xd8b48a),dark=paint('render',0x231a14),wool=paint('render',0xf6f7fa),green=paint('steel',0x124a30),red=paint('canvas',0x74070f)
 // Half the width of the house, how high its walls stand, where the ridge lies, half its length, and how far the roof stands out.
 const W=.50,E=.74,H=1.72,L=.66,O=.17,D=.74,slope=(H-E)/W,at=(y:number)=>y<E?W:W*(H-y)/(H-E)
 const tone=(k:number)=>{const g=k*(.80+.34*r());b.hue=[g,g*(.96+.07*r()),g*(.90+.14*r())]}
 // ---- Walls: a dark box, and boards on it that lap over each other
 for(const v of [-L+.02,L-.02]){b.leaf(dark,p(-W+.02,0,v),p(W-.02,0,v),p(W-.02,E,v),p(-W+.02,E,v));b.tri(dark,p(-W,E,v),p(W,E,v),p(0,H-.03,v));b.tri(dark,p(W,E,v),p(-W,E,v),p(0,H-.03,v))}
 for(const e of [-1,1])b.leaf(dark,p(e*(W-.02),0,-L),p(e*(W-.02),0,L),p(e*(W-.02),E,L),p(e*(W-.02),E,-L))
 const h=low?.36:.145,rows=Math.floor((H-.16)/h)
 const board=(A:P3,B:P3,out:P3)=>{tone(1);const o=.016+.010*r(),up=h*(.985-.05*r()),s=(P:P3,k:number,y:number):P3=>[P[0]+out[0]*k,P[1]+y,P[2]+out[2]*k];b.quad(wood,s(A,o+.012,0),s(B,o+.012,0),s(B,o-.008,up),s(A,o-.008,up));b.quad(wood,s(B,o+.012,0),s(A,o+.012,0),s(A,-.01,0),s(B,-.01,0))}
 for(let i=0;i<rows;i++){const y=i*h+.01,w=at(y+h*.25),front:P3=[q,0,c]
  for(const [v,out] of [[L,front],[-L,[-q,0,-c] as P3]] as const){const s=v>0?1:-1,cut=v>0&&y<.70
   if(cut){board(p(-w-.02,y,v),p(-.17,y,v),out);board(p(.19,y,v),p(w+.02,y,v),out)}else if(v>0&&y>E&&y<E+.3){board(p(-w,y,v),p(-.03,y,v),out);board(p(.035,y,v),p(w,y,v),out)}else board(p(-w*s,y,v),p(w*s,y,v),out)}
  if(y<E-.05)for(const e of [-1,1])board(p(e*W,y,e*L),p(e*W,y,-e*L),[c*e,0,-q*e])}
 b.hue=undefined
 // The door, set back a hand, with a bar of wood across it, and under the ridge a triangle that somebody painted red.
 b.quad(green,p(-.17,.01,L-.005),p(.19,.01,L-.005),p(.19,.71,L-.005),p(-.17,.71,L-.005));b.bar(wood,p(-.16,.20,L+.012),p(.18,.24,L+.012),.02,.05);b.bar(wood,p(-.16,.55,L+.012),p(.18,.52,L+.012),.02,.05)
 b.tri(red,p(-.13,1.22,L+.05),p(.13,1.22,L+.05),p(0,1.52,L+.05))
 const puff=(P:P3,z:number)=>{const m=6,w=r()*6.3,k=[.75+.4*r(),.85+.3*r()],o=(i:number,q:number,y:number):P3=>{const a=w+i*2*Math.PI/m;return [P[0]+z*q*k[i%2]*cos(a),P[1]+z*y,P[2]+z*q*k[i%2]*sin(a)]};for(let i=0;i<m;i++){b.tri(wool,o(i+1,.75,.55),o(i,.75,.55),o(0,.2,.80));b.quad(wool,o(i+1,1,-.1),o(i,1,-.1),o(i,.75,.55),o(i+1,.75,.55));b.quad(wool,o(i+1,.6,-.7),o(i,.6,-.7),o(i,1,-.1),o(i+1,1,-.1))}}
 // ---- The roof: rows of boards, each over the one below; their lower edges were sawn by eye, and rime was sprayed over them from above
 const n=low?4:8,m=low?1:7,ue=W+O,ye=H-slope*ue
 for(const e of [-1,1]){const R=(t:number,v:number,o:number):P3=>{const u=ue*(1-t);return p(e*(u+o*.89),ye+(H+.03-ye)*t+o*.46,v)}
  for(let i=0;i<n;i++){const wave=r()*6.3,g=.86+.22*r(),t0=(k:number)=>(i-.10+(low?0:.16*sin(k*1.9+wave)+.10*sin(k*4.3+wave*2)))/n
   for(let j=0;j<m;j++){const v0=-D+2*D*j/m,v1=-D+2*D*(j+1)/m,a=max(-.01,t0(j)),d=max(-.01,t0(j+1)),t1=(i+1.02)/n,white=.35+.65*r()
    const f=(k:number):P3=>[g*(1+.16*k),g*(1+.34*k),g*(1+.66*k)],lo=f(white*.25),hi=f(white),A=R(a,v0,.045),B=R(d,v1,.045),C=R(t1,v1,.012),G=R(t1,v0,.012)
    const face=(P:P3,Q:P3,S:P3,x:P3,y:P3,z:P3)=>e>0?b.tri(roof,Q,P,S,undefined,undefined,undefined,undefined,[y,x,z]):b.tri(roof,P,Q,S,undefined,undefined,undefined,undefined,[x,y,z])
    face(A,B,C,lo,lo,hi);face(A,C,G,lo,hi,hi);b.hue=[.34,.27,.21];b.leaf(roof,R(a,v0,.0),R(d,v1,.0),B,A);b.hue=undefined}}
  b.leaf(dark,R(0,-D,-.005),R(0,D,-.005),R(1,D,-.005),R(1,-D,-.005))
  // Wadding along the gable: a roll on the edge and rags that hang from it, no two of one length.
  for(const v of [-D,D]){const k=low?3:13,s=v>0?1:-1;b.pipe(wool,Array.from({length:k+1},(_,i)=>{const P=R(i/k,v,.045+(low?0:.022*r()));return [P[0],P[1]+.012*r(),P[2]] as P3}),.030,low?4:6,.026)
   if(!low)for(let i=0;i<90;i++){const t=(i+2*r())/91,P=R(t,v+s*(.055*r()-.03),.030+.040*r());puff(P,.012+.034*r()**1.6)}
   if(!low)for(let i=0;i<22;i++){const t=(i+.5)/22,l=.05+.15*r()**1.5*(1.1-.5*t),w=.028+.02*r(),P=R(t,v+s*.028,.02),Q:P3=[P[0]+.02*(r()-.5),P[1]-l,P[2]+.02*(r()-.5)],a=R(t-w,v+s*.024,.0),d=R(t+w,v+s*.024,.0);b.tri(wool,a,d,Q);b.tri(wool,d,a,Q)}}}
 b.pipe(wool,[p(0,H+.055,-D),p(.01,H+.07,-.2),p(-.01,H+.052,.3),p(0,H+.06,D)],.045,low?4:6,.05)
 // The stove pipe, black, with a knee in it.
 b.pipe(paint('steel',0x15161a),[p(.20,H-.55,.05),p(.23,H+.02,.04),p(.27,H+.14,.03),p(.52,H+.40,.0)],.032,low?5:9,.032,true)
 // ---- Tinsel: strands from the eaves to the turf, thick where two garlands meet
 if(!low)for(let i=0;i<150;i++){const v=L-.02-.62*r()**1.3,y0=.52+.34*r(),u0=ue-.06+.10*(r()-.5),y1=.02+.34*r()**2.2;let P=p(u0,y0,v),w=.020+.022*r();const k=5,gl=.55+.9*r();b.hue=[gl,gl*(.8+.3*r()),gl*.9]
  for(let j=1;j<=k;j++){const y=y0+(y1-y0)*j/k,Q=p(u0+.10*(r()-.45)+.10*sin(j),y,v+.09*(r()-.5)),a=r()*3.1,d:P3=[w*cos(a),.01*(r()-.5),w*sin(a)];b.leaf(red,[P[0]-d[0],P[1],P[2]-d[2]],[P[0]+d[0],P[1]+d[1],P[2]+d[2]],[Q[0]+d[2],Q[1]+d[1],Q[2]-d[0]],[Q[0]-d[2],Q[1],Q[2]+d[0]]);P=Q}}
 b.hue=undefined
 // On the turf before the door lies more of the wadding, trodden at its edge, with a basket on it.
 {const k=low?7:17,o=(i:number,t:number):P3=>{const a=i*2*Math.PI/k,e=t*(1+.14*sin(a*3+1)+.10*sin(a*5));return p(-.12+.52*e*cos(a),.022*(1-t*t)+.012,L+.30+.21*e*sin(a))};for(let i=0;i<k;i++){b.tri(wool,o(0,0),o(i+1,.6),o(i,.6));b.quad(wool,o(i,1),o(i,.6),o(i+1,.6),o(i+1,1))}if(!low)for(let i=0;i<34;i++){const P=o(i*k/34,.35+.62*r());puff([P[0],P[1]-.012,P[2]],.03+.045*r())}}
 b.turn(paint('timber',0x6d4a2c),...(():[number,number]=>{const P=p(-.30,0,L+.30);return [P[0],P[2]]})(),[[.055,.11],[.085,.24],[.078,.24],[.05,.14]],low?6:12)
 for(let i=0;i<(low?2:6);i++){const a=i*1.05,P=p(-.30+(i?.045*cos(a):0),0,L+.30+(i?.045*sin(a):0));b.turn(red,P[0],P[2],[[0,.205],[.024,.215],[.032,.24],[.024,.265],[0,.275]],low?5:8)}
 // Two small trees sawn out of board on a stake.
 for(const [u,v,k] of [[-.98,.55,.62],[-1.05,-.2,.50]] as const){const w=(y:number)=>(.17*(1-y)+.02)*k*1.5;for(let i=0;i<4;i++){const y=.12+.2*i;for(const o of [-1,1]){const A=p(u-w(y),y*k*1.35,v),B=p(u+w(y),y*k*1.35,v),C=p(u,(y+.36)*k*1.35,v);o>0?b.tri(red,A,B,C):b.tri(red,B,A,C)}}b.bar(red,p(u,0,v),p(u,k*.5,v),.02,.02)}
}
