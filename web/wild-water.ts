// Rivers, lakes and the sea of the cross-country landscapes. The bed under
// the water is coloured by the ground itself. This surface adds what lies on
// top: the sky, the woods upside down, the glint of the sun, foam and surf.
import * as T from 'three'
import {V} from './mesh'
import {step,type Relief} from './wild-relief'
import {noiseShader} from './wild-ground'
import type {Skyline} from './wild-peaks'
import {riverOf,tide} from '../content/country'
import {wakeShader,wakeUniform} from './shallows'

export function wildWater(sc:T.Scene,root:T.Object3D,r:Relief,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean,range?:Skyline){
 const {f,r:river,l}=riverOf(r.c)!,p:number[]=[],along:number[]=[],index:number[]=[],sea=!!l.strand
 if(sea){
  const x0=r.box.x,x1=r.box.x+r.box.z,m=low?8:4,rows:number[]=[];for(let q=-44;q<130;q+=low?4:2)rows.push(q);for(const q of [150,190,260,380,600,1000,1700])rows.push(q)
  const cols:number[]=[-1700,-900,x0];for(let x=x0+m;x<x1;x+=m)cols.push(x);cols.push(x1,x1+500,3600)
  for(const q of rows)for(const x of cols){p.push(x,tide,-(l.strand!+q));along.push(1,0)}
  const n=cols.length;for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++){const a=j*n+i;index.push(a-n-1,a-n,a-1,a-1,a-n,a)}
 }else{
  const span=Math.hypot(r.box.z,r.box.w)*.5-10,m=5,across=[-1,-.8,-.5,-.2,.2,.5,.8,1],n=across.length
  const b_=r.b.falls?-f.half-r.b.falls.back-6:-1e9;
  // The river ends where the mapped ground does.
  const inside=(s:number)=>{const [x,v]=f.at(s,river.centre(s)),e=river.wide(s)+16;return x>r.box.x+e&&x<r.box.x+r.box.z-e&&-v>r.box.y+e&&-v<r.box.y+r.box.w-e}
  let j=0;for(let s=-span;s<=span;s+=m){
   if(!inside(s))continue
   const c0=river.centre(s),c1=(river.centre(s+2)-river.centre(s-2))/4,w=river.wide(s)+12,k=Math.hypot(1,c1),dir=f.at(1,c1),o=f.at(0,0)
   across.forEach((a,i)=>{const [x,v]=f.at(s,c0+a*w);p.push(x,river.level(s)+(s<b_?r.b.falls!.rise:0),-v);along.push((dir[0]-o[0])/k,-(dir[1]-o[1])/k);if(j&&i&&!(s>b_&&s-m<=b_)){const t=j*n+i;index.push(t-n-1,t-n,t-1,t-1,t-n,t)}});j++
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('along',new T.Float32BufferAttribute(along,2));g.setIndex(index)
 const sky=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,fog=sc.fog as T.FogExp2|null,w=r.b.water
 const mat=new T.ShaderMaterial({name:'Living water',side:T.DoubleSide,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  defines:{...(sky?.plate?{SKY:''}:{}),...(sea?{SEA:''}:{}),...(range?{PEAKS:''}:{}),MARCH:low?12:24},
  uniforms:{skyline:{value:range?.map??null},plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:1},relief_:{value:r.ground},chart:{value:r.map!},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)},
   sun:{value:sun},key:{value:key},fill:{value:fill},clock,touch:wakeUniform,air:{value:fog?.color??new T.Color(.6,.7,.8)},haze:{value:fog?.density??0},wood:{value:V(...r.b.wood)},bank:{value:new T.Color(r.b.rich).multiplyScalar(.6)},rush:{value:w.rush}},
  vertexShader:`attribute vec2 along;varying vec3 at3;varying vec2 flow_;varying float crest;uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;uniform float clock;
   float h2v(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2v(i),h2v(i+vec2(1.,0.)),f.x),mix(h2v(i+vec2(0.,1.)),h2v(i+1.),f.x),f.y);}
   void main(){vec4 w=modelMatrix*vec4(position,1.);crest=0.;flow_=along;
   #ifdef SEA
   {vec2 uv=clamp((w.xz-box.xy)/box.zw,.001,.999);float out_=max(0.,-w.z-${l.strand?((l.strand+100).toFixed(1)):'0.'}),h=texture2D(relief_,(uv*(cells-1.)+.5)/cells).r,deep_=w.y-h+out_*.03;
    // Swell stands up as the bed rises under it, then breaks and runs up the sand.
    float reach=clamp(deep_,0.,4.)*24.,ph=reach*.115+clock*.62+1.8*nv(w.xz*.014)+.5*nv(w.xz*.05),s=fract(ph/1.0),shape=pow(max(0.,1.-abs(s-.24)/(s<.24?.24:.62)),s<.24?1.4:2.2);
    float size_=smoothstep(.10,.75,deep_)*smoothstep(3.6,1.1,deep_)*.62+.12*smoothstep(.6,3.,deep_);float gust=.55+.9*nv(vec2(w.x*.021,floor(ph)*7.3));w.y+=shape*size_*gust+.035*sin(clock*.9+w.x*.05)*smoothstep(.3,.0,deep_);crest=shape*smoothstep(.05,.45,deep_)*smoothstep(2.6,.9,deep_)*gust;}
   #endif
   at3=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 at3;varying vec2 flow_;varying float crest;uniform sampler2D plate,relief_,chart,skyline;uniform vec4 box;uniform vec2 cells;uniform float azimuth,bias,gain,clock,fill,haze,rush;uniform vec3 sun,key,air,wood,bank;
   ${noiseShader}${wakeShader}
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),0.).rgb,vec3(2.2)),.9975);return x/(1.-x)*gain;
    #else
    return air;
    #endif
   }
   void main(){
    vec2 q=at3.xz,uv=(q-box.xy)/box.zw;bool here=uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.;vec2 hl=texture2D(relief_,(clamp(uv,.0,1.)*(cells-1.)+.5)/cells).rg;
    float depth=here?at3.y-hl.r:9.;
    #ifdef SEA
    if(-q.y>${l.strand?(l.strand+60).toFixed(1):'0.'})depth=max(depth,.4+(-q.y-${l.strand?(l.strand+60).toFixed(1):'0.'})*.03);
    #endif
    if(depth<-.004)discard;
    vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;float px=length(fwidth(q)),calm=1.-smoothstep(.12,.8,px);
    vec3 wake=wakeAt(q,clock);wake.xy*=1.-smoothstep(.05,.17,px);vec2 s=vec2(0.);float all_=.0012;
    #ifdef SEA
    {float a=.052,L=6.5;vec2 d=vec2(.35,.94);for(int i=0;i<8;i++){float k=6.2831853/L,keep=1.-smoothstep(.25,.7,px/L),f=dot(d,q)*k+sqrt(9.81*k)*clock+float(i)*2.4+1.7*noise(q/L*.37+float(i)*3.);s+=d*a*cos(f)*keep;all_+=a*a*.5*(1.-keep);d=normalize(vec2(d.x*.6-d.y*.8,d.x*.8+d.y*.6)+vec2(.2,.6));L*=.66;}
     s*=smoothstep(.0,.8,depth)*.9+.1;s+=vec2(dFdx(at3.y),dFdy(at3.y))*0.;}
    #else
    // Two copies of the ripples ride the current and take turns.
    {float fast=.35+.9*rush,near_=1.-smoothstep(.02,.16,px);float t0=fract(clock*.22),t1=fract(t0+.5),m=abs(2.*t0-1.);
     // The pattern lies in the world and only drifts along the stream. Turned with
     // the stream it would be squeezed into stripes at every bend.
     for(int i=0;i<2;i++){float t=i==0?t0:t1,k=i==0?1.-m:m;vec2 z=q-flow_*fast*(t-.5)*4.5+float(i)*17.3;z+=.35*(pn(z*.31).yz);
      s+=k*(pn(z*.62).yz*.045+pn(z*mat2(.8,.6,-.6,.8)*1.7).yz*mat2(.8,-.6,.6,.8)*.042+pn(z*4.9).yz*.030*calm+pn(z*mat2(.6,.8,-.8,.6)*13.7).yz*mat2(.6,-.8,.8,.6)*.017*near_)*(.45+1.1*rush+.5*smoothstep(.7,.1,depth));}
     all_+=(1.-calm)*.0016;}
    #endif
    s+=wake.xy;vec3 n=normalize(vec3(-s.x,1.,-s.y));
    #ifdef SEA
    {vec3 fc=normalize(cross(dFdx(at3),dFdy(at3)));if(fc.y<0.)fc=-fc;n=normalize(n+vec3(fc.x,0.,fc.z)*.9);}
    #endif
    float c=clamp(-dot(eye,n),.02,1.),rough_=sqrt(all_);vec3 r=reflect(eye,n);r.y=abs(r.y)+rough_*1.2;r=normalize(r);
    float f=.02+.98*pow(1.-c,5.*exp(-2.69*rough_))/(1.+22.7*pow(rough_,1.5));vec3 sky_=heavens(r);
    #ifdef PEAKS
    {float e=r.y/length(r.xz),top=texture2D(skyline,vec2(atan(r.z,r.x)/6.2831853,.5)).r*.5,k=e/max(top,.02);vec3 stone=mix(vec3(.045,.06,.045),vec3(.17),smoothstep(.25,.5,k));float az=atan(r.z,r.x),rib=1.-abs(2.*noise(vec2(az*26.+e*11.,e*17.))-1.),lee=smoothstep(.36,.62,noise(vec2(az*19.-e*15.,e*13.+5.))*.65+noise(vec2(az*61.,e*47.))*.35);
     vec3 snow=mix(vec3(.86,.88,.90),vec3(.33,.40,.52),lee*.85);snow=mix(snow,vec3(.19,.185,.18),smoothstep(.70,.88,rib)*.9);stone=mix(stone,snow,smoothstep(.40,.72,k+.3*(noise(vec2(az*60.,e*40.))-.5)));
     sky_=mix(sky_,mix(stone*.3183*(key*.62+fill*.8),air,.34),smoothstep(top+.006,top-.006,e)*step(.03,top));}
    #endif
    // The far bank and its trees, upside down.
    {vec2 dir=normalize(r.xz);float slope=max(.003,r.y/length(r.xz)),go=1.6,hit=0.,up=0.,kind=0.,far=0.;vec2 a=q;
     for(int i=0;i<MARCH;i++){a+=dir*go;up=at3.y+length(a-q)*slope;vec2 w=(a-box.xy)/box.zw;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;float ground=textureLod(relief_,(w*(cells-1.)+.5)/cells,0.).r,t=textureLod(chart,w,0.).a*40.;
      if(ground+t>up){float m=t>.5?smoothstep(0.,1.6,ground+t-up+.6*(noise(a*1.7)-.4)):1.;if(m>hit){hit=m;kind=step(ground,up);far=length(a-q);}
       // Close in on the edge between the last two steps.
       if(hit>.97){float lo=far-go,hi=far;for(int k=0;k<4;k++){float d=.5*(lo+hi);vec2 b=(q+dir*d-box.xy)/box.zw;if(textureLod(relief_,(b*(cells-1.)+.5)/cells,0.).r+textureLod(chart,b,0.).a*40.>at3.y+d*slope)hi=d;else lo=d;}far=hi;a=q+dir*far;up=at3.y+far*slope;break;}}go*=1.21;}
     float side=.5-.5*dot(dir,normalize(sun.xz+1e-4));
     // Bare rock where the ground at that place is steep.
     vec2 w=clamp((q+dir*(far+1.5)-box.xy)/box.zw,0.,1.),e_=1./cells;float gx=textureLod(relief_,w+vec2(e_.x,0.),0.).r-textureLod(relief_,w-vec2(e_.x,0.),0.).r,gz=textureLod(relief_,w+vec2(0.,e_.y),0.).r-textureLod(relief_,w-vec2(0.,e_.y),0.).r,steep=(1.-kind)*smoothstep(4.5,9.,length(vec2(gx,gz)))*hit;
     vec3 tree=mix(mix(bank,wood,kind),vec3(.25,.235,.21)*(.55+.9*noise(vec2(a.x+a.y,up*.5)*.6)),steep)*.3183*(key*(.10+.62*side)*(.55+.9*noise(a*.8))+fill*.6);sky_=mix(sky_,mix(tree,air,1.-exp(-far*haze)),hit*.94);}
    vec3 col=sky_*f;float cover=f;
    {vec3 hv=normalize(sun-eye);float v2=.0008+all_*1.4;vec2 gl=hv.xz/hv.y+s;float glint=exp(-dot(gl,gl)/(2.*v2))/(6.2832*v2*pow(hv.y,4.))*(.02+.98*pow(1.-clamp(dot(hv,sun),0.,1.),5.));float open_=here?textureLod(chart,uv,0.).b:1.;
     col+=key*min(glint*.25/max(.12,c),14.)*open_*mix(1.,.25+1.5*smoothstep(.45,.8,noise(q*9.+vec2(clock*2.1,-clock*1.7))),smoothstep(.5,.05,px));}
    float open2=here?textureLod(chart,uv,0.).b:1.;vec3 white=vec3(.78,.81,.82)*(key*max(.25,sun.y)*open2+fill)*.3183;float foam=0.;
    #ifdef SEA
    {float shape=noise(q*.9+vec2(0.,clock*.3))*.5+noise(q*2.7-clock*.2)*.3+noise(q*7.3)*.2;
     // Old foam drifts as a torn net, thick where a wave has just broken.
     vec2 z=q*.62+vec2(noise(q*.5+clock*.11),noise(q*.5+9.-clock*.09))*1.5;float w1=1.-abs(noise(z)*2.-1.),w2=1.-abs(noise(z*2.6+4.)*2.-1.),w3=1.-abs(noise(z*7.1-clock*.12)*2.-1.),grain=noise(q*21.)*.6+noise(q*47.)*.4;
     float net=w1*w1*.50+w2*w2*.32+w3*w3*.18,much=smoothstep(1.9,.10,depth)*(.42+.42*noise(q*.13+clock*.05))+.55*crest*smoothstep(2.4,.4,depth);
     foam=smoothstep(.40,.86,crest*(.55+.55*shape+.35*grain));foam=max(foam,smoothstep(.92-.62*much,1.12-.52*much,net+.16*(grain-.5))*.88);foam=max(foam,smoothstep(.055,.0,depth)*smoothstep(.30,.60,shape*.6+grain*.4)*.85);foam*=mix(.80+.25*grain,1.,smoothstep(.02,.2,px));}
    #else
    {float fast=.6+1.4*rush,shoal=smoothstep(.62,.12,depth)*smoothstep(.0,.05,depth),t0=fract(clock*.31),net=0.,grain=noise(q*43.)*.4;
     // White water breaks over the shallows in short, torn lines.
     for(int i=0;i<2;i++){float t=fract(t0+.5*float(i)),k=1.-abs(2.*t-1.);vec2 z=(q-flow_*fast*(t-.5)*3.2+float(i)*11.7)*1.15;grain+=k*noise(z*13.)*.6;z+=.9*vec2(noise(z*1.2+3.),noise(z*1.2+8.));float w1=1.-abs(noise(z)*2.-1.),w2=1.-abs(noise(z*2.7+5.)*2.-1.);net+=k*(w1*w1*.45+w2*w2*.34);}
     net+=grain*.24;float much=rush*(.10+.50*shoal)*(.45+1.1*noise(q*.19));
     foam=smoothstep(.97-.58*much,1.17-.50*much,net)*.92;foam=max(foam,.30*smoothstep(.045,.0,depth)*smoothstep(.35,.6,grain));}
    #endif
    {vec2 z=q+wake.xy*.06;float lace=1.-abs(noise(z*15.+.3*clock)*2.-1.),fine=1.-abs(noise(z*39.-.5*clock)*2.-1.);foam=max(foam,.8*smoothstep(1.02-.62*min(1.3,wake.z),1.30-.36*min(1.3,wake.z),lace*.62+fine*.38+.25*wake.z));}
    foam=clamp(foam,0.,1.);col=mix(col,white,foam);cover=mix(cover,1.,foam*.94);
    float edge=smoothstep(-.004,.03,depth);col*=edge;cover*=edge;
    float veil=1.-exp(-pow(haze*dist,2.));col=mix(col,air*cover,veil);
    gl_FragColor=vec4(col,cover);
    // Straight alpha for the encoder, premultiplied again behind it.
    #include <colorspace_fragment>
   }`})
 mat.userData.emitter=true
 const m=new T.Mesh(g,mat);m.name='Living water';m.frustumCulled=false;m.renderOrder=2;m.userData.crossing=true;root.add(m);void step
 return m
}
