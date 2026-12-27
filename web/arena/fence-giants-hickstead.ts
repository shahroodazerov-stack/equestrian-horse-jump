// Hickstead: somebody very large has been for a walk on the Downs and has left his boots at the
// fence. On the other side stands his lunch.
import {gilt,iron,M,painted,type Craft,type P2,type P3} from './fences-craft'
import {boards,cos,max,min,PI,sin,type Job} from './fences-parts'
import {carve,lumps,reachOf,rough,smooth,soft,strapOn,type Clay} from './fence-giants-carve'
import {dice,tuft} from './fence-giants-stone'
const rubber=M('glaze',0x33452c,{rough:.42,wear:.35}),sole=M('rust',0x23261f,{rough:.95,wear:.8}),mud=M('soil',0x7d6a4c,{rough:1,wear:0}),lining=M('canvas',0xcbb98f,{rough:.95,wear:.6}),buckle=M('zinc',0xb9bdbb,{rough:.35,metal:.9,wear:.7}),strapping=M('canvas',0x2c3a26,{rough:.6,wear:.5}),wicker=M('wicker',0xb98d50,{rough:.8,wear:.4}),rim=M('reed',0xa87c42,{rough:.8,wear:.3}),leather=M('canvas',0x6a3a1c,{rough:.55,wear:.6}),glass=M('glaze',0x16301c,{rough:.06,wear:0}),foil=gilt({rough:.38,wear:.35}),paper=M('canvas',0xe6dcbf,{rough:.85,wear:.3}),ink=painted(0x2a2118,{rough:.8,wear:.3}),deck=M('wood',0x8d7a5c,{rough:.95,wear:.8}),chalk=M('plaster',0xe9e6da,{rough:1,wear:.5}),red=M('canvas',0x8f2420,{rough:.95,wear:.2}),navy=M('canvas',0x20304a,{rough:.95,wear:.2}),cream=M('canvas',0xe5dcc3,{rough:.95,wear:.2})
// One boot, toe to +x, standing on 0.
function boot(j:Job,x:number,z:number,ry:number,lean:number,tall:number,slump:number){
 const {k}=j;k.in(x,.05,z,()=>{
  const L=lumps([{a:[0,.16,0],b:[.01,.36,0],r:.118,q:.122,flat:.86},{a:[.01,.36,0],b:[.0,tall,slump*.4],r:.122,q:.165,k:.08,flat:.94},{a:[.03,.20,0],b:[.30,.105,0],r:.120,q:.098,k:.09,flat:1},{a:[.30,.105,0],b:[.405,.092,.006],r:.104,q:.090,k:.05,flat:1},{a:[-.055,.14,0],r:.095,k:.05}])
  // Creases at the ankle, where the leg has bent ten thousand times.
  const f:Clay=(X,Y,Z)=>{const w=soft(.20,.30,Y)*soft(.56,.42,Y),c=.010*w*sin((Y+.35*X)*74+3*sin(Z*9+X*5));let v=L(X,Y,Z)+c+.0016*rough(X,Y,Z)+.012*slump*soft(tall*.62,tall*.80,Y)*sin(Y*38+X*6);
   const y=Y-tall+.02+.05*X+.012*sin(Math.atan2(Z,X)*2);v=max(v,y);const o=Math.hypot(X-.0,(Z-slump*.4*((Y-.36)/(tall-.36)))/.94)-(.122+.043*(Y-.36)/(tall-.36))+.037;if(!k.low)v=max(v,-max(o,tall*.70-Y));return max(v,.034-Y)}
  // Mud up to where the puddle came to.
  const line=(X:number,Z:number)=>.115+.035*sin(X*13+1)+.022*sin(Z*21+X*29)
  carve(k,rubber,f,[-.20,.02,-.24+min(0,slump*.4)],[.52,tall+.05,.24+max(0,slump*.4)],.0215,{size:.8,part:{m:mud,at:(X,Y,Z)=>Y<line(X,Z)||rough(X*1.4+3,Y*1.4,Z*1.4)>.62&&Y<.42},shade:(X,Y,Z)=>(1-.30*soft(.35,.1,Y))*(.95+.07*rough(X*.4,Y*.3,Z*.4))*(L(X,Y,Z)<-.013?.45:1)})
  // The sole is cut like a tractor tyre and has a farm in it.
  const out=smooth([[-.150,0],[-.135,.085],[-.02,.100],[.10,.088],[.24,.112],[.40,.112],[.498,.050],[.510,-.010],[.480,-.072],[.38,-.108],[.24,-.108],[.10,-.086],[-.02,-.100],[-.135,-.085],[-.150,0]],k.low?1:4).slice(0,-1);k.in(0,.022,0,()=>k.cut(sole,out.map(([a,b]):P2=>[a,-b]),0,.044,{b:.006}),{rx:-PI/2});if(!k.low)for(let i=0;i<11;i++){const X=-.11+.056*i;if(i===4)continue;for(const s of [-1,1])k.box(sole,X,-.010,s*.082,.030,.032,.060,{b:.004,ry:s*.35})}
  // A strap at the side, over a gusset that lets the calf breathe.
  k.in(0,0,0,()=>{const y=tall-.16,on=(a:number,Y:number,o:number):P3=>{const u:P3=[cos(a),0,sin(a)],q=reachOf(f,[0,Y,slump*.4*((Y-.36)/(tall-.36))],u,.3);return [u[0]*(q+o),Y,u[2]*(q+o)+slump*.4*((Y-.36)/(tall-.36))]};void on;if(!k.low)k.skin(strapping,10,1,(u,v)=>{const a=.9+1.5*u,r=.122+.043*(y-.36)/(tall-.36)+.008;return [r*cos(a),y+(v-.5)*.036+.02*u,slump*.4*((y-.36)/(tall-.36))+r*.94*sin(a)]},{t:.005});if(!k.low)k.in(.03,y+.012,(.122+.043*(y-.36)/(tall-.36)+.012)*.94+slump*.4*((y-.36)/(tall-.36)),()=>{k.bar(buckle,[[-.026,-.026],[.026,-.026],[.026,.026],[-.026,.026]],0,.007,.006,true);k.rod(buckle,[-.026,0,.002],[.026,.0,.006],.003,.003,5)})})
  k.turn(lining,[[.122,tall-.10],[.09,tall*.70],[0,tall*.68]],0,0,slump*.36,{n:k.low?8:20,s:[1,1,.94]})
 },{ry,rz:lean})}
