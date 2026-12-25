// The ridden line through a landscape. Hundreds of horses have gone before:
// their shoes have cut the soil, turf stands a hand's breadth higher at both
// sides, loose stones lie about, and after rain water stands in the prints.
// How deep and how wet it is comes from content/going.ts, so what the eye sees
// is what the hooves will feel.
import * as T from 'three'
import {rand,clip} from '../mesh'
import {goingMap,goingShader} from '../../content/going'
import type {Relief} from '../wild-relief'

// Rain on the ground from 0 (dry) to 1 (soaked), and the horses that have gone
// round so far, and how hard it rains now. Whoever keeps the weather sets it; until then the day is dry.
export const weather={value:new T.Vector3(0,0,0)}
let made:T.DataTexture|undefined
// Prints of shoes on 3.1 metres of soil, tiling: slope in red and green, height
// in blue (untouched soil is .62), crumbs in alpha.
export function treads(){
 if(made)return made
 const n=512,m=n-1,q=rand(2741),px=n/3.1,h=new Float32Array(n*n).fill(.62),crumb=new Float32Array(n*n)
 for(let o=0,cells=6,w=.11;o<6;o++,cells*=2,w*=.80){const v=Array.from({length:cells*cells},q);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y),f=(X-a)*(X-a)*(3-2*(X-a)),g=(Y-b)*(Y-b)*(3-2*(Y-b)),c=(a+1)%cells,e=(b+1)%cells,k=(v[b*cells+a]*(1-f)+v[b*cells+c]*f)*(1-g)+(v[e*cells+a]*(1-f)+v[e*cells+c]*f)*g-.5;h[y*n+x]+=w*k;if(o>3)crumb[y*n+x]+=k}}
 const rough=h.slice()
 for(let i=0;i<460;i++){
  // A shoe is 13 cm long. The toe digs deepest and throws a clod out behind
  // it; the edge crumbles, and later horses tread most of it shut again.
  const cx=q()*n,cy=q()*n,a=q()*6.28,ca=Math.cos(a),sa=Math.sin(a),old=1-i/460*.9,r=px*(.046+.030*q()),deep=(.06+.36*q()*q())*(1.15-.6*old),R=Math.ceil(r*1.9),slip=1+1.5*q()*q(),soft=2.2+5*(1-old),clod=q()*6.28,X0=Math.floor(cx),Y0=Math.floor(cy)
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
   const k=(Y0+y&m)*n+(X0+x&m),torn=(rough[(k*7+i*977)%(n*n)]-.62)*.25+(rough[k]-.62)*3.6,u=(x*ca+y*sa)/r/slip,v=(y*ca-x*sa)/r/.92,d=Math.hypot(u,v)+torn
   if(d<1.1){const in_=clip((1.06-d)*soft),wall=clip((d-.62)*4)*clip((1.02-d)*7)*clip((u+.9)*2);h[k]=h[k]*(1-in_*.86)+in_*.86*(.585-deep*(.62+.38*u)+(rough[k]-.62)*.65)-wall*deep*.22}
   else if(d<1.8)h[k]+=deep*.42*clip((1.8-d)*1.5)*clip((d-1.02)*5)*clip(.5+.8*Math.cos(Math.atan2(v,u)-clod)+torn*2)
  }
 }
 const out=new Uint8Array(4*n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=h[y*n+(x+1&m)]-h[y*n+(x-1&m)],dy=h[(y+1&m)*n+x]-h[(y-1&m)*n+x];out[4*i]=clip(.5+dx*1.3)*255+.5;out[4*i+1]=clip(.5+dy*1.3)*255+.5;out[4*i+2]=clip(h[i])*255;out[4*i+3]=clip(.5+crumb[i]*4)*255}
 const t=new T.DataTexture(out,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return made=t
}
// The four numbers of the footing on a grid of two metres. Away from the route
// nobody rides, so only the strip along it is worked out.
const lies=new WeakMap<Relief,T.DataTexture>()
export function lieMap(r:Relief){
 const old=lies.get(r);if(old)return old
 const {cx,cz,x0,z0}=r,row=new Uint8Array(cx*cz*4),step=2
 for(let j=0;j<cz;j++)for(let i=0;i<cx;i++){
  if(r.near(x0+i*step,-(z0+j*step))>11){row[4*(j*cx+i)+2]=115;continue}
  let e=i;while(e<cx&&r.near(x0+e*step,-(z0+j*step))<=11)e++
  row.set(goingMap(r.c,x0+i*step,z0+j*step,step,e-i,1),4*(j*cx+i));i=e-1
 }
 const t=new T.DataTexture(row,cx,cz,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;lies.set(r,t);return t
}
// ridden: how far the point belongs to the line; out_: unit vector away from
// the line; over: metres beyond its ragged edge (negative inside).
// Long stretches of the ride stay green: a field of horses only wears the turf
// through where the ground is soft. The ground and the blades read the same answer.
export const heldShader=`float heldAt(vec2 q){return smoothstep(.40,.60,noise(q*.058+5.3)*.62+noise(q*.19+3.1)*.38);}
 // A wide mower goes up and down along the line, and the leaves lie the way it went. The bands end where the lane ends.
 float bandAt(vec2 q,float route,float d){float r=route+.35*(noise(q*.19+27.)-.5)+.12*(noise(q*1.3)-.5),l=r/2.15,s=smoothstep(.03,.03+.10+.004*d,abs(fract(l*.5+.27)-.5))*sign(fract(l*.5+.27)-.5);return s*.10*smoothstep(7.4,6.2,r)*(.55+.9*noise(q*.045+3.));}
 // How far the sod is open at this place: below 0 turf, above 0 bare soil, and .3 is about a hand's breadth either way.
 // It is a height, not a threshold: the ground lets the relief of turf and soil fight over the fringe, and the blades thin out over it.
 // churn: how hard the place is used, 0 on a straight in the open, 1 where they take off, land and turn. Only there the sod gives way.
 float tornAt(vec2 q,float route,float mid,float fine_,float keeps,float churn){
  float tear=mix(.5,noise(q*4.7+2.)*.62+noise(q*11.3)*.38,.3+.7*fine_)*.62+noise(q*1.7+13.)*.38,edge=.60+.80*churn+.60*noise(q*.17)+(.45+.55*churn)*(tear-.5)+.20*(mid-.5);
  return min((edge-route)*1.3,(tear+.16*(mid-.5)+.30*smoothstep(edge,.25,route)-.46*heldAt(q)-keeps-.52*(1.-churn))*3.2)+fine_*((noise(q*23.+3.)-.5)*.40+(noise(q*51.)-.5)*.26);
 }
 // One shoe that went through the sod: the soil lies open in a cut as wide as a hoof, deepest at the toe, with standing grass
 // round it. x how far it is open, yz the way out of it where its wall stands.
 vec3 cutAt(vec2 q,float many){vec2 z=q/.34,c=floor(z);if(h2(c+11.5)>many)return vec3(0.);vec2 o=(fract(z)-.5-.36*(vec2(h2(c+3.1),h2(c+5.3))-.5))*.34;float a=6.28*h2(c+1.7),ca=cos(a),sa=sin(a);vec2 e=vec2(o.x*ca+o.y*sa,o.y*ca-o.x*sa);e.y*=1.25;e.x-=.35*e.y*e.y/.06;float r=.044+.020*h2(c+7.),l=length(e)+.034*(noise(q*27.)-.5);return vec3(smoothstep(r*1.25,r*.60,l)*(.55+.45*h2(c+8.8)),o/max(length(o),.01)*smoothstep(r*1.5,r,l)*smoothstep(r*.45,r*.9,l));}`
// How far each land has worn even on the straight: red earth in the forest of Deodoro, the dust of Pratoni.
const worn:Record<string,number>={jungle:.58,lavender:.44,alps:.24,heather:.26,autumn:.16,blossom:.14,bluegrass:.0}
// The tread of the footing map (content/going.ts), the roof of leaves, what the land bears by itself, and soft places some tens
// of metres long where the line shows earth while before and behind it the turf holds.
export const churnShader=(land?:string)=>land&&worn[land]!==undefined?`float churnAt(vec2 q,float tread,float wood){return clamp(${worn[land].toFixed(2)}+${land==='bluegrass'?'.20':'.42'}*smoothstep(.50,.72,noise(q*.027+37.))+smoothstep(.34,.70,tread)+${land==='bluegrass'?'.25':'.38'}*smoothstep(.20,.60,wood),0.,1.);}`:'float churnAt(vec2 q,float tread,float wood){return 1.;}'
// How much wear the turf of a landscape bears before it opens. `bare` stands in wild-lands.ts.
export const keepsAt=(bare:number)=>(.76-.55*bare).toFixed(3)
export const trackShader=(r:Relief,low:boolean)=>`
 uniform sampler2D treadMap,lieMap;uniform vec3 weather;
 ${goingShader(r.c)}
 struct Trod{vec2 lean;float dark,shut,pool,soak,bare_;};
 Trod trodden(vec2 q,vec2 uv,float ridden,vec2 out_,float over,float n1,float d){
  vec4 lie=texture2D(lieMap,uv);vec3 go=goingAt(lie,weather.x,weather.y);float press=clamp(.42+.55*lie.w+1.1*go.y,0.,1.5)*ridden;
  vec4 a=texture2D(treadMap,q/3.1);${low?'float h=a.z;vec2 s=a.xy-.502;':'vec2 q2=vec2(q.x*.743+q.y*.669,q.y*.743-q.x*.669);vec4 b=texture2D(treadMap,q2/4.3+.37);float h=min(a.z,b.z+.06);vec2 s=(a.xy-.502)+(b.xy-.502)*mat2(.743,-.669,.669,.743)*.7;'}
  // Where many have gone lies loose crumb and dust, and here and there one shoe stands clear: never print beside print.
  float clear_=.42+.58*smoothstep(.40,.66,noise(q*.47+33.)*.55+noise(q*1.9+8.)*.45);h=mix(.56+.16*(noise(q*2.7+3.)-.5),h,clear_);s*=clear_;
  Trod o;o.lean=s*vec2(-1.,1.)*4.2*press;o.bare_=smoothstep(.62,.34,h)*min(1.,press*1.1)*.75+(.30+.45*lie.w)*smoothstep(-.1,-.7,over)*smoothstep(.3,.62,n1+.2*lie.w);
  // The line itself is a shallow trough. Turf breaks off along its rim.
  float whole=smoothstep(.34,.62,noise(q*.57+21.)*.7+noise(q*2.3)*.3),lip=smoothstep(-.24,-.02,over)*smoothstep(.22,.03,over)*whole,foot=smoothstep(-.50,-.06,over)*smoothstep(.08,-.06,over)*whole;
  o.lean-=out_*vec2(1.,-1.)*(.05*lip+.10*ridden*smoothstep(-1.4,-.2,over));
  o.shut=mix(1.,.30+1.10*h,min(1.,press))*(1.-.04*foot);o.dark=mix(1.,.52+.74*h,min(1.,press));
  // Rain gathers in the prints first, then joins up in the hollows between.
  float hollow=noise(q*.31+12.)*.6+noise(q*.83+4.)*.4;o.soak=max(go.z,.0);
  o.pool=smoothstep(.0,.07,(o.soak-.45)*1.15-(h-.42)*.55-(hollow-.38)*.95)*step(.02,weather.x)*ridden*(1.-lie.y);
  o.lean*=1.-o.pool;return o;
 }
`
