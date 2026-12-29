// Birds at rest beside the track: gulls on the wet sand, ducks on the
// water, geese and grouse in the grass. They leave when the horse comes.
import * as T from 'three'
import {shadeFirst} from './cells'
import {rand} from './mesh'
import {riverOf} from '../content/country'
import type {Relief} from './wild-relief'
import type {Perch} from './nature/wayside'
import {windShader,breath} from './nature/wind'
import {surf,surfShader} from './nature/strand'
import {tide} from '../content/country'

type C=[number,number,number]
// Back, belly, head, bill and legs, wing tip, throat band.
// `heavy`: a bill as deep as the face, a beard at the throat and a tail like a wedge.
type Bird={span:number,neck:number,leg:number,plump:number,bill:number,beat:number,speed:number,heavy?:number,coat:[C,C,C,C,C,C]}
const kinds={
 gull:{span:1.35,neck:.10,leg:.10,plump:.94,bill:.075,beat:19,speed:9,coat:[[.33,.35,.37],[.68,.68,.66],[.70,.70,.68],[.55,.36,.05],[.03,.03,.032],[.70,.70,.68]]},
 goose:{span:1.65,neck:.235,leg:.11,plump:1.22,bill:.075,beat:15,speed:10.5,coat:[[.135,.100,.070],[.33,.28,.215],[.018,.018,.020],[.020,.020,.020],[.045,.036,.030],[.018,.018,.020]]},
 mallard:{span:.92,neck:.17,leg:.05,plump:1.34,bill:.105,beat:30,speed:12,coat:[[.20,.175,.150],[.36,.345,.32],[.012,.070,.034],[.36,.27,.035],[.075,.065,.060],[.55,.54,.50]]},
 egret:{span:1.12,neck:.42,leg:.44,plump:.72,bill:.15,beat:14,speed:7,coat:[[.72,.72,.69],[.74,.74,.71],[.74,.74,.71],[.045,.040,.030],[.72,.72,.69],[.74,.74,.71]]},
 // Sanderlings: nearly white, a dark shoulder, a short straight bill, and never still. They run before the edge of every wave.
 sanderling:{span:.40,neck:.075,leg:.10,plump:1.30,bill:.085,beat:44,speed:12,coat:[[.36,.345,.325],[.70,.70,.68],[.60,.59,.57],[.022,.020,.020],[.060,.055,.052],[.70,.70,.68]]},
 grouse:{span:.62,neck:.12,leg:.05,plump:1.62,bill:.045,beat:46,speed:15,coat:[[.115,.042,.022],[.095,.040,.024],[.105,.036,.020],[.04,.035,.03],[.050,.030,.022],[.110,.040,.022]]},
 rook:{span:.94,neck:.12,leg:.11,plump:1.0,bill:.12,beat:18,speed:9,coat:[[.012,.012,.017],[.012,.012,.015],[.012,.012,.018],[.16,.15,.14],[.010,.010,.013],[.012,.012,.016]]},
 // Ravens on the standing stones.
 raven:{span:1.30,neck:.060,leg:.070,plump:1.12,bill:.082,heavy:1,beat:12.5,speed:8.2,coat:[[.013,.013,.019],[.011,.011,.015],[.013,.013,.020],[.020,.019,.020],[.010,.010,.014],[.013,.013,.018]]},
 parakeet:{span:.50,neck:.10,leg:.05,plump:1.0,bill:.055,beat:34,speed:13,coat:[[.035,.240,.035],[.110,.330,.055],[.060,.300,.050],[.42,.36,.25],[.020,.080,.190],[.300,.330,.040]]},
 starling:{span:.40,neck:.09,leg:.09,plump:1.14,bill:.095,beat:42,speed:13,coat:[[.030,.028,.032],[.028,.025,.027],[.024,.024,.032],[.36,.27,.06],[.040,.032,.026],[.028,.028,.036]]},
 hawk:{span:1.28,neck:.055,leg:.05,plump:1.10,bill:.030,beat:13,speed:8.5,coat:[[.125,.072,.040],[.44,.36,.26],[.115,.068,.040],[.42,.31,.05],[.060,.040,.028],[.34,.25,.16]]}
} satisfies Record<string,Bird>
type Rest={kind:keyof typeof kinds,n:number,groups:number,on:'water'|'grass'|'strand'|'wash'|'perch',alarm:number}
const rests:Partial<Record<string,Rest[]>>={
 alps:[{kind:'goose',n:9,groups:3,on:'grass',alarm:27},{kind:'mallard',n:8,groups:2,on:'water',alarm:30},{kind:'starling',n:16,groups:4,on:'grass',alarm:19},{kind:'hawk',n:1,groups:9,on:'perch',alarm:21}],
 jungle:[{kind:'egret',n:5,groups:2,on:'water',alarm:30},{kind:'parakeet',n:14,groups:6,on:'grass',alarm:22}],
 shore:[{kind:'gull',n:17,groups:6,on:'strand',alarm:25},{kind:'sanderling',n:19,groups:7,on:'wash',alarm:15}],
 autumn:[{kind:'mallard',n:9,groups:2,on:'water',alarm:30},{kind:'rook',n:11,groups:5,on:'grass',alarm:26}],
 blossom:[{kind:'egret',n:4,groups:2,on:'water',alarm:32},{kind:'starling',n:15,groups:5,on:'grass',alarm:19}],
 lavender:[{kind:'mallard',n:7,groups:2,on:'water',alarm:29},{kind:'starling',n:18,groups:6,on:'grass',alarm:20}],
 heather:[{kind:'raven',n:8,groups:1,on:'perch',alarm:30},{kind:'grouse',n:7,groups:6,on:'grass',alarm:17},{kind:'mallard',n:7,groups:2,on:'water',alarm:29}],
 bluegrass:[{kind:'goose',n:10,groups:3,on:'grass',alarm:27},{kind:'mallard',n:8,groups:2,on:'water',alarm:30},{kind:'starling',n:16,groups:4,on:'grass',alarm:19}]
}
// Unit wingspan, facing +x, centred on the breast. Wings lie folded or spread.
function shape(b:Bird){
 const at:number[]=[],fold:number[]=[],nor:number[]=[],folded:number[]=[],kind:number[]=[],wing:number[]=[],idx:number[]=[],P=b.plump*.082
 const put=(p:C,n:C,k:number,q?:C,m?:C,w=0)=>{at.push(...p);nor.push(...n);fold.push(...(q??p));folded.push(...(m??n));kind.push(k);wing.push(w);return at.length/3-1}
 // Rings along the body, up the neck and out along the bill.
 // Short necks are thick and sit low between the shoulders.
 const up=b.neck,full=Math.max(0,1-up/.22),R=(k:number)=>P*(k+.30*full),y=(v:number)=>v*(1-.42*full),rows:[number,number,number,number][]=[[-.27,.010,.010,0],[-.22,.004,.45*P,0],[-.13,-.004,.80*P,0],[-.02,-.006,1.05*P,0],[.08,.002,.98*P,0],[.145,.022,.66*P,0],[.175+up*.10,y(.052)+up*.30,R(.42),5],[.187+up*.13,y(.074)+up*.66,R(.33),5],[.200+up*.18,y(.092)+up*.92,R(.36),2],[.230+up*.20,y(.108)+up,R(.42),2],[.266+up*.20,y(.106)+up,R(.31),2],[.284+up*.20,y(.098)+up,.17*P+.05*full*P+(b.heavy??0)*.13*P,3],...(b.heavy?[[.284+up*.20+b.bill*.62,y(.093)+up,.24*P,3] as [number,number,number,number]]:[]),[.286+up*.20+b.bill,y(.090)+up-(b.heavy??0)*.010,.03*P,3]],n=9
 rows.forEach(([x,y,r,k],j)=>{const [a,c]=[rows[Math.max(0,j-1)],rows[Math.min(rows.length-1,j+1)]],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=0;i<n;i++){const w=i/n*6.28319,s=Math.sin(w),u=Math.cos(w);put([x-dy/l*r*u,y+dx/l*r*u*(j<5?.94:1),r*s*(j<5?1.04:.86)],[-dy/l*u,dx/l*u,s],k===0&&u<-.05?1:k)}
  if(j)for(let i=0;i<n;i++){const q=(j-1)*n+i,e=(j-1)*n+(i+1)%n;idx.push(q,e,q+n,e,e+n,q+n)}})
 // A fan of tail feathers.
 {const a=put([-.20,.008,0],[0,1,0],4);let last=-1;for(let i=0;i<=5;i++){const w=(i/5-.5)*.72,long=.19+(b.heavy??0)*(.075-.16*Math.abs(w)),c=put([-.20-long*Math.cos(w),.004,long*Math.sin(w)],[0,1,0],4,[-.20-.20*Math.cos(w*.35),-(b.heavy??0)*(.030+.055*Math.abs(w)),.20*Math.sin(w*.35)]);if(last>=0)idx.push(a,last,c);last=c}}
 for(const s of [1,-1]){
  // Shoulder to tip, front edge and trailing edge.
  const m=9,first=at.length/3;for(let i=0;i<=m;i++){
   const w=i/m,z=.045+.455*w,front=.085+.050*Math.sin(Math.min(1,w*2.1)*1.57)-.125*Math.max(0,w-.45)**1.3*2.0,chord=.175*(1-.34*w)*(w>.92?.45:1),jag=i%2&&w>.5?.030:0,y=.040+.018*Math.sin(w*3.14)
   const X=.095-.33*w**.9,zf=s*(P*.86+.008-.03*w),yf=.030+.020*(1-w)
   for(let k=0;k<3;k++){const q=k/2;put([front-chord*q-(k===2?jag-.01:0),y+.012*(k===1?1:0),s*z],[0,1,0],w>.74?4:0,[X-.025*q,yf+.030-.062*q*(1-.5*w),zf+s*(.012-.010*Math.abs(q-.5)*2)*b.plump],[.05,.45-.5*q,s*.85],w)}
   if(i)for(let k=0;k<2;k++){const a=first+(i-1)*3+k,c=a+1,d=a+3,e=a+4;if(s>0)idx.push(a,d,c,c,d,e);else idx.push(a,c,d,c,e,d)}
  }
  // Legs: under the body at rest, trailing in flight.
  const o=[.02,-.05,s*.030],L=b.leg+.02,r=.0055*Math.max(1,b.leg*4);let base=-1;for(let j=0;j<2;j++)for(let i=0;i<3;i++){const w=i/3*6.283,q:C=[o[0]+r*Math.sin(w),o[1]-j*L,o[2]+r*Math.cos(w)],f:C=[o[0]-.10-j*L,o[1]+.02+r*Math.sin(w),o[2]*.6+r*Math.cos(w)],v=put(f,[Math.sin(w),0,Math.cos(w)],3,q);if(base<0)base=v}
  for(let i=0;i<3;i++){const e=(i+1)%3;idx.push(base+i,base+3+i,base+e,base+e,base+3+i,base+3+e)}
 }
 const g=new T.InstancedBufferGeometry();const set=(k:string,a:number[],n:number)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));set('position',at,3);set('normal',nor,3);set('fold',fold,3);set('folded',folded,3);set('kind',kind,1);set('wing',wing,1);g.setIndex(idx);return g
}
// Metres round the middle of a flock on the ground.
const rest=8.5
export function resting(root:T.Object3D,r:Relief,clock:T.IUniform,low:boolean,keep:readonly {x:number,v:number,r:number}[],perches:readonly Perch[]=[]){
 const {c}=r,own=rests[c.land!]??[],{f,r:river,l}=riverOf(c)!,q=rand(60013),R=c.route,flocks:{x:number,v:number,alarm:number,left:number,mesh:T.Mesh,first:number,n:number,away:number,pace:number}[]=[]
 for(const kind of new Set(own.map(o=>o.kind))){
  const b:Bird=kinds[kind],spot:number[]=[],fly:number[]=[],groups=own.filter(o=>o.kind===kind),mine:typeof flocks=[]
  for(const o of groups)for(let g=0;g<o.groups;g++){
   let place:[number,number]|undefined;const perch=o.on==='perch'?perches[g]:undefined;if(o.on==='perch'){if(!perch)break;place=[perch.x,perch.v]}
   if(o.on==='water'){if(l.strand!==undefined)continue;const s0=(g%2?1:-1)*frameHalf(l),side=q()<.5?-1:1;const s=s0+side*(10+5*q());place=f.at(s,river.centre(s)+(q()-.5)*river.wide(s)*.9)}
   // Where the sea has its edge on his seaward side, and how steep the sand rises from there.
   let steep=0;if(o.on==='wash'){for(let i=0;i<260&&!place;i++){const k=Math.floor(R.length*((g+q())/o.groups)),[x,v0]=R[k];if(l.strand===undefined||Math.abs(v0-l.strand)>4.5)continue
     let v=v0+1.5;while(v<v0+17&&!(r.height(x,v)<tide&&r.height(x,v-1)>=tide))v+=.5;const g_=(r.height(x,v-5)-r.height(x,v))/5;if(v>=v0+17||g_<.016||flocks.concat(mine).some(p=>Math.hypot(p.x-x,p.v-v)<40)||c.g.some(p=>Math.hypot(p.p[0]-x,p.p[1]-v)<16))continue;steep=surf.slope/g_;place=[x,v]}
    if(!place)continue}
   else for(let i=0;i<200&&!place;i++){
    const k=Math.floor(R.length*((g+.12+.76*q())/o.groups)),[hx,hv]=[R[Math.min(R.length-1,k+2)][0]-R[Math.max(0,k-2)][0],R[Math.min(R.length-1,k+2)][1]-R[Math.max(0,k-2)][1]],h=Math.hypot(hx,hv),e=o.on==='strand'?(q()-.5)*7:(q()<.5?-1:1)*(6.5+9*q()),x=R[k][0]+hv/h*e,v=R[k][1]-hx/h*e
    if(o.on==='strand'&&(r.height(x,v)>.55||r.height(x,v)<-.13)||keep.some(p=>Math.hypot(p.x-x,p.v-v)<p.r)||flocks.concat(mine).some(p=>Math.hypot(p.x-x,p.v-v)<34)||c.g.some(p=>Math.hypot(p.p[0]-x,p.p[1]-v)<13))continue
    const [s,t]=f.local(x,v);if(o.on==='grass'&&Math.abs(t-river.centre(s))<river.wide(s)+4)continue;place=[x,v]
   }
   if(!place)continue
   const seats=perch?[perch,...perch.more??[]]:[],n=perch?seats.length:low?Math.ceil(o.n*.6):o.n,first=spot.length/4,[X,V]=place,at=r.near(X,V)
   let k=0,d=1e9;for(let i=0;i<R.length;i+=2){const e=Math.hypot(R[i][0]-X,R[i][1]-V);if(e<d){d=e;k=i}}const a=R[Math.max(0,k-3)],z=R[Math.min(R.length-1,k+3)],away=Math.atan2(z[0]-a[0],z[1]-a[1])+((X-R[k][0])*(z[1]-a[1])-(V-R[k][1])*(z[0]-a[0])>0?1:-1)*.62;void at
   const face=q()*6.283,wide=o.on==='wash'?5.5:o.on==='strand'?6.5:o.kind==='goose'?3.6:o.on==='water'?3.2:2.6
   for(let i=0;i<n;i++){
    let x=seats[i]?.x??X,v=seats[i]?.v??V;if(!perch)for(let j=0;j<20;j++){const w=q()*6.283,e=wide*Math.sqrt(q());x=X+e*Math.cos(w);v=V+(o.on==='wash'?.12:1)*e*Math.sin(w);let free=true;for(let m=first;m<spot.length/4;m++)if(Math.hypot(spot[4*m]-x,spot[4*m+2]+v)<b.span*.42&&o.on!=='wash')free=false;if(free)break}
    const y=perch?seats[i].y+(b.leg+.055)*b.span:o.on==='water'?river.level(f.local(x,v)[0])-.015*b.span:o.on==='wash'?tide+.012+(b.leg+.055)*b.span:Math.max(r.height(x,v),o.on==='strand'?-.16:-9)+(b.leg+.055)*b.span
    spot.push(x,y,-v,o.on==='wash'?steep:face+(q()-.5)*2.6);fly.push(away+(q()-.5)*.5,q(),b.span*(.92+.16*q()),1e9)
   }
   mine.push({x:X,v:V,alarm:o.alarm,left:Infinity,mesh:undefined as unknown as T.Mesh,first,n,away,pace:0})
  }
  if(!spot.length)continue
  const body=shape(b)
  const v3=(c:C)=>`vec3(${c.map(n=>n.toFixed(4)).join(',')})`,water=groups[0].on==='water',wash=groups[0].on==='wash'
  const move=(s:{vertexShader:string,uniforms:Record<string,T.IUniform>})=>{
   s.uniforms.clock=clock;if(wash)s.uniforms.breath=breath
   s.vertexShader=`attribute vec3 fold,folded;attribute float kind,wing;attribute vec4 spot,go;uniform float clock;flat varying float kind_;varying float wing_;varying vec3 own_;${wash?windShader+surfShader:''}
    // Time in the air. Each bird needs a moment to notice.
    float aloft_(){return max(0.,clock-go.w-.55*go.y);}
    void pose_(out vec3 p,out vec3 n){
     float t=aloft_(),open=smoothstep(0.,.22,t),beat=t*${b.beat.toFixed(1)}*(.93+.14*go.y)+go.y*6.,flap=sin(beat)*(1.-.35*smoothstep(3.,7.,t)*step(.0,sin(t*.9+go.y*6.)));
     p=mix(fold,position,open);n=normalize(mix(folded,normal,open));
     if(wing>0.){float w=wing,a=open*(flap*.95+.14),e=open*sin(beat-.85)*.75*smoothstep(.42,1.,w);float z=abs(p.z),s=sign(p.z);p.y+=open*(sin(a)*z*1.0+sin(e)*max(0.,w-.42)*.30);p.z=s*mix(z,z*cos(a*.8),open);p.x-=open*w*w*.06*(1.-flap);n=normalize(vec3(n.x,n.y,n.z-s*open*sin(a)*.8));}
     // At rest they look about, step and feed.
     float idle=1.-open,k=clock*(.5+.5*go.y)+go.y*50.,feed=idle*smoothstep(.25,.8,sin(k*.61))*${water?'.0':'1.'};
     float nod=feed*(.72+.08*sin(k*9.))+idle*.05*sin(k*2.3);float r=step(.10,p.x);p.x+=0.;
     float cs=cos(nod),sn=sin(nod);vec3 q=p;if(kind>1.5&&kind<3.5||kind>4.5){if(p.x>.05&&wing<=0.){vec2 h=vec2(p.x-.12,p.y-.01);q.x=.12+h.x*cs+h.y*sn;q.y=.01-h.x*sn+h.y*cs;}}p=q;
     vec3 seat_=spot.xyz;float way_=spot.w;
     ${wash?`// It keeps a hand's breadth of dry sand between itself and the water, and turns with it. In the shallow it picks.
     {float T_=min(clock,go.w+.25),lag_=.16*go.y,e0=swashEnd(seat_.x,T_-lag_),e1=swashEnd(seat_.x,T_-lag_-.16),v_=(e0-e1)/.16,on_=max(e0,.5)+.55+1.5*go.y*go.y;seat_.z+=on_*spot.w;seat_.y+=on_*${surf.slope};
      way_=-1.45*clamp(v_*.55,-1.,1.)+.5*(go.y-.5);seat_.y+=.012*abs(sin(clock*25.+go.y*40.))*smoothstep(.4,1.5,abs(v_))*(1.-open);}`:''}
     p*=go.z;
     float rise=mix(.75,.10,smoothstep(.3,4.,t))*open;cs=cos(rise);sn=sin(rise);p.xy=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs);n.xy=vec2(n.x*cs-n.y*sn,n.x*sn+n.y*cs);
     float turn=mix(way_,1.5708-go.x,smoothstep(0.,.55,t))-.22*t*(go.y-.5)*smoothstep(1.,4.,t);cs=cos(turn);sn=sin(turn);
     p=vec3(p.x*cs+p.z*sn,p.y,-p.x*sn+p.z*cs);n=vec3(n.x*cs+n.z*sn,n.y,-n.x*sn+n.z*cs);
     float V=${b.speed.toFixed(1)}*(.88+.24*go.y),d=V*(t-(1.-exp(-1.3*t))/1.3),a0=go.x+.11*t*(go.y-.5)*smoothstep(1.,4.,t);
     p+=seat_+vec3(sin(a0)*d,(${(b.speed*.42).toFixed(2)}+1.6*go.y)*(t-(1.-exp(-2.6*t))/2.6)*(1.-.028*min(t,16.))-.045*go.z*flap*open,-cos(a0)*d);
     ${water?'p.y+=(1.-open)*.012*sin(clock*1.9+spot.x);':''}
     p=mix(p,vec3(0.,-90.,0.),step(15.,t));
    }
    `+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 at_,up_;pose_(at_,up_);vec3 objectNormal=up_;').replace('#include <begin_vertex>','vec3 transformed;{vec3 n_;pose_(transformed,n_);}kind_=kind;wing_=wing;own_=position;')
  }
  const mat=new T.MeshStandardMaterial({roughness:.72,side:T.DoubleSide});mat.onBeforeCompile=s=>{move(s);s.fragmentShader='flat varying float kind_;varying float wing_;varying vec3 own_;\n'+s.fragmentShader.replace('#include <map_fragment>',`{
    float k=floor(kind_+.5);vec3 a=k<.5?${v3(b.coat[0])}:k<1.5?${v3(b.coat[1])}:k<2.5?${v3(b.coat[2])}:k<3.5?${v3(b.coat[3])}:k<4.5?${v3(b.coat[4])}:${v3(b.coat[5])};
    // Rows of feathers.
    float row=abs(fract(own_.x*26.+.35*sin(own_.z*70.))-.5);diffuseColor.rgb=a*(k>1.5&&k<3.5?1.:.80+.42*row)*(gl_FrontFacing||wing_<=0.?1.:.86);}`)}
  mat.customProgramCacheKey=()=>'flush-'+kind+water
  const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});shade.onBeforeCompile=move;shade.customProgramCacheKey=()=>'flush-shade-'+kind+water
  // Each flock is a draw of its own with a ball round it: the one behind him and the four further on cost nothing.
  for(const m of mine){
   const g=new T.InstancedBufferGeometry();for(const [k,a] of Object.entries(body.attributes))g.setAttribute(k,a);g.setIndex(body.index)
   g.setAttribute('spot',new T.InstancedBufferAttribute(new Float32Array(spot.slice(4*m.first,4*(m.first+m.n))),4));const go=new T.InstancedBufferAttribute(new Float32Array(fly.slice(4*m.first,4*(m.first+m.n))),4);go.setUsage(T.DynamicDrawUsage);g.setAttribute('go',go);g.instanceCount=m.n
   g.boundingSphere=new T.Sphere(new T.Vector3(m.x,spot[4*m.first+1]+.5,-m.v+(wash?4:0)),perches.some(p=>p.more&&p.x===m.x&&p.v===m.v)?22:rest);m.pace=b.speed
   const o=new T.Mesh(g,mat);o.name='Resting '+kind;o.castShadow=o.receiveShadow=true;o.customDepthMaterial=shade;o.userData.far=90+190*b.span;root.add(o);shadeFirst(o);m.mesh=o
  }
  flocks.push(...mine)
 }
 root.userData.flocks=flocks
 // One mesh holds every flock of its kind in the country. It is drawn while one of them is near enough to be seen
 // or in the air, and throws shadows while they could fall next to the horse.
 const kinds_=new Map<T.Mesh,number>();for(const o of flocks)kinds_.set(o.mesh,0);
 const all=(m:T.Mesh)=>m.geometry.getAttribute('go').count
 return (s:Float32Array)=>{const t=s[0],px=s[1]+.9*s[4]*Math.sin(s[3]),pv=s[2]+.9*s[4]*Math.cos(s[3]);
  for(const m of kinds_.keys())kinds_.set(m,Infinity)
  for(const o of flocks){const d=t<o.left?Math.hypot(o.x-px,o.v-pv):t-o.left<1900?0:Infinity;if(d<kinds_.get(o.mesh)!)kinds_.set(o.mesh,d)}
  for(const [m,d] of kinds_){(m.geometry as T.InstancedBufferGeometry).instanceCount=d<160?all(m):0;m.castShadow=d<30}
  for(const o of flocks){
  let left=o.left;if(t<left)left=Infinity;if(left===Infinity&&(Math.hypot(o.x-px,o.v-pv)<o.alarm*(.35+.65*Math.min(1,s[4]/7))))left=t
  // In the air the ball grows with them. After a quarter of a minute they are gone.
  const g=o.mesh.geometry as T.InstancedBufferGeometry,up=left===Infinity?0:(t-left)/120;g.boundingSphere!.radius=(o.n>1&&o.mesh.name.endsWith('raven')?22:rest)+1.6*o.pace*Math.min(up,16);g.instanceCount=up>16?0:o.n
  if(left===o.left)continue;o.left=left;const a=g.getAttribute('go') as T.InstancedBufferAttribute;for(let i=0;i<o.n;i++)a.setW(i,left===Infinity?1e9:left/120);a.needsUpdate=true
 }}
}
const frameHalf=(l:{a:readonly number[],b:readonly number[]})=>Math.hypot(l.b[0]-l.a[0],l.b[1]-l.a[1])/2