const pallet=({k}:Job,a:number,b:number,d:number)=>{for(const z of [-d*.75,d*.75])k.box(deck,(a+b)/2,.018,z,b-a,.036,.09,{b:.003});for(let i=0;i<(k.low?3:7);i++)k.box(deck,a+.05+(b-a-.10)*i/(k.low?2:6),.044,0,.098,.018,2*d,{b:.002,ry:.02*(dice(i,2)-.5)})}
export function boots(j:Job){
 const {k,H}=j,t=min(1.62,H-.30);pallet(j,.285,1.235,.36);boot(j,.475,-.165,.10,.035,t,0);boot(j,.690,.165,-.22,-.025,t-.05,.10)
 // His stick stands in one of them, and what fell off lies about.
 k.in(.690,.80,.150,()=>{const m=M('bark',0x7a4a2a,{rough:.6});k.rod(m,[0,0,0],[.10,H-.42,.02],.021,.018,k.low?5:9);k.bar(m,smooth([[.10,H-.42],[.115,H-.33],[.165,H-.28],[.215,H-.32],[.215,H-.40]],k.low?1:4),.02,.038,0)},{});for(let i=0;i<(k.low?3:16);i++)k.ball(i%4?mud:chalk,.33+.88*dice(i,1),.056+.012*dice(i,4),.62*(dice(i,2)-.5),[.020+.025*dice(i,3),.011+.010*dice(i,5),.022],6)
 for(const [x,z,s] of [[.34,.35,.17],[.95,.37,.16],[.60,-.37,.18],[.92,-.34,.14]] as const)tuft(j,x,z,s)
}
// Willow, over and under, the uprights showing through.
function basket(k:Craft,x:number,y:number,z:number,a:number,b:number,h:number){
 const rows=k.low?1:Math.round(h/.030),round=(t:number):P3=>{const u=((t%1)+1)%1*4,i=Math.floor(u),f=u-i,q=[[-1,1],[1,1],[1,-1],[-1,-1]][i],e=[[1,0],[0,-1],[-1,0],[0,1]][i];return [q[0]*a+e[0]*2*a*f,0,q[1]*b+e[1]*2*b*f]};k.in(x,y,z,()=>{k.box(wicker,0,h/2,0,2*a-.03,h,2*b-.03,{b:.01});for(let r=0;r<rows&&!k.low;r++){const n=56;k.skin(r%5===4?rim:wicker,n,3,(u,v)=>{const p=round(u),s=(r%2?1:-1)*.0075*sin(u*n*PI*.5),l=Math.hypot(p[0],p[2]),g=2*PI*v;return [p[0]+(p[0]/l)*(s+.013*cos(g)),(r+.5)*h/rows+.0145*sin(g),p[2]+(p[2]/l)*(s+.013*cos(g))]},{t:0,back:false,scale:[4*(a+b),.05]})}
  for(const Y of [.01,h])for(let i=0;i<4;i++){const p=round(i/4),q=round((i+.9999)/4);k.rod(rim,[p[0],Y,p[2]],[q[0],Y,q[2]],.021,.021,k.low?5:9)}},{})}
