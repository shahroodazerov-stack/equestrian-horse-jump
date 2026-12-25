// Norfolk: knots. Thousands stand packed on the edge of the tide. When he comes they rise as one, beginning at the
// end that is nearest to him, wheel over the sea, pour across the ride in a rope just above his head, and then turn
// ahead of him for as long as he is on the beach.
// Knots do not turn like a wheel with spokes. Each flies the same bend at its own moment, so that whoever was in front
// is at the side after it. Here: one path, on which every bird has its own delay, and a sheet of birds that is carried
// along it without turning, folds, twists and gets thin in places. The dark ropes and veils are that sheet seen edgeways.
// All of it is a sum of the seconds since the cue. `place` is the same sum as in the shader, for the few places where the
// game has to know where they are.
import * as T from 'three'
import {rand} from '../../mesh'
import {noise,type Relief} from '../../wild-relief'
import {tide} from '../../../content/country'
import {cue,type Moment,type Plan,type Stage} from './cue'

const start=703,seen=[470,1345] as const
// Seconds, x and v and height over the tide of the middle of the flock. After `ring` it goes round.
const line:readonly (readonly [number,number,number,number])[]=[
 [0,1847,1857,0],[.5,1847,1857,0],[1,1849,1858.3,1.2],[2,1860,1864,4.6],[3,1875,1872,7.6],[4,1892,1879,9.8],[5,1908,1882,11],[6,1922,1880,11.4],[7,1930,1871,10.8],[8,1928,1858,10],
 [9,1923,1844,9.8],[10,1923,1829,12.5],[11,1932,1817,16.5],[12,1949,1811,19],[13,1969,1811,20],[15,2012,1815,20],[17,2054,1821,19.5],[19,2094,1829,19],[21,2131,1840,18.5],[23,2166,1853,18.5],
 [25,2201,1868,19],[27,2235,1883,20],[29,2266,1895,21],[31,2295,1901,22]]
