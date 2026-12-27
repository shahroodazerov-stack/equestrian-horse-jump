// The lake. What people tell each other about: at the far end of the hall lies water, in a black
// basin as high as a rider sits on a horse. It runs over its lip and falls down to the boards. Behind it the mountains are built up in relief, hill behind hill, lit by the
// last of the day, and out of the water stands the great fountain, up to the lamps.
// Everything is made here from numbers: the relief is a field of heights, and its picture is
// that same field seen from the ring, so the light lies on the real slopes.
import * as T from 'three'
import type {Making} from '../tribunes'
import type {Body,P3} from './body'
import {jet,lake,ring,upper} from './geneva-form'
import {lot} from './lived'
import {paint} from './surfaces'
const {PI,abs,cos,exp,floor,hypot,max,min,pow,round,sin,sqrt}=Math
const {y:level,shore,half,depth,top}=lake,tall=top-level

// ---------------------------------------------------------------- the ground
const hash=(x:number,y:number)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);return p+(q-p)*a+(r-p)*b+(p-q-r+s)*a*b}
const fbm=(x:number,y:number,n:number)=>{let s=0,a=.5;for(let i=0;i<n;i++){s+=a*noise(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s}
// Sharp crests, and the finer ones only where there is a crest already.
const ridged=(x:number,y:number,n:number)=>{let s=0,a=.55,w=1;for(let i=0;i<n;i++){let r=1-abs(2*noise(x,y)-1);r*=r*w;w=min(1,r*1.9);s+=a*r;x=x*2.07+3.7;y=y*2.07+11.3;a*=.52}return s}
// The summits of the high range: x, how far back, how high above the water, how broad.
const summits=[[-30,18.5,8.6,7],[-22,19.5,10.4,6.4],[-15.4,17.4,12.6,6],[-9.4,18.8,16.0,6.2],[-3.4,17.4,20.4,7.6],[.9,19.2,16.6,5],[9.4,19.6,10.4,6.6],[15.8,18.2,14.6,6],[21.6,17.0,17.6,6.6],[29.5,18.8,12.4,7]] as const
export function relief(x:number,d:number,fine=7){
 let e=0;for(const [u,v,h,w] of summits){const q=hypot((x-u)/w,(d-v)/6.6);if(q<1.6)e=max(e,h*(1-.62*pow(q,1.12)))}
 const n=e>0?ridged(x*.21+4.2,d*.17+1.3,fine):0,high=e>0?max(0,e*(.60+.58*n)-.9*(1-n)):0
 // Foothills in two rows, a gap between them where the light of the valley lies.
 const a=max(0,1-abs(d-10.2)/3.3),b=max(0,1-abs(d-3.6)/2.7),mid=a&&sqrt(a)*(1.9+5.4*fbm(x*.13+2.9,1.7,4)+1.5*(ridged(x*.42,d*.5,4)-.4)),near=b&&sqrt(b)*(.35+2.7*max(0,fbm(x*.17+8.3,5.1,4)-.22)+.55*fbm(x*1.3,d*1.3,3))
 return max(high,mid,near)-.12
}
// The picture of it, from the ring: which slope one sees at every dot, in what light, through how much air.
type Picture={w:number,h:number,data:Uint8Array}
const kept:(Picture|undefined)[]=[]
function picture(low:boolean):Picture{
 const old=kept[+low];if(old)return old
 const w=low?768:1792,h=low?240:560,data=new Uint8Array(w*h*4),steps=low?120:210,fine=low?6:8
 const put=(i:number,j:number,r:number,g:number,b:number)=>{const k=4*(j*w+i),f=(v:number)=>round(255*pow(min(1,max(0,v)),1/2.2));data[k]=f(r);data[k+1]=f(g);data[k+2]=f(b);data[k+3]=255}
 for(let i=0;i<w;i++){
  const x=(i+.5)/w*2*half-half;let at=0
  const hue=.5+.5*sin(x*.05+.9)
  for(let q=0;q<steps&&at<h;q++){
   const d=depth*q/steps,y=relief(x,d,fine),t=min(h,round(y/tall*h));if(t<=at)continue
   const c=.07,gx=(relief(x+c,d,fine)-y)/c,gd=(relief(x,d+c,fine)-y)/c,l=hypot(gx,1,gd),nx=-gx/l,ny=1/l,nz=gd/l
   // The sun has just gone behind the left end of the hall, the sky is over all of it.
   const sun=max(0,-.80*nx+.34*ny+.49*nz),sky=.55+.45*ny,face=.35+.65*nz
   const warm=min(1,max(0,(y-3.2)/6)),far=d>13.5,edge=noise(x*3.1,d*3.1)*.5+noise(x*9,d*9)*.3
   const snow=far?min(1,max(0,(y-4.4-2.6*edge)*.7))*min(1,max(0,(ny-.17-.12*edge)*7)):0
   const grain=.72+.56*noise(x*13,y*17),side=(()=>{const q=min(1,max(0,(31.2+.05*d+1.6*(noise(d*.6,3)-.5)-abs(x))/8.5));return q*q*(3-2*q)})()
   for(let j=at;j<t;j++){
    let r:number,g:number,b:number
    if(far){const rock=grain*(.10+.05*edge);r=rock*1.0+(.86-rock)*snow;g=rock*.92+(.88-rock)*snow;b=rock*.98+(.95-rock)*snow
     const s=1.55*sun*warm,a=.30*sky*face;r*=s*1.0+a*.34;g*=s*.56+a*.46;b*=s*.40+a*.86
     const m=.74*exp(-max(0,y-1.8)*.33);r=r*(1-m)+.150*m;g=g*(1-m)+.135*m;b=b*(1-m)+.215*m;r*=side;g*=side;b*=side}
    else{const wood=d>7?1:.42,tree=.55+.9*noise(x*8.5,y*11+d*3);r=.018*tree*wood+.03*sun*wood;g=.027*tree*wood+.018*sun*wood;b=.050*tree*wood+.012*sun
     const m=(d>7?.62:.24)*exp(-max(0,y-.2)*(d>7?.55:1.5));r=r*(1-m)+.085*m;g=g*(1-m)+.088*m;b=b*(1-m)+.155*m;r*=side;g*=side;b*=side}
    put(i,j,r,g,b)}
   at=t}
  // The sky behind: a sheet of cloth, lit from below. Above the glow it is as black as the roof.
  for(let j=at,cloud=0;j<h;j++){const y=j/h*tall,k=exp(-y*.105),v=exp(-y*.22);if(j===at||j%3===0)cloud=max(0,fbm(x*.08+3,y*.75,4)-.47)*exp(-((y-10.5)**2)/18)
   let r=.021*k+.50*v*(.7+.5*hue)+cloud*1.0,g=.034*k+.215*v+cloud*.40,b=.115*k+.17*v+cloud*.36
   // The lamps for it stand in the wings and at its foot: the cloth is dark long before its seam.
   const out=min(1,max(0,(33.4-abs(x))/7))*min(1,max(0,(19.4-y)/7)),cut=out*out*(3-2*out);r*=cut;g*=cut;b*=cut
   if(!low&&y>7&&y<18&&hash(i*7+3,j*13+5)>.9984){const s=.2+.6*hash(i,j);r+=s;g+=s;b+=s*1.1}put(i,j,r,g,b)}
 }
 // Lamps along the shore and up the slopes, thicker where the town lies.
 const m=low?90:430;for(let n=0;n<m;n++){const a=hash(n,71),x=(n%3?-9.5+13*(a-.5)*(1+a):2*half*a-half),i=floor((x+half)/(2*half)*w),j=max(1,floor((.10+1.5*hash(n,72)**3)/tall*h));if(i<1||i>=w-1)continue;const s=.5+.5*hash(n,73),c=hash(n,74)<.8;put(i,j,s,s*(c?.70:.86),s*(c?.34:.8));if(!low&&s>.8)put(i+1,j,s*.6,s*.42,s*.2)}
 return kept[+low]={w,h,data}
}

// ---------------------------------------------------------------- what is built
const clock={value:0},ticking=(o:T.Mesh)=>{o.onBeforeRender=()=>{clock.value=performance.now()/1000%3600};return o}
const wave=`float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}`
export function lakeSet(m:Making,b:Body){
 const {low}=m,root=new T.Group();root.name='The lake';m.sc.add(root)
 const {w,h,data}=picture(low),map=new T.DataTexture(data,w,h);map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=low?1:4;map.needsUpdate=true
 // Relief and sky. Where the picture says rock there is a slope, so near hills pass before far ones.
 const nx=low?90:250,nd=low?22:62,p:number[]=[],uv:number[]=[],ix:number[]=[]
 for(let j=0;j<=nd;j++)for(let i=0;i<=nx;i++){const x=-half+2*half*i/nx,d=depth*j/nd,y=max(-.2,relief(x,d,low?4:6));p.push(x,level+y,shore-d);uv.push(i/nx,max(.002,y/tall));if(i&&j){const a=j*(nx+1)+i;ix.push(a,a-1,a-nx-2,a,a-nx-2,a-nx-1)}}
 {const o=p.length/3,ns=16;for(let i=0;i<=ns;i++){const t=i/ns,x=-half+2*half*t,z=lake.sky+3.2*(2*t-1)**2;p.push(x,level,z,x,top,z);uv.push(t,0,t,1);if(i)ix.push(o+2*i-2,o+2*i,o+2*i+1,o+2*i-2,o+2*i+1,o+2*i-1)}}
 // Five tall screens on the black wall beside the gate show the same range, whole from one to the next.
 for(let i=0;i<5;i++){const a=PI+[.055,.175,.292,.414,.531][i],e=a+[.104,.104,.108,.104,.106][i],r=upper.o-.62,y=[2.2,2.35,2.2,2.5,2.35][i],o=p.length/3,at=(v:number):[number,number]=>[ring.x*-1+r*sin(v),ring.near-r*cos(v)],[ax,az]=at(a),[ex,ez]=at(e),v=(h:number)=>.03+(h-2.2)*.145,u=(k:number)=>.40+(k-PI)*.52
  p.push(ax,y,az,ex,y,ez,ex,y+5,ez,ax,y+5,az);uv.push(u(a),v(y),u(e),v(y),u(e),v(y+5),u(a),v(y+5));ix.push(o,o+1,o+2,o,o+2,o+3)
  const back_=paint('steel',0x101214),t=.05;b.leaf(back_,[ax-t,y-.06,az+t],[ex-t,y-.06,ez+t],[ex-t,y+5.06,ez+t],[ax-t,y+5.06,az+t]);for(const [x,z] of [[ax,az],[ex,ez]])b.bar(back_,[x-t,.0,z+t],[x-t,y+5.06,z+t],.05,.05)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 const paint_=new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false,toneMapped:false});paint_.name='Mountains';paint_.color.setScalar(1.12);const hills=new T.Mesh(g,paint_);hills.name='Mountains'
 // The water: the basin, its rounded lip, and the sheet that falls from it. kind 0 lies, 1 falls.
 const q:number[]=[],k:number[]=[],jx:number[]=[],quad=(a:P3,c:P3,d:P3,e:P3,s:number[])=>{const o=q.length/3;q.push(...a,...c,...d,...e);k.push(...s);jx.push(o,o+1,o+2,o,o+2,o+3)},{x0,x1,lip}=lake,back=lip-4.2,wet=31.2
 quad([-wet,level,back],[wet,level,back],[wet,level,shore-1.2],[-wet,level,shore-1.2],[0,0,0,0]);quad([x0,level,lip-.16],[x1,level,lip-.16],[x1,level,back],[x0,level,back],[0,0,0,0])
 quad([x0,level-.10,lip],[x1,level-.10,lip],[x1,level,lip-.16],[x0,level,lip-.16],[1,1,1,1]);quad([x0,.25,lip+.16],[x1,.25,lip+.16],[x1,level-.10,lip],[x0,level-.10,lip],[1,1,1,1])
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(q,3));f.setAttribute('falls',new T.Float32BufferAttribute(k,1));f.setIndex(jx)
 const water=new T.ShaderMaterial({name:'Lake',uniforms:{time:clock,view:{value:map}},vertexShader:'attribute float falls;varying float falls_;varying vec3 at;void main(){falls_=falls;at=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time;uniform sampler2D view;varying float falls_;varying vec3 at;${wave}
   vec3 sight(vec3 o,vec3 r){float t=(${(shore-9).toFixed(1)}-o.z)/min(r.z,-.02);vec3 q=o+r*t;vec2 uv=vec2(q.x/${(2*half).toFixed(1)}+.5,(q.y-${level.toFixed(2)})/${tall.toFixed(2)});
    vec3 c=texture2D(view,clamp(uv,vec2(.002),vec2(.998))).rgb*smoothstep(1.02,.8,uv.y);
    float tj=(${jet.z.toFixed(1)}-o.z)/min(r.z,-.02);vec3 j=o+r*tj;float up=(j.y-${level.toFixed(2)})/${jet.high.toFixed(1)};if(tj>0.)c+=vec3(.75,.86,1.)*exp(-pow((j.x-${jet.x.toFixed(1)}-.6*up)/(.22+.9*up),2.))*smoothstep(1.05,.6,up);return c;}
   void main(){vec3 v=normalize(at-cameraPosition),c;
    if(falls_<.5){float a=time*.6,near_=smoothstep(60.,8.,distance(at,cameraPosition));vec2 s=vec2(n_(at.xz*1.7+vec2(a,.7*a))-n_(at.xz*2.3-vec2(.6*a,a)),n_(at.xz*vec2(1.1,3.1)+a*.8)-.5);
     float ring=distance(at.xz,vec2(${jet.x.toFixed(1)},${jet.z.toFixed(1)})),chop=.6+3.*exp(-ring*.32);vec3 n=normalize(vec3(s.x*.030*chop,1.,s.y*.055*chop));vec3 r=reflect(v,n);r.y=abs(r.y);
     float f=.03+.97*pow(1.-max(0.,dot(-v,n)),4.);c=sight(at,r)*(.25+.75*f)*.92+vec3(.004,.008,.016);
     // White water where the fountain comes down, and the light over the lip shining up through it.
     c+=vec3(.55,.68,.85)*smoothstep(.45,.95,n_(at.xz*3.+time)+.8*exp(-ring*.7)-.1)*exp(-ring*.55);
     float e=at.z-(${lip.toFixed(2)});if(at.x>${x0.toFixed(1)}&&at.x<${x1.toFixed(1)})c+=vec3(.16,.30,.46)*exp(e*1.4)*(.6+.5*n_(vec2(at.x*2.,at.z*1.4-time*1.6)));}
    else{float y=at.y,d=${level.toFixed(2)}-y,run=sqrt(2.*max(d,0.)/9.81);
     // A sheet as clear as glass where it leaves the lip. It tears into strings on its way down and arrives white.
     float px=fwidth(at.x),way=run-time,s=n_(vec2(at.x*4.7+.4*sin(at.x*.7),way*1.9)),t=mix(n_(vec2(at.x*17.+2.*s,way*3.1)),.5,smoothstep(.25,.9,px*17.)),e=mix(n_(vec2(at.x*47.,way*4.3)),.5,smoothstep(.25,.9,px*47.)),u=n_(vec2(at.x*.62+5.,way*.7)),tear=smoothstep(.0,2.3,d);
     float strings=.42*s+.34*t+.24*e,white=mix(.10+.30*smoothstep(.45,.8,strings),smoothstep(.34,.72,strings+.22*(u-.5)),tear)*(.45+.55*smoothstep(.12,.5,u));
     float foot=exp(-max(0.,y-.25)*2.2),lamp=.30+.80*exp(-max(0.,y-.25)*.8);
     c=mix(vec3(.012,.040,.066),vec3(.50,.68,.86),white)*lamp+vec3(.42,.56,.70)*foot*(.35+.65*n_(vec2(at.x*3.1,time*1.7)))*.7+vec3(.30,.44,.58)*exp(-d*9.)*(.5+.5*s);
     // One lamp in the trough every metre and a half, and one of them has gone.
     float n_l=floor(at.x/1.52),each=.62+.5*pow(abs(cos((at.x/1.52-n_l-.5)*3.1416)),2.)*step(.09,h_(vec2(n_l,3.)));c*=each;}
    gl_FragColor=vec4(c,1.);}`})
 water.userData.emitter=true;const lies=ticking(new T.Mesh(f,water));lies.name='Lake'
 // The fountain and the spray at the foot of the fall: a few sheets that face the viewer.
 const fj=new T.InstancedBufferGeometry();fj.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));fj.setIndex([0,1,2,0,2,3])
 const J=[jet.x,level,jet.z,0],foam=low?[]:Array.from({length:7},(_,i)=>[x0+1.4+(x1-x0-2.8)*(i+.6*lot([i,1,1]))/7,.3,lip+.5,1+lot([i,2,2])]).flat();fj.setAttribute('foot',new T.InstancedBufferAttribute(new Float32Array([...J,...foam]),4));fj.instanceCount=1+foam.length/4
 const spray=new T.ShaderMaterial({name:'Fountain',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:clock},vertexShader:`attribute vec4 foot;varying vec2 q;varying float kind;void main(){kind=foot.w;vec3 e=cameraPosition-foot.xyz;e.y=0.;vec3 r=normalize(vec3(e.z,0.,-e.x));vec2 size=kind<.5?vec2(8.4,${jet.high.toFixed(1)}):vec2(2.4,1.9);q=vec2(position.x*size.x,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(foot.xyz+r*position.x*size.x+vec3(0.,position.y*size.y,0.),1.);}`,
  fragmentShader:`uniform float time;varying vec2 q;varying float kind;${wave}
   void main(){float y=q.y;vec3 c;
    if(kind<.5){
     // Up it goes as one hard column and opens like a feather. The draught of the hall carries what falls to the right.
     float sway=.30*y*y*sin(time*.31)+.6*y*y,x=q.x-sway,w=.15+.68*pow(y,1.6),rise=time*2.6;
     float grain=n_(vec2(x*(9.-5.*y)+3.,y*15.-rise*3.))*.55+n_(vec2(x*24.,y*34.-rise*6.))*.45;
     // It comes to an end in lumps that hang for a moment, highest in the middle, and fall over to both sides.
     float lumps=n_(vec2(x*1.5+2.,y*9.-rise*1.1))*.6+n_(vec2(x*4.,y*21.-rise*1.9))*.4,crown=smoothstep(1.,.78,y+.13*pow(x/w,2.)+.30*(lumps-.35)*smoothstep(.45,.9,y));
     float column=exp(-pow(x/w,2.)*(1.4-.5*y))*crown*(.42+.95*grain*mix(1.,.35+lumps,smoothstep(.4,1.,y)));
     float fall=time*1.1,u=x-.1-.35*(1.-y),veilw=mix(4.4,2.0,y),veil=smoothstep(-.35,.5,u)*exp(-pow(max(u,0.)/veilw,1.4)*1.5)*smoothstep(.97,.70,y+.016*u*u+.05*n_(vec2(x*3.,time*.7)))*smoothstep(.0,.35,y+.25);
     float strands=n_(vec2(x*2.1+.8*sin(y*3.+time*.2),y*4.+fall*1.6))*.5+n_(vec2(x*11.,y*9.+fall*3.4))*.3+n_(vec2(x*29.,y*15.+fall*5.))*.2;veil*=(.16+.84*smoothstep(.3,.85,strands))*(.30+.55*y);
     float lit=mix(1.35,.78,smoothstep(0.,.9,y))+.8*exp(-y*14.);
     c=(vec3(.80,.90,1.)*column*1.15+vec3(.52,.66,.88)*veil*.86)*lit;c*=smoothstep(8.3,6.,abs(q.x));}
    else{float x=q.x/2.4,m=n_(vec2(q.x*1.6+kind*31.,y*2.4-time*.8))*.6+n_(vec2(q.x*4.,y*6.-time*1.7+kind*9.))*.4;c=vec3(.34,.50,.70)*pow(max(0.,1.-x*x),2.)*exp(-y*3.4)*m*.34;}
    gl_FragColor=vec4(c,1.);}`})
 spray.userData.emitter=true;const plume=ticking(new T.Mesh(fj,spray));plume.name='Fountain';plume.frustumCulled=false;plume.renderOrder=5
 for(const o of [hills,lies,plume]){o.userData.noShadow=true;o.castShadow=o.receiveShadow=false;root.add(o)}
 // The basin: steel under black foil, a grating before it, the trough with its lamps.
 const foil=paint('fibre',0x0d1013),steel=paint('zinc',0x5d656b),y=level+.03;b.quad(foil,[-wet,0,back+.02],[x0,0,back+.02],[x0,y,back+.02],[-wet,y,back+.02]);b.quad(foil,[x1,0,back+.02],[wet,0,back+.02],[wet,y,back+.02],[x1,y,back+.02])
 for(const [x,s] of [[x0,-1],[x1,1]] as const){b.leaf(foil,[x,0,back],[x,0,lip+.2],[x,y,lip-.12],[x,y,back]);b.slab(steel,x+s*.09,(y+.06)/2,lip-.05,.2,y+.06,.42,'b');if(!low)for(let j=0;j<5;j++)b.bar(steel,[x+s*.09,.1+j*.62,lip-.5],[x+s*.09,.6+j*.62,lip-3.6],.05,.05)}
 b.slab(steel,(x0+x1)/2,.17,lip+.62,x1-x0+.4,.34,.06,'b');b.slab(steel,(x0+x1)/2,.02,lip+.3,x1-x0+.4,.04,.7,'b');b.slab(steel,(x0+x1)/2,y-.02,back+.05,.01,.01,.01)
 return root
}