export function lunch(j:Job){
 const {k,H}=j,c=.745;pallet(j,.29,1.235,.37);basket(k,c,.055,0,.40,.27,.50)
 // The lid is up, held by a strap; straps hang in front of it. A rug in the colours of no regiment.
 k.in(c,.575,-.27,()=>{basketLid(k);if(!k.low)for(const x of [-.2,.2])k.box(leather,x,.23,.030,.045,.44,.008,{b:.002})},{rx:-.26});for(const x of [-.21,.21]){k.box(leather,c+x,.40,.292,.046,.26,.008,{b:.002});k.box(buckle,c+x,.33,.298,.060,.045,.008,{b:.002})}for(const s of [-1,1])k.rod(leather,[c+s*.385,.56,.10],[c+s*.385,.85,-.335],.006,.006,5)
 const n=k.low?4:16;for(let s=0;s<n;s++){const col=[red,red,navy,red,cream,red,navy,navy][s%8];k.skin(col,1,k.low?5:14,(u,v)=>{const X=c-.10+.44*(s+u)/n,t=v*.78,y=t<.20?.590+.012*sin(X*30+t*9):.590-(t-.20)*.92,Z=t<.20?.10+t:.302+.030*sin(X*24+t*5)+.010;return [X,max(.06,y),Z]},{t:.006,scale:[.03,.8]})}
 // A bottle that would do for the whole village, half a pork pie as big as a drum, two napkins.
 const y=.30,S=min(1.05,(H+.66-y)/1.98),p=smooth([[0,0],[.120,.0],[.152,.02],[.158,.08],[.158,.66],[.150,.76],[.095,.92],[.058,1.04],[.050,1.20],[.050,1.30]],k.low?1:4),m=k.low?12:32;k.in(c-.165+.0,y,-.03,()=>{k.turn(glass,p,0,0,0,{n:m});k.turn(foil,smooth([[.0600,1.03],[.056,1.12],[.0545,1.26],[.064,1.275],[.064,1.31],[.056,1.33],[.066,1.36],[.066,1.42],[.045,1.455],[0,1.46]],k.low?1:3),0,0,0,{n:m});k.skin(paper,k.low?5:16,k.low?1:3,(u,v)=>{const a=-.95+1.9*u;return [.1595*sin(a),.30+.30*v,.1595*cos(a)]},{t:.0012,back:false});if(!k.low){for(const [Y,w] of [[.545,.9],[.36,1.1],[.335,.7]] as const)k.skin(ink,10,1,(u,v)=>{const a=(u-.5)*w;return [.1606*sin(a),Y+(v-.5)*.012,.1606*cos(a)]},{t:0,back:false});k.in(0,.455,0,()=>{for(let i=0;i<7;i++){const a=(i-3)*.17;k.in(.1612*sin(a),0,.1612*cos(a),()=>k.ball(ink,0,0,0,[.010,.024+.008*(i%2),.002],7),{ry:a,rz:.3})}})}},{s:[1,S,1],rz:-.075,ry:.2});k.turn(M('soil',0xb5803f,{rough:.8}),smooth([[0,0],[.175,0],[.185,.02],[.180,.14],[.192,.155],[.186,.175],[.12,.200],[0,.206]],k.low?1:3),c+.20,.52,-.02,{n:m});k.ball(M('soil',0x8d5a26,{rough:.8}),c+.20,.73,-.02,[.034,.014,.034],8);boards
 for(const [x,z,s] of [[.40,.38,.16],[.98,-.36,.17],[.55,-.38,.15]] as const)tuft(j,x,z,s);void iron
}
const basketLid=(k:Craft)=>{k.box(wicker,0,.25,0,.80,.50,.040,{b:.012});for(const y of [0,.50])k.rod(rim,[-.40,y,0],[.40,y,0],.021,.021,k.low?5:9);for(const x of [-.40,.40])k.rod(rim,[x,0,0],[x,.50,0],.021,.021,k.low?5:9);if(!k.low)for(let r=0;r<16;r++)k.skin(wicker,44,3,(u,v)=>[-.395+.79*u,.02+.031*(r+.0)+.0145*sin(2*PI*v),.022+(r%2?1:-1)*.0065*sin(u*22*PI)+.012*cos(2*PI*v)],{t:0,back:false,scale:[.8,.05]})}
