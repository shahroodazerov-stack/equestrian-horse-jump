// The foot of a tree that a gale tipped over: the flare of the trunk, the roots that broke or tore out, and the cake of
// earth and stones that they lifted. It stands beside the flag, at the end of the trunk of web/nature/fence-bodies.ts.
import * as T from 'three'
import {bump,rock,type Bench} from './fence-bench'
const {sin,cos,PI,max,min,hypot}=Math,V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z),smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
type Skin='bark'|'timber'|'earth'
// A root through these places. It grows thinner all the way and is flat and high where it leaves the trunk.
function strand(b:Bench,skin:Skin,p:T.Vector3[],r0:number,r1:number,light:number,flat=0){
 const c=new T.CatmullRomCurve3(p),long=c.getLength(),fine=r0<.02,side=r0<.035,n=b.low?3:fine?3:side?5:max(6,Math.round(long*12)),m=b.low?4:fine?3:side?5:9,seed=b.r()*40,U=b.r(),V_=b.r(),at=V(0,0,0),t=V(0,0,0),e=V(0,0,0),f=V(0,0,0)
 b.parts[skin].grid(n,m,(i,j)=>{
  const q=i/n,a=j/m*2*PI;c.getPoint(q,at);c.getTangent(q,t);e.set(0,1,0);if(Math.abs(t.y)>.8)e.set(0,0,1);e.cross(t).normalize();f.crossVectors(t,e)
  const R=i===n?.001:(r0+(r1-r0)*q**.7)*(1+(fine?0:.16*bump(seed,q*long*3.1,cos(a)*1.2)+.10*sin(2*a+seed+q*5))),k=1+flat*(1-q)**2
  at.addScaledVector(e,R*cos(a)/k**.5).addScaledVector(f,R*sin(a)*k)
  return [at.x,at.y,at.z,U+j/m*max(1,Math.round(r0*7)),V_+q*long,light*(.86+.22*bump(seed+3,q*long*2,a))]
 })
 return c
}
// x: the end of the trunk. y, z, R: its axis and its half thickness. top: how high earth may stand.
export function tornRoot(b:Bench,x:number,y:number,z:number,R:number,top:number){
 const {r,low,parts,low0}=b,seed=r()*30,up=top-y,down=y-low0+.03,na=low?12:44,nv=low?4:15
 // How far the cake of earth reaches in a direction: bitten where a root let go, never above the top, flat on the ground.
 const reach=(a:number)=>{const q=.60+.075*sin(a*3+seed)+.05*sin(a*5+seed*2)+.03*sin(a*11),c=cos(a);return c>.05?min(q,up/c):c<-.05?min(q*1.08,down/-c):q}
 // From behind the rim, where it is thin and hangs in shreds, round the edge and over the face that was the ground below the tree.
 parts.earth.grid(nv,na,(i,j)=>{
  const v=i/nv,a=-j/na*2*PI,q=reach(a),w=v*PI*.94,s=v<.45?.52+.48*sin(smooth(0,.45,v)*PI/2):max(.05,cos((v-.45)/.55*PI/2))**.72,clod=low||j===na&&false?0:.045*bump(seed,cos(a)*2.2+v*2.6,sin(a)*2.2)+.022*bump(seed+5,cos(a)*7+v*8,sin(a)*7-v*3)
  const X=x+.17-.40*v-.05*sin(w)+clod*.9,k=q*s*(1+clod*.55),Y=min(top,max(low0-.02,y+k*cos(a))),Z=z+k*sin(a)*1.10
  return [X,Y,Z,.5+(Z-z)*.9+X*.4,.5+(Y-y)*.9,(.62+.30*smooth(.2,.9,v)+1.7*clod)*(.8+.2*smooth(-.4,.3,cos(a))),1.06]
 })
 // The flare: ribs of wood that run out of the trunk and become the great roots.
 const n=low?6:11
 for(let i=0;i<n;i++){
  const a=(i+.25+.5*r())/n*2*PI,c=cos(a),s=sin(a),q=reach(a),out=q+(low?.12:.10+.30*r()),lim=(o:number)=>max(low0+.02,min(top-.03,o)),bend=.25*(r()-.5),at=(X:number,k:number,t=0)=>V(X,lim(y+k*cos(a+t)),z+k*sin(a+t)*1.08),thick=.052+.034*r(),snapped=r()<.45
  strand(b,'bark',[at(x+.53,R*.80),at(x+.32,R*.98),at(x+.13,R*1.42),at(x+.045,q*.86,bend*.4),at(x+.02+.10*(r()-.5),out*.98,bend),at(x-.02-.20*r(),out+(snapped?.02:.16*r()),bend*2)],thick*1.25,snapped?thick*.62:thick*.20,.80+.25*r(),.8)
  if(low)continue
  // Side roots that tore out of the soil, and the hair on them.
  for(let m=0;m<2;m++){const t=(r()<.5?-1:1)*(.18+.22*r()),l=.14+.22*r();strand(b,'bark',[at(x+.03,q*.80,bend*.4),at(x-.05,q*.98,bend+t*.5),at(x-.10-.10*r(),q+l*.6,bend+t),V(x-.13-.20*r(),lim(y+(q+l)*cos(a+t*1.3)-.10*r()),z+(q+l)*sin(a+t*1.3))],.021+.009*r(),.004,.8+.3*r())}
  for(let m=0;m<5;m++){const t=a+.9*(r()-.5),k=q*(.55+.45*r()),y0=lim(y+k*cos(t)),z0=z+k*sin(t)*1.08,X=x-.20-.05*r(),l=.07+.18*r();if(y0-l>low0)strand(b,'bark',[V(X+.05,y0,z0),V(X-.05-.05*r(),y0-l*.25,z0+.04*(r()-.5)),V(X-.05-.06*r(),y0-l,z0+.08*(r()-.5))],.0045+.004*r(),.0015,.9+.4*r())}
  void c;void s
 }
 // Two roots that snapped short in the face, and the stones that came up with them.
 for(let i=0;i<(low?3:13);i++){const a=2*PI*r(),k=reach(a)*(.15+.70*r()),d=.022+.040*r()*r(),q=hypot(k)/reach(a);rock(()=>low0-.5,r,true,parts.stone,x-.265+.18*q**3,max(low0+.04,min(top-.06,y+k*cos(a))),z+k*sin(a)*1.08,d,d*(.6+.3*r()),d*(.8+.5*r()),r()*6.3,.62+.35*r(),2.6)}
 // What fell off lies at its foot.
 if(!low)for(let i=0;i<16;i++){const a=r()*2*PI,X=x-.05+.62*cos(a)*r()**.5,Z=z+.75*sin(a),d=.014+.040*r()**2;rock((p,q)=>b.at(p,q),r,true,parts.earth,X,b.at(X,Z)+d*.35,Z,d*1.2,d*.7,d,r()*6.3,.72+.3*r(),2.4)}
}
