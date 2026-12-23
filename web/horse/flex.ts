// How a working muscle shows. For each of the 24 numbers in muscles.ts this file knows a
// place on the standing horse and draws it in the vertex shader: the skin over the belly
// of the muscle rises along its normal, with a crown that is nearly flat and an edge that
// falls away within a few centimetres, and the normal leans with the slope, or nobody
// would see it. What shakes is carried as a whole. Skin, short hair and the leather that
// lies on it go through the same function (swell in glsl, and the same in numbers for
// tests), so a strap neither sinks in nor floats. Under saddle, pad and girth nothing moves.
import {groups,shakeAt,size,type Group,type Shake} from './muscles'

// Middle ahead and up, half length and half width, turn in degrees from straight ahead,
// height in millimetres when it works as hard as it can, and the way it faces: ahead, up, out.
type Lobe=readonly [Group,number,number,number,number,number,number,number,number,number]
export const lobes:readonly Lobe[]=[
 // before and behind the spine of the blade, and the long muscle from the jaw to the arm
 ['shoulder',.665,1.385,.150,.044,-47,8,.25,0,1],
 ['shoulder',.560,1.350,.140,.050,-45,7,0,.1,1],
 ['shoulder',.835,1.515,.200,.044,62,9,.45,-.2,1],
 // long head to the point of the elbow, side head across the upper arm, front of the forearm
 ['triceps',.478,1.215,.150,.066,-76,12,0,0,1],
 ['triceps',.575,1.128,.105,.046,30,10,0,0,1],
 ['triceps',.628,.890,.110,.026,88,4,.5,0,1],
 ['breast',.800,1.190,.085,.062,84,12,1,-.1,.4],
 ['breast',.735,1.095,.070,.045,60,8,.7,-.3,.7],
 // splenius along the upper half, the fan before the withers
 ['neck',.830,1.755,.220,.062,44,9,0,.1,1],
 ['neck',.600,1.585,.120,.046,40,7,0,.3,1],
 ['loin',-.480,1.515,.150,.062,4,10,0,.8,.8],
 ['croup',-.640,1.475,.170,.088,-34,12,-.1,.6,1],
 ['croup',-.735,1.360,.090,.060,-62,7,-.2,.2,1],
 // the tight sheet from the hip to the stifle, and the four-headed muscle over the knee-cap
 ['thigh',-.505,1.285,.140,.046,-70,7,.3,0,1],
 ['thigh',-.585,1.120,.130,.066,-78,11,.3,0,1],
 ['thigh',-.690,.815,.090,.030,56,4,.4,0,1],
 // two long bellies down the back of the quarter and the calf that ends in the hock
 ['ham',-.800,1.225,.200,.060,87,11,-.3,0,1],
 ['ham',-.908,1.200,.170,.038,96,12,-1,0,.6],
 ['ham',-.725,1.040,.090,.060,40,7,-.1,0,1],
 ['ham',-.780,.790,.085,.026,60,5,-.6,0,1]
]
// Where flesh hangs loose: middle, how far it reaches ahead and up. A shake above nought
// lifts it, that of bellySide pushes it to the right of the horse.
const loose:readonly [Shake,number,number,number,number,-1|0|1][]=[
 ['quartersLeft',-.80,1.13,.17,.26,-1],['quartersRight',-.80,1.13,.17,.26,1],
 ['armLeft',.575,1.15,.12,.15,-1],['armRight',.575,1.15,.12,.15,1],
 ['throat',1.00,1.66,.10,.13,0],['breast',.80,1.20,.10,.16,0]
]
const f=(n:number)=>{const s=n.toFixed(5).replace(/0+$/,'');return s==='-0.'?'0.':s}
const axes=([,x,y,long,wide,turn]:Lobe)=>{const a=turn*Math.PI/180;return {x,y,a:[Math.cos(a)/long,Math.sin(a)/long],b:[-Math.sin(a)/wide,Math.cos(a)/wide]}}
const lobe=(l:Lobe)=>{
 const {x,y,a,b}=axes(l),n=Math.hypot(l[7],l[8],l[9]),k=2*groups.indexOf(l[0])
 return `  lobe_(R,vec2(${f(x)},${f(y)}),vec4(${[...a,...b].map(f).join()}),mix(muscleWork[${k}],muscleWork[${k+1}],right),${f(l[6]*.001)},dot(N,vec3(${f(l[7]/n)},${f(l[8]/n)},${f(l[9]/n)}*out_)));\n`
}
// swell(R,N) before the skin is bent. R is the place on the standing horse. Then flexMove is
// the way this point goes, flexN the normal it has there and flexAt how hard it works here.
// Leather asks with N nought: it goes outwards with what lies under it.
export const swell=`
 uniform float muscleWork[${size}];vec3 flexMove,flexN;float flexAt,flexUp;vec2 flexSlope;
 void lobe_(vec3 R,vec2 c,vec4 ax,float work,float high,float faces){
  vec2 d=R.xy-c,q=vec2(dot(d,ax.xy),dot(d,ax.zw));float e=dot(q,q);if(e>7.||work<=0.)return;
  // Round the belly the skin is drawn in by a millimetre or two.
  float on=work*smoothstep(-.15,.45,faces),g=exp(-.75*e*e),moat=.3*exp(-1.2*e);
  flexUp+=high*on*(g-moat*e*e);flexSlope-=high*on*(3.*e*g+moat*(4.*e-2.4*e*e))*(q.x*ax.xy+q.y*ax.zw);flexAt+=on*exp(-.42*e);}
 float loose_(vec3 R,vec2 c,vec2 r){vec2 q=(R.xy-c)/r;return exp(-dot(q,q));}
 void swell(vec3 R,vec3 N){
  flexUp=flexAt=0.;flexSlope=vec2(0.);flexMove=vec3(0.);flexN=N;
  float out_=R.z<0.?-1.:1.,right=step(0.,R.z);bool leather=dot(N,N)<.1;if(leather)N=normalize(vec3(.7*smoothstep(.66,.84,R.x),0.,out_*(1.-.6*smoothstep(.72,.86,R.x))));
  // The saddle and its pad, and the girth under the breast.
  float free=max(smoothstep(.415,.475,R.x),max(smoothstep(-.365,-.43,R.x),smoothstep(1.05,1.0,R.y)*smoothstep(.20,.10,R.x)));
  if(free<=0.)return;
  if(R.x>.38){
${lobes.filter(l=>l[1]>0).map(lobe).join('')}  }else if(R.x<-.3){
${lobes.filter(l=>l[1]<0).map(lobe).join('')}  }
  // The groove along the middle of the breast stays.
  float mid=R.x>.38?smoothstep(.004,.045,abs(R.z)):1.;flexUp*=free*mid;flexSlope*=free*mid;flexAt=min(1.,flexAt*free);
  flexMove=N*flexUp;
  vec3 s=vec3(flexSlope,0.);flexN=leather?flexN:normalize(N-s+N*dot(N,s));
  float belly=smoothstep(1.17,.96,R.y)*smoothstep(-.56,-.34,R.x)*smoothstep(.30,.12,R.x)*(1.-smoothstep(-.34,-.46,R.x)*smoothstep(.08,.15,abs(R.z)));
  flexMove.yz+=belly*vec2(muscleWork[${shakeAt('bellyUp')}],muscleWork[${shakeAt('bellySide')}]);
  flexMove.y+=free*(${loose.map(([k,x,y,a,b,side])=>`muscleWork[${shakeAt(k)}]*loose_(R,vec2(${f(x)},${f(y)}),vec2(${f(a)},${f(b)}))${side?side<0?'*(1.-right)':'*right':''}`).join('\n   +')});
 }`
const step=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The same swelling in numbers, in metres, at a place of the side of the horse that faces out.
export function swelling(work:ArrayLike<number>,x:number,y:number,right:boolean){
 let up=0
 for(const l of lobes){
  if(l[1]>0?x<=.38:x>=-.3)continue
  const {x:cx,y:cy,a,b}=axes(l),dx=x-cx,dy=y-cy,e=(dx*a[0]+dy*a[1])**2+(dx*b[0]+dy*b[1])**2
  if(e<=7)up+=l[6]*.001*work[2*groups.indexOf(l[0])+ +right]*(Math.exp(-.75*e*e)-.3*e*e*Math.exp(-1.2*e))
 }
 return up*Math.max(step(.415,.475,x),step(-.365,-.43,x),step(1.05,1,y)*step(.2,.1,x))
}