const ring=31,round=27,pace=.25,first=ring/pace,many=first+round/pace
export function flightLine(){
 const at=new Float32Array(4*many)
 for(let i=0;i<many;i++){
  const t=i*pace;let p:number[]
  if(t<ring){let k=0;while(k<line.length-2&&line[k+1][0]<=t)k++
   // Through the marks without a corner.
   const a=line[Math.max(0,k-1)],b=line[k],c=line[k+1],d=line[Math.min(line.length-1,k+2)],f=(t-b[0])/(c[0]-b[0]),w=c[0]-b[0]
   p=[1,2,3].map(j=>{const m=k?(c[j]-a[j])/(c[0]-a[0])*w:0,n=d===c?(c[j]-b[j]):(d[j]-b[j])/(d[0]-b[0])*w,g=f*f,h=g*f;return (2*h-3*g+1)*b[j]+(h-2*g+f)*m+(3*g-2*h)*c[j]+(h-g)*n})}
  else{const w=(t-ring)/round*4*Math.PI,r=1+.24*Math.sin(w/2);p=[2304+46*r*Math.sin(w),1935-34*r*Math.cos(w),22+4*Math.sin(w)+3*Math.sin(w/2)]}
  at.set([p[0],p[2],-p[1],0],4*i)
 }
 return at
}
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
const keyed=(k:readonly (readonly [number,number])[],u:number)=>{let i=0;while(i<k.length-2&&k[i+1][0]<=u)i++;return k[i][1]+(k[i+1][1]-k[i][1])*ease((u-k[i][0])/(k[i+1][0]-k[i][0]))}
// How the sheet is formed at each second: half its size along and across, how thick, how deep it folds, how far it is
// twisted, how narrow its necks are, how long the flock is drawn out (seconds of delay), which way it lies, how strong the waves.
const forms={
 along:[[1.5,18],[4.5,14.5],[8,4],[11,4],[17,17],[28,27]],across:[[1.5,12],[4.5,11.5],[8,7.5],[11,8],[17,13],[28,19]],thick:[[1.5,2],[4.5,3],[8,1.7],[11,1.8],[17,2.4],[28,3]],
 fold:[[.8,.6],[4.5,3.4],[8,.9],[10.5,1],[16,3.6],[28,5]],twist:[[1.5,.15],[4.5,.6],[8,.10],[10.5,.2],[16,.6],[28,.75]],neck:[[1.5,.1],[4.5,.35],[7.5,.45],[11,.5],[18,.55],[28,.5]],
 late:[[.8,1.2],[4,.55],[4.6,.6],[8.6,2],[10.5,2],[17,1.1],[28,.8]],lie:[[.6,0],[4.6,1.5708],[10,1.5708],[15,3.1416]],wave:[[1,0],[2.5,1],[6.5,1],[8.3,.35],[11,.35],[14,1]]
} satisfies Record<string,readonly (readonly [number,number])[]>
export type Form={u:number,a:number,b:number,h:number,f:number,tw:number,nk:number,l:number,cs:number,sn:number,w:number,hole:number,part:number}
export function formAt(t:number,o={} as Form):Form{
 const u=t-1.2,k=forms,far=Math.max(0,u-29),lie=keyed(k.lie,u)+.11*far
 o.u=u;o.a=keyed(k.along,u);o.b=keyed(k.across,u);o.h=keyed(k.thick,u);o.f=keyed(k.fold,u);o.tw=keyed(k.twist,u);o.nk=keyed(k.neck,u);o.w=keyed(k.wave,u)
 o.l=keyed(k.late,u)+.55*ease(far/6)*Math.sin(far*.37);o.cs=Math.cos(lie);o.sn=Math.sin(lie)
 // A hole opens in the middle and closes again, as when a peregrine goes through. Later they part and join.
 o.hole=u<3||u>6.4&&u<22?0:u<7?10*ease((u-3)/1.4)*ease((6.4-u)/1.5):13*ease((Math.sin((u-22)*.42)-.45)/.45)
 o.part=u<16?0:ease((Math.sin((u-16)*.31+.4)-.2)/.7);return o
}
const bump=(p:number,w:number)=>p<w?Math.sin(p/w*Math.PI)**2:0,fract=(x:number)=>x-Math.floor(x)
// One bird: its place in the sheet (a along, b across, c through it), luck, and where it stands.
export type Knot=readonly [a:number,b:number,c:number,luck:number,x:number,y:number,z:number,turn:number]
export function place(at:Float32Array,q:Knot,m:Form,out:T.Vector3){
 const [a,b,c,luck]=q,s=Math.max(0,m.u-m.l*a-.34*luck),k=s/pace,i=Math.floor(k),f=k-i,g=(j:number)=>4*(j<0?0:j<first?j:first+(j-first)%(many-first))
 const w=[(1-f)**3/6,(3*f*f*f-6*f*f+4)/6,(-3*f*f*f+3*f*f+3*f+1)/6,f*f*f/6];out.set(0,0,0);for(let j=0;j<4;j++){const n=g(i-1+j);out.x+=w[j]*at[n];out.y+=w[j]*at[n+1];out.z+=w[j]*at[n+2]}
 const free=ease(s/3.4),th=m.tw*Math.sin(1.7*a+.55*m.u),nk=1-m.nk*(.5+.5*Math.sin(2.4*a+.6*m.u+1)),B=b*m.b*nk
 let A=a*m.a+m.part*24*ease((a+.35)/.5)-m.part*10,X=B*Math.cos(th),Y=B*Math.sin(th)+c*m.h*(.55+.45*nk)+m.f*(.6*Math.sin(2.6*a+.9*b+1.1*m.u)+.4*Math.sin(3.1*b-1.3*a-.8*m.u))
 const r=A*A+X*X+1e-3,h=Math.sqrt(1+m.hole*m.hole*Math.exp(-r/420)/r);A*=h;X*=h
 const p1=fract(m.u*.23-.17*a-.05*b),p2=fract(m.u*.171+.06*a-.15*b+.4);A+=m.w*2.2*(p1<.12?Math.sin(p1/.12*2*Math.PI):0);Y-=m.w*(1.3*bump(p1,.12)+.9*bump(p2,.13))
 const dx=A*m.cs-X*m.sn,dv=A*m.sn+X*m.cs;out.x+=q[4]-at[0]+(dx-q[4]+at[0])*free;out.y+=q[5]-at[1]+(Y-q[5]+at[1])*free;out.z+=q[6]-at[2]+(-dv-q[6]+at[2])*free
 // Nobody flies lower than this over the beach. It is a cushion and not a wall.
 const low=7.4*ease((s-3)/4);if(low>0){const e=(low-out.y)/1.1;out.y+=1.1*(e>30?e:Math.log(1+Math.exp(e)))}
 return out
}
const flying=`uniform highp sampler2D line_,who_;uniform vec4 form_,shape_,lie_;uniform float u_;uniform vec2 gap_;attribute float one;
 float ease_(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
 float bump_(float p,float w){return p<w?pow(sin(p/w*3.14159265),2.):0.;}
 vec3 spot_(int j){return texelFetch(line_,ivec2(j<0?0:j<${first}?j:${first}+(j-${first})%${many-first},0),0).xyz;}
 // How long a bird has been in the air. form_: along, across, thick, fold. shape_: twist, neck, delay, waves. lie_: the way it lies, the hole, the gap.
 float gone_(vec4 q,float u){return max(0.,u-shape_.z*q.x-.34*q.w);}
 vec3 place_(vec4 q,vec4 home,float u){
  float s=gone_(q,u),k=s/${pace},f=fract(k);int i=int(floor(k));vec3 o=spot_(i-1)*pow(1.-f,3.)/6.+spot_(i)*(3.*f*f*f-6.*f*f+4.)/6.+spot_(i+1)*(-3.*f*f*f+3.*f*f+3.*f+1.)/6.+spot_(i+2)*f*f*f/6.;
  float a=q.x,b=q.y,th=shape_.x*sin(1.7*a+.55*u),nk=1.-shape_.y*(.5+.5*sin(2.4*a+.6*u+1.)),B=b*form_.y*nk;
  float A=a*form_.x+lie_.w*24.*ease_((a+.35)/.5)-lie_.w*10.,X=B*cos(th),Y=B*sin(th)+q.z*form_.z*(.55+.45*nk)+form_.w*(.6*sin(2.6*a+.9*b+1.1*u)+.4*sin(3.1*b-1.3*a-.8*u));
  float r=A*A+X*X+1e-3,h=sqrt(1.+lie_.z*lie_.z*exp(-r/420.)/r);A*=h;X*=h;
  float p1=fract(u*.23-.17*a-.05*b),p2=fract(u*.171+.06*a-.15*b+.4);A+=shape_.w*2.2*(p1<.12?sin(p1/.12*6.2831853):0.);Y-=shape_.w*(1.3*bump_(p1,.12)+.9*bump_(p2,.13));
  vec3 base=home.xyz-spot_(0);o+=mix(base,vec3(A*lie_.x-X*lie_.y,Y,-A*lie_.y-X*lie_.x),ease_(s/3.4));
  float low=7.4*ease_((s-3.)/4.),e=(low-o.y)/1.1;if(low>0.)o.y+=1.1*(e>30.?e:log(1.+exp(e)));
  // Each has its own small ways.
  o+=smoothstep(1.,4.,s)*.35*vec3(sin(u*1.9+q.w*61.),sin(u*2.3+q.w*97.),sin(u*1.7+q.w*37.));return o;}
 // The roll that runs through them as a wave: one shows him the backs, the next the white of the bellies.
 float roll_(vec4 q,float u){float x=u*.23-.17*q.x-.05*q.y+.02*(q.w-.5),y=u*.171+.06*q.x-.15*q.y+.4;return shape_.w*(1.5*bump_(fract(x),.12)*(mod(floor(x),2.)<1.?1.:-1.)-1.35*bump_(fract(y),.13));}
`
type V3=[number,number,number]
// A knot of one metre across the wings, looking to +x. part: 0 body, 1 wing, 2 bill and legs. For a wing the second number runs
// from the shoulder to the tip and the third from the front to the back. rest: where the point lies when the bird stands.
function knot(fine:boolean){
 const P:number[]=[],N:number[]=[],R:number[]=[],K:number[]=[],I:number[]=[]
 const put=(p:V3,n:V3,part:number,w=0,c=0,rest:V3=p)=>{P.push(...p);N.push(...n);K.push(part,w,c);R.push(...rest);return P.length/3-1}
 if(fine){
  const rows:[number,number,number,number][]=[[-.235,.012,.006,.020],[-.16,.002,.030,.038],[-.05,-.008,.062,.060],[.05,-.006,.070,.064],[.135,.012,.047,.044],[.195,.028,.038,.034],[.232,.026,.013,.012]],n=5
  rows.forEach(([x,y,h,w],j)=>{for(let i=0;i<n;i++){const a=i/n*6.28319,s=Math.sin(a),c=Math.cos(a);put([x,y+h*c,w*s],[(j-3)*.12,c,s],0)}if(j)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}})
  // A straight bill, not longer than the head, and the legs.
  const b=put([.225,.034,0],[0,1,0],2),c=put([.222,.018,.006],[0,0,1],2),d=put([.222,.018,-.006],[0,0,-1],2),e=put([.305,.014,0],[1,0,0],2);I.push(b,c,e,c,d,e,d,b,e)
  for(const s of [-1,1]){const y=-.05,a=put([-.05,y,s*.026],[1,0,0],2,0,0,[.005,y,s*.026]),b=put([-.05,y,s*.026+.012],[1,0,0],2,0,0,[.005,y,s*.026+.012]),c=put([-.24,-.022,s*.018],[1,0,0],2,0,0,[.012,-.172,s*.030]);I.push(a,b,c)}
  // The short tail, fanned.
  const t=put([-.20,.014,0],[0,1,0],0),u=[-.055,-.02,.02,.055].map(z=>put([-.315+Math.abs(z)*.35,.014,z],[0,1,0],0,0,0,[-.300,.004,z*.5]));for(let i=0;i<3;i++)I.push(t,u[i],u[i+1])
 }else{
  // Far away: one leaf seen from above and one seen from the side, but lit like a round body.
  const a=put([.29,.018,0],[.9,.3,0],0),b=put([-.30,.012,0],[-.6,.5,0],0),l=put([.03,-.004,-.066],[0,.15,-1],0),r=put([.03,-.004,.066],[0,.15,1],0),t=put([.05,.070,0],[0,1,0],0),u=put([.03,-.078,0],[0,-1,0],0);I.push(a,l,b,a,b,r,a,t,b,a,b,u)
 }
 // Pointed wings with the wrist far forward.
 const cut=fine?[[0,.085,-.075],[.20,.110,-.066],[.42,.118,-.052],[.70,.040,-.062],[1,-.115,-.130]]:[[0,.095,-.110],[.42,.135,-.060],[1,-.115,-.130]]
 for(const s of [1,-1]){
  const from=P.length/3,m=fine?3:2
  cut.forEach(([w,f,b],j)=>{for(let k=0;k<m;k++){const c=k/(m-1),x=f+(b-f)*c;put([x,.030+(fine&&k===1?.012*(1-w):0),s*(.03+.47*w)],[0,1,0],1,w*s||s*1e-4,c,
   // Folded along the flank, tips crossed over the tail.
   fine?[.085-.33*w-.03*c,.052-.050*c*(1-.6*w)-.030*w,s*(.054*(1-.75*w)+.010-.012*(c===1?0:1)*(1-w))]:[.03-.10*w,.03-.06*c,s*.05])}
   if(j)for(let k=0;k<m-1;k++){const a=from+(j-1)*m+k,d=a+m;if(!fine){const o=j===1?a+1:from+1;s>0?I.push(a,o,d):I.push(a,d,o);continue}s>0?I.push(a,a+1,d,a+1,d+1,d):I.push(a,d,a+1,a+1,d,d+1)}})
 }
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('rest',new T.Float32BufferAttribute(R,3));g.setAttribute('part',new T.Float32BufferAttribute(K,3));g.setIndex(I);return g
}
// Where they stand: packed on the wet edge of the tide, straight ahead of him, with ragged edges and gaps. The band
// follows the water, from sand that has just come free to where it reaches up to their bellies.
export function roost(r:Relief,n:number):Knot[]{
 const q=rand(20261),out:Knot[]=[];let tries=0
 while(out.length<n&&tries++<n*60){
  const w=q()*6.28319,e=Math.sqrt(q()),stray=q()<.05?1.2:1,a=e*Math.cos(w)*stray,b=e*Math.sin(w)*stray,x=1847+24*a,v=1857+15*b,wet=r.height(x,v)-tide
  if(wet>.42+.2*q()||wet<-.10-.07*q()||noise(x*.17+3,v*.23)<.26+.24*e*e)continue
  const h=wet+tide,c=(q()+q()+q()-1.5)/1.5
  // They face into the wind, and that comes from the sea.
  out.push([a,b,c,q(),x,Math.max(h,tide-.07),-v,1.83+(q()-.5)*1.1])
 }
 // Side by side in small patches, so that one middle speaks for all of a patch.
 const cell=(k:Knot)=>Math.floor((k[0]+1.3)*7)*100+Math.floor((k[1]+1.3)*3.1)*10+Math.floor((k[2]+1)*1.5)
 return out.sort((a,b)=>cell(a)-cell(b))
}
export const flockSize=(low:boolean)=>low?600:5400
const patch=25,closest=5
function raise({root,r,way,sun,key,sky,clock,low}:Stage):Moment{
 const all=roost(r,flockSize(low)),n=all.length,wide=Math.ceil(n/100),data=new Float32Array(4*200*wide),at=flightLine(),since=cue(start),form=formAt(-9)
 all.forEach((k,i)=>{const o=4*(2*(i%100)+200*Math.floor(i/100));data.set(k.slice(0,4),o);data.set(k.slice(4),o+4)})
 const sheet=(d:Float32Array,w:number,h:number)=>{const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t}
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),line_:{value:sheet(at,many,1)},who_:{value:sheet(data,200,wide)},form_:{value:new T.Vector4()},shape_:{value:new T.Vector4()},lie_:{value:new T.Vector4()},gap_:{value:new T.Vector2()},u_:{value:-9},clock,sun:{value:sun},key:{value:key},fill:{value:sky}}
 const own=(name:string,g:T.InstancedBufferGeometry,many_:number)=>{const a=new T.InstancedBufferAttribute(new Float32Array(many_).map((_,i)=>i),1);a.setUsage(T.DynamicDrawUsage);g.setAttribute('one',a);g.instanceCount=0;void name;return a}
 const light=`uniform vec3 sun,key;uniform float fill;
  vec3 lit_(vec3 n,vec3 tone,float thin){float d=dot(n,sun);vec3 beach=vec3(.40,.35,.28)*(key*max(0.,sun.y)*.42+fill*.5);
   return tone*.3183*(key*(max(0.,d)+thin*max(0.,-d))+fill*vec3(.93,1.,1.10)*(.5+.5*n.y)*1.05+beach*(.5-.5*n.y));}`
 const bird=(fine:boolean)=>{const m=new T.ShaderMaterial({name:fine?'Knots near him':'Knots',fog:true,side:T.DoubleSide,uniforms,
  vertexShader:`${flying}
   attribute vec3 rest,part;uniform float clock;varying vec3 tone_,under_,n_;varying vec2 wing_;varying float own_;
   #include <common>
   #include <fog_pars_vertex>
   void main(){
    ivec2 at=ivec2(int(one)%100*2,int(one)/100);vec4 q=texelFetch(who_,at,0),home=texelFetch(who_,at+ivec2(1,0),0);float s=gone_(q,u_),luck=q.w,open=smoothstep(0.,.28,s);
    vec3 c=place_(q,home,u_),fwd=vec3(cos(home.w),0.,-sin(home.w)),up=vec3(0.,1.,0.);
    if(s>0.){vec3 a=place_(q,home,u_-.15),b=place_(q,home,u_+.15),go=b-a;fwd=normalize(mix(fwd,normalize(go+fwd*.02),smoothstep(0.,.7,s)));up=normalize(vec3(0.,9.8,0.)+(a+b-2.*c)/.0225*vec3(1.,.4,1.)*smoothstep(.4,1.6,s));}
    vec3 side=normalize(cross(fwd,up));up=cross(side,fwd);float w=roll_(q,u_)*smoothstep(1.5,3.5,s),cr=cos(w),sr=sin(w);vec3 s2=side*cr+up*sr;up=up*cr-side*sr;side=s2;
    float d=distance(c,cameraPosition),size=.56*(.93+.14*luck)*(1.+.70*smoothstep(15.,190.,d)${low?'+.12':''});
    // Eight to ten beats a second, now and then a short glide while they come round.
    float beat=clock*(53.+8.*luck)+luck*40.,power=1.-.75*smoothstep(.80,.95,sin(u_*.9+luck*5.+q.x*2.)),flap=(.78*sin(beat)+.10)*power+.12,hand=.62*sin(beat-1.)*power;
    vec3 p=position,n=normal;if(part.x>.5&&part.x<1.5){float W=abs(part.y),z=sign(part.y),i=min(W,.42)*.47,o=max(0.,W-.42)*.47,f=flap,g=flap+hand;
     p.z=z*(.03+i*cos(f)+o*cos(g));p.y+=i*sin(f)+o*sin(g);p.x-=(1.-cos(g))*o*.5;float t=W>.42?g:f;n=vec3(.10-.22*part.z,cos(t),-z*sin(t));}
    p=mix(rest,p,open);if(part.x>.5&&part.x<1.5)n=mix(vec3(.05,.45,sign(part.y)),n,open);
    // At rest they stand on their legs, look up and peck. The nearest stretch before they go.
    float idle=1.-open,k=clock*(.6+.5*luck)+luck*60.,peck=idle*smoothstep(.55,.9,sin(k))*(.55+.2*sin(k*11.))*smoothstep(-1.,-6.,u_),lift=idle*(.215-.05*peck);p.yz*=1.+idle*(part.x>1.5?0.:.42);p.y+=lift;
    float tilt=idle*(.40-peck*1.2)+open*.14*exp(-s);float ct=cos(tilt),st=sin(tilt);p.xy=vec2(p.x*ct-p.y*st,p.x*st+p.y*ct);n.xy=vec2(n.x*ct-n.y*st,n.x*st+n.y*ct);
    vec3 w_=c+size*(fwd*p.x+up*p.y+side*p.z);n_=normalize(fwd*n.x+up*n.y+side*n.z);own_=part.x;wing_=part.x>.5&&part.x<1.5?vec2(abs(part.y),part.z):vec2(-1.,position.x);
    // Winter dress: grey above, white below and under the wing, with a dark hand and a pale rump.
    float below=smoothstep(.35,-.35,normal.y+(position.x>.14?.25:0.));vec3 back=vec3(.088,.084,.079)*(.82+.36*fract(luck*7.3)),belly=vec3(.62,.61,.585);
    tone_=part.x>1.5?vec3(.040,.042,.034):part.x>.5?back*mix(1.,.34,smoothstep(.45,.95,abs(part.y))):mix(position.x<-.15?vec3(.42,.41,.40):back,belly,below);under_=part.x>.5?mix(vec3(.48,.47,.455),vec3(.15,.145,.14),smoothstep(.55,1.,abs(part.y))):tone_;if(part.x>1.5)under_=tone_;
    vec4 mvPosition=viewMatrix*vec4(w_,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`varying vec3 tone_,under_,n_;varying vec2 wing_;varying float own_;${light}
   #include <common>
   #include <fog_pars_fragment>
   void main(){vec3 n=normalize(n_),c=tone_;float thin=0.;
    if(own_>.5&&own_<1.5){thin=.16;if(!gl_FrontFacing){n=-n;c=under_;}${fine?`
     float w=wing_.x,k=wing_.y;if(gl_FrontFacing){c*=.84+.32*smoothstep(.2,.8,abs(fract(k*3.+w*1.3)-.5)*2.);c=mix(c,vec3(.55),smoothstep(.09,.03,abs(k-.60-.10*w))*smoothstep(.12,.3,w)*smoothstep(.95,.75,w));}else c*=.90+.14*smoothstep(.2,.8,abs(fract(w*9.)-.5)*2.);`:`c=gl_FrontFacing?mix(c,vec3(.40),.35*smoothstep(.45,.9,wing_.y)):c;`}}
    ${fine?`else if(own_<.5){float x=wing_.y;c*=.90+.20*sin(x*190.+n.z*5.)*step(x,.12)*step(.2,c.r*-1.+.5);c=mix(c,vec3(.02),smoothstep(.016,.006,length(vec2(x-.205,(n.y-.25)*.05)))*step(.5,abs(n.z)));}`:''}
    gl_FragColor=vec4(lit_(n,c,thin),1.);
    #include <fog_fragment>
    #include <colorspace_fragment>
   }`});m.userData.emitter=true;return m}
 const mesh=(name:string,g:T.BufferGeometry,m:T.Material)=>{const o=new T.Mesh(g,m);o.name=name;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;root.add(o);return o}
 const farG=knot(false),farI=own('far',farG,n),far=mesh('Knots',farG,bird(false)),nearG=low?undefined:knot(true),nearI=nearG&&own('near',nearG,closest*patch),near=nearG&&mesh('Knots near him',nearG,bird(true))
 // Their shadows run over the sand. The ground under them is a small map of heights.
 const X0=1770,Z0=-1905,W=96,H=48,step=2.6,ground=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)ground[j*W+i]=r.height(X0+i*step,-(Z0+j*step))
 const floor=new T.DataTexture(ground,W,H,T.RedFormat,T.FloatType);floor.needsUpdate=true
 const quad=new T.InstancedBufferGeometry();quad.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));quad.setIndex([0,2,1,1,2,3]);const shades=low?150:2500,sI=own('shade',quad,shades);for(let i=0;i<shades;i++)sI.setX(i,Math.floor((i+.5)*n/shades))
 const dark=new T.ShaderMaterial({name:'Shadows of the knots',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{...uniforms,floor_:{value:floor}},
  vertexShader:`${flying}
   uniform highp sampler2D floor_;uniform float clock;uniform vec3 sun;varying vec2 p_;varying float soft_,dark_,wing_;
   float h_(vec2 p){vec2 k=clamp((p-vec2(${X0}.,${Z0}.))/${step},vec2(0.),vec2(${W-2}.,${H-2}.)),f=fract(k);ivec2 i=ivec2(k);return mix(mix(texelFetch(floor_,i,0).r,texelFetch(floor_,i+ivec2(1,0),0).r,f.x),mix(texelFetch(floor_,i+ivec2(0,1),0).r,texelFetch(floor_,i+1,0).r,f.x),f.y);}
   void main(){ivec2 at=ivec2(int(one)%100*2,int(one)/100);vec4 q=texelFetch(who_,at,0),home=texelFetch(who_,at+ivec2(1,0),0);float s=gone_(q,u_);vec3 c=place_(q,home,u_),b=place_(q,home,u_+.12),f=normalize(vec3(b.x-c.x,0.,b.z-c.z)+vec3(1e-4,0.,0.));
    vec3 g=c;for(int i=0;i<3;i++){float t=(c.y-h_(g.xz))/max(.12,sun.y);g=c-sun*t;}float y=h_(g.xz);vec2 e=(g.xz-vec2(${X0}.,${Z0}.))/${step},m=vec2(${W}.,${H}.);
    float high=(c.y-y)/max(.12,sun.y),in_=step(1.,e.x)*step(1.,e.y)*step(e.x,m.x-3.)*step(e.y,m.y-3.);soft_=.03+high*.0052;dark_=in_*smoothstep(.2,.9,s)*smoothstep(-.75,-.25,y)*smoothstep(95.,60.,distance(g,cameraPosition))*.62*min(1.,.16/(.05+soft_));wing_=.5+.5*sin(clock*(53.+8.*q.w)+q.w*40.);
    p_=position.xz*.42;vec3 w=vec3(g.x,max(y,${tide.toFixed(2)})+.02,g.z)+f*p_.x+vec3(-f.z,0.,f.x)*p_.y;float dx=h_(w.xz)-y;w.y+=dx;gl_Position=dark_<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_;varying float soft_,dark_,wing_;void main(){float z=abs(p_.y),span=mix(.20,.27,wing_),e=soft_;float body=smoothstep(e,-e,length(p_*vec2(.30,1.))-.034),w=smoothstep(e,-e,abs(p_.x-.03+.30*max(0.,z-.11))-.045*(1.-z/span*.7))*smoothstep(e,-e,z-span);float a=dark_*max(body,w);if(a<.004)discard;gl_FragColor=vec4(0.,0.,0.,a);}`})
 dark.userData.emitter=true;const shade=mesh('Shadows of the knots',quad,dark);shade.renderOrder=3
 const eye=new T.Vector3(1e9,0,0),spot=new T.Vector3(),cells=Math.ceil(n/patch),d=new Float32Array(cells),chosen:number[]=[];let warm=3,on=false,was='-'
 const moment:Moment={name:'murmuration',from:seen[0],to:seen[1],at:new T.Vector3(...at.subarray(0,3) as unknown as V3),level:0,
  step(t){
   const s=since(t,way);formAt(Math.max(-9,s),form);on=way.at>seen[0]&&way.at<seen[1]
   uniforms.u_.value=form.u;uniforms.form_.value.set(form.a,form.b,form.h,form.f);uniforms.shape_.value.set(form.tw,form.nk,form.l,form.w);uniforms.lie_.value.set(form.cs,form.sn,form.hole,form.part)
   place(at,[0,0,0,.5,at[0],at[1],at[2],0],form,moment.at);const p=way.at,away=ease((p-seen[0])/50)*ease((seen[1]-p)/70);moment.level=on?away*(s<=0?.22:Math.min(1,.35+s*.4))*Math.min(1,.35+45/Math.max(45,moment.at.distanceTo(eye.x>1e8?moment.at:eye))):0
  },
  roam(e){
   eye.copy(e)
   // Drawn once with nothing in it, before the start, so that everything is on the card when they are needed.
   if(warm>0){warm--;was='-';far.visible=shade.visible=true;if(near)near.visible=true;farG.instanceCount=quad.instanceCount=0;if(nearG)nearG.instanceCount=0;if(!on)return}
   far.visible=on;shade.visible=on&&form.u>-1&&form.u<19;quad.instanceCount=shade.visible?shades:0;if(near)near.visible=false;if(!on)return
   if(!nearG||!nearI||!near){farG.instanceCount=n;return}
   // The nearest patches get a bird with feathers, all others one of eight triangles.
   chosen.length=0;for(let i=0;i<cells;i++){d[i]=place(at,all[Math.min(n-1,i*patch+12)],form,spot).distanceToSquared(e);if(d[i]<44*44)chosen.push(i)}
   chosen.sort((a,b)=>d[a]-d[b]);if(chosen.length>closest)chosen.length=closest;chosen.sort((a,b)=>a-b);const now=chosen.join()
   if(now!==was){was=now;let f=0,k=0,j=0;for(let i=0;i<cells;i++){const own=chosen[j]===i;if(own)j++;for(let m=i*patch;m<Math.min(n,(i+1)*patch);m++)if(own)nearI.setX(k++,m);else farI.setX(f++,m)}
    farI.needsUpdate=nearI.needsUpdate=true;farG.instanceCount=f;nearG.instanceCount=k}
   near.visible=nearG.instanceCount>0
  }}
 far.visible=shade.visible=false;if(near)near.visible=false
 return moment
}
export const murmuration:Plan={
 // Nothing may be built or planted where they stand.
 claim:(r,keep)=>{for(let x=1826;x<=1870;x+=11)for(let v=1846;v<=1868;v+=11)if(r.height(x,v)>tide-.3)keep.push({x,v,r:8})},
 raise
}
