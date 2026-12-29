// How a working muscle shows. For each of the 25 numbers in muscles.ts this file knows a
// place on the standing horse and draws it in the vertex shader: the skin over the belly
// of the muscle rises along its normal and the normal leans with the slope, or nobody would
// see it. One muscle is one broad form that runs out softly: several small ones with a rim
// round each looked like a quilt and left a dent in the shape of a ring on the croup. What shakes is carried as a whole. Skin, short hair and the leather that
// lies on it go through the same function (swell in glsl, and the same in numbers for
// tests), so a strap neither sinks in nor floats. Under saddle, pad and girth nothing moves.
import {groups,shakeAt,size,type Group,type Shake} from './muscles'

// Middle ahead and up, half length and half width, turn in degrees from straight ahead,
// height in millimetres when it works as hard as it can, and the way it faces: ahead, up, out.
type Lobe=readonly [Group,number,number,number,number,number,number,number,number,number]
export const lobes:readonly Lobe[]=[
 // the blade with all that lies on it, and the long muscle from the jaw to the arm
 ['shoulder',.620,1.370,.205,.105,-46,13,.2,.05,1],
 // the upper end of the blade, before the cloth: whoever looks down between his hands sees it come up on one side and then on the other,
 // by as much as the trunk sinks between the two blades
 ['shoulder',.575,1.520,.150,.092,-52,24,.1,.45,1],
 ['shoulder',.835,1.555,.245,.074,58,9,.45,-.2,1],
 // from the back of the blade to the point of the elbow, and the front of the forearm
 ['triceps',.505,1.195,.175,.098,-68,12,0,0,1],
 ['triceps',.630,.890,.130,.044,88,3.5,.5,0,1],
 ['breast',.785,1.155,.130,.098,76,11,1,-.15,.6],
 // splenius along the upper half of the neck
 // From the saddle one looks down on it: there it is a long swell left and right of the crest. It ends above the rein, which would vanish in it.
 ['neck',.775,1.765,.285,.062,42,15,0,.25,1],
 // and the upper edge of it, a hand under the band of the mane, where the light from above runs along it
 ['neck',.735,1.812,.250,.058,44,19,-.2,.7,1],
 ['loin',-.450,1.520,.150,.080,4,8,0,.8,.8],
 ['croup',-.690,1.435,.215,.140,-42,12,-.1,.45,1],
 // from the hip down to the knee-cap, and the front of the gaskin
 ['thigh',-.560,1.165,.210,.092,-76,10,.3,0,1],
 ['thigh',-.690,.815,.105,.046,56,3.5,.4,0,1],
 // down the back of the quarter as one, and the calf that ends in the hock
 ['ham',-.850,1.205,.215,.088,86,8,-.55,0,1],
 ['ham',-.780,.790,.105,.042,60,4.5,-.6,0,1]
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
  vec2 d=R.xy-c,q=vec2(dot(d,ax.xy),dot(d,ax.zw));float e=dot(q,q);if(e>6.||work<=0.)return;
  float on=work*smoothstep(-.25,.60,faces),g=exp(-1.15*e);
  flexUp+=high*on*g;flexSlope-=high*on*2.3*g*(q.x*ax.xy+q.y*ax.zw);flexAt+=on*exp(-.6*e);}
 // Slack flesh does not only go up and down as a whole: a shiver runs over it, with crests a hand apart.
 // A muscle that is hard at that moment lets none through.
 void shiver_(vec3 R,vec2 c,vec2 r,float shake,vec2 way){
  vec2 d=R.xy-c,q=d/r;float e=dot(q,q);if(e>5.||shake==0.)return;
  float g=.62*shake*exp(-e)*(1.-.75*min(1.,flexAt)),a=dot(d,way);flexUp+=g*sin(a);flexSlope+=g*cos(a)*way;}
 float loose_(vec3 R,vec2 c,vec2 r){vec2 q=(R.xy-c)/r;return exp(-dot(q,q));}
 void swell(vec3 R,vec3 N){
  flexUp=flexAt=0.;flexSlope=vec2(0.);flexMove=vec3(0.);flexN=N;
  float out_=R.z<0.?-1.:1.,right=step(0.,R.z);bool leather=dot(N,N)<.1;if(leather)N=normalize(vec3(.7*smoothstep(.66,.84,R.x),0.,out_*(1.-.6*smoothstep(.72,.86,R.x))));
  // The saddle and its pad, and the girth under the breast.
  float free=max(smoothstep(.415,.475,R.x),max(smoothstep(-.365,-.43,R.x),smoothstep(1.05,1.0,R.y)*smoothstep(.20,.10,R.x)));
  if(free<=0.)return;
  if(R.x>.38){
${lobes.filter(l=>l[1]>0).map(lobe).join('')}   // On the neck, which one looks down on from the saddle, the light tells more of it than the outline does.
   flexSlope*=1.+.8*smoothstep(1.42,1.62,R.y);
  }else if(R.x<-.3){
${lobes.filter(l=>l[1]<0).map(lobe).join('')}  }
  if(R.x<-.5)shiver_(R,vec2(-.80,1.20),vec2(.19,.24),mix(muscleWork[${shakeAt('quartersLeft')}],muscleWork[${shakeAt('quartersRight')}],right),vec2(26.,68.));
  else if(R.x>.38&&R.x<.9)shiver_(R,vec2(.56,1.19),vec2(.16,.17),mix(muscleWork[${shakeAt('armLeft')}],muscleWork[${shakeAt('armRight')}],right),vec2(-30.,66.));
  // Where the neck comes up before the withers its skin lies in folds, across it, and smooths out as he reaches.
  if(R.x>.44&&R.x<.80&&R.y>1.42){vec2 d=R.xy-vec2(.600,1.620);float a=dot(d,vec2(.72,.69)),b=dot(d,vec2(-.69,.72)),
    g=muscleWork[${shakeAt('fold')}]*exp(-a*a/.0062-b*b/.0110)*smoothstep(.012,.050,abs(R.z)),w=a*150.+9.*b*b/.02+1.3*sin(b*23.+right*2.1);
   flexUp+=.35*g*sin(w);flexSlope+=g*cos(w)*150.*vec2(.72,.69);} // mostly light: as high as they look they made waves in his outline
  // The groove along the middle of the breast stays, and so does the crest: the plaits lie on it and do not rise with a muscle.
  float crest_=smoothstep(1.45,1.62,R.y),mid=R.x>.38?smoothstep(.004+.029*crest_,.045+.023*crest_,abs(R.z)):1.;flexUp*=free*mid;flexSlope*=free*mid;flexAt=min(1.,flexAt*free);
  flexMove=N*flexUp;
  vec3 s=vec3(flexSlope,0.);flexN=leather?flexN:normalize(N-s+N*dot(N,s));
  float belly=smoothstep(1.17,.96,R.y)*smoothstep(-.56,-.34,R.x)*smoothstep(.30,.12,R.x)*(1.-smoothstep(-.34,-.46,R.x)*smoothstep(.08,.15,abs(R.z)));
  flexMove.yz+=belly*vec2(muscleWork[${shakeAt('bellyUp')}],muscleWork[${shakeAt('bellySide')}]);
  flexMove.y+=free*(${loose.map(([k,x,y,a,b,side])=>`muscleWork[${shakeAt(k)}]*loose_(R,vec2(${f(x)},${f(y)}),vec2(${f(a)},${f(b)}))${side?side<0?'*(1.-right)':'*right':''}`).join('\n   +')});
 }`
const step=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// How far a place of the neck and shoulder rises in metres for each group of muscles that works as hard as it can: for what lies on the coat
// and is not drawn with it, such as a rein. In front of the saddle only.
export function rises(x:number,y:number,z:number){
 const on=groups.map(()=>0),crest=step(1.45,1.62,y),mid=step(.004+.029*crest,.045+.023*crest,Math.abs(z))*step(.415,.475,x)
 for(const l of lobes){
  if(l[1]<=0)continue
  const {x:cx,y:cy,a,b}=axes(l),dx=x-cx,dy=y-cy,e=(dx*a[0]+dy*a[1])**2+(dx*b[0]+dy*b[1])**2
  if(e<=6)on[groups.indexOf(l[0])]+=l[6]*.001*mid*Math.exp(-1.15*e)
 }
 return on
}
// The same swelling in numbers, in metres, at a place of the side of the horse that faces out.
export function swelling(work:ArrayLike<number>,x:number,y:number,right:boolean){
 let up=0
 for(const l of lobes){
  if(l[1]>0?x<=.38:x>=-.3)continue
  const {x:cx,y:cy,a,b}=axes(l),dx=x-cx,dy=y-cy,e=(dx*a[0]+dy*a[1])**2+(dx*b[0]+dy*b[1])**2
  if(e<=6)up+=l[6]*.001*work[2*groups.indexOf(l[0])+ +right]*Math.exp(-1.15*e)
 }
 return up*Math.max(step(.415,.475,x),step(-.365,-.43,x),step(1.05,1,y)*step(.2,.1,x))
}
