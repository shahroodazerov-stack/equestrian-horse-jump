// Rivers, lakes and the sea of the cross-country landscapes. The bed under
// the water is coloured by the ground itself. This surface adds what lies on
// top: the sky, the woods upside down, the glint of the sun, foam and surf.
import * as T from 'three'
import {V} from './mesh'
import {step,type Relief} from './wild-relief'
import {noiseShader} from './wild-ground'
import type {Skyline} from './wild-peaks'
import {riverOf,tide,waterAt} from '../content/country'
import {wakeShader,wakeUniform} from './shallows'
import {breath,setWind,windShader} from './nature/wind'
import {waterSheets,waveShader,frothSheet,frothShader} from './nature/waves'
import {surfShader} from './nature/strand'
import {footRings} from './nature/foot-rings'
import {tarnOf} from './nature/tarn'
import {breaker} from './nature/breaker'
import {pondSheets,streams} from './nature/streams'
import {pondGlass} from './nature/beaver'
import {lowMist} from './nature/gneiss'
import {mirrorShader,pairMirror} from './nature/mirror'
import {mirrored,mirroredShader} from './nature/mirrored'
import {liveFlow,liveLevel,liveShader} from './nature/living-water'
import {cell,cells} from './physics/water'
import {livingBed,patch,spared,patchUniforms,patchVertex,ringShader} from './nature/living-shaders'

// A crown is mostly its own shade. The colour of one leaf in the sun, mirrored as it is, turns a pond salmon pink.
const crowns=(w:readonly [number,number,number])=>{const l=.3*w[0]+.59*w[1]+.11*w[2],k=l>.06?(.06+(l-.06)*.14)/l:1;return new T.Vector3(w[0]*k,w[1]*k,w[2]*k)}
export function wildWater(sc:T.Scene,root:T.Object3D,r:Relief,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean,range?:Skyline){
 const {f,r:river,l}=riverOf(r.c)!,p:number[]=[],along:number[]=[],index:number[]=[],sea=!!l.strand
 if(sea){
  const x0=r.box.x,x1=r.box.x+r.box.z,m=low?8:4,rows:number[]=[];for(let q=-26;q<130;q+=low?(q<50?2:5):q<46?1:3)rows.push(q);for(const q of [150,190,260,380,600,1000,1700])rows.push(q)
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
 const sands=l.strand?(l.strand+100).toFixed(1):'0.' // beyond this the bed is not surveyed and falls away evenly
 if(!sea)pondSheets(r,p,along,index)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('along',new T.Float32BufferAttribute(along,2));g.setIndex(index)
 setWind(r.c.land);const sheets=waterSheets()
 const sky=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,hills=(sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,fog=sc.fog as T.FogExp2|null,w=r.b.water,built=mirrored(r)
 const tarn=tarnOf(r.c)
 const mat=new T.ShaderMaterial({name:'Living water',side:T.DoubleSide,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  defines:{...built.defines,...(sky?.plate?{SKY:''}:{}),...(sea?{SEA:''}:{}),...(tarn?{TARN:''}:{}),...(range?{PEAKS:''}:{}),...(hills?.map?{HILLS:''}:{}),...(low?{PLAIN:''}:{}),MARCH:low?12:26},
  uniforms:{...built.uniforms,hillMap:hills?.map??{value:null},hillForm:hills?.slope??{value:null},hillSpan:hills?.span??{value:new T.Vector2(0,1)},murk:hills?.murk??{value:1},skyline:{value:range?.map??null},plate:sky?.plate??{value:null},azimuth:sky?.azimuth??{value:0},bias:sky?.bias??{value:1},gain:sky?.gain??{value:1},relief_:{value:r.ground},chart:{value:r.map!},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)},
   sun:{value:sun},key:{value:key},fill:{value:fill},clock,touch:wakeUniform,air:{value:fog?.color??new T.Color(.6,.7,.8)},haze:{value:fog?.density??0},wood:{value:crowns(r.b.wood)},bank:{value:new T.Color(r.b.rich).multiplyScalar(.6)},rush:{value:w.rush},breath,waveMap:{value:sheets.waves},laceMap:{value:sheets.lace},...(tarn?{tarn_:{value:new T.Vector3(tarn.x,-tarn.v,tarn.half)},peat_:{value:new T.Color(...tarn.peat)}}:{}),...(sea?{frothMap:{value:frothSheet()}}:{}),...pairMirror,...patchUniforms()},
  vertexShader:`attribute vec2 along;varying vec3 at3;varying vec2 flow_;uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;uniform float clock;
   ${windShader}${surfShader}${liveShader}${patchVertex}
   void main(){vec4 w=modelMatrix*vec4(position,1.);flow_=along;patchAt(w);
   #ifdef SEA
   // Over the sand the sheet follows the ground. In the water the waves lift it.
   {vec2 uv=clamp((w.xz-box.xy)/box.zw,.001,.999);float D=w.y-texture2D(relief_,(uv*(cells-1.)+.5)/cells).r+max(0.,-w.z-${sands})*.03,up=surfAt(D,w.xz,clock).x;w.y+=mix(max(0.,-D)+.022,up,smoothstep(.0,.16,D));}
   #endif
   at3=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 at3;varying vec2 flow_;uniform sampler2D plate,relief_,chart,skyline,hillMap,hillForm;uniform vec2 hillSpan;uniform float murk;uniform vec4 box;uniform vec2 cells;uniform float azimuth,bias,gain,clock,fill,haze,rush;uniform vec3 sun,key,air,wood,bank;
   ${noiseShader}${wakeShader}${windShader}${waveShader}${surfShader}${mirrorShader}${mirroredShader}${liveShader}${ringShader}${sea?frothShader:''}varying float patch_;
   #ifdef TARN
   uniform vec3 tarn_,peat_;
   #endif
   vec3 heavens(vec3 d){
    #ifdef SKY
    float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),0.).rgb,vec3(2.2)),.9975);return x/(1.-x)*gain;
    #else
    return air;
    #endif
   }
   void main(){
    vec2 q=at3.xz,uv=(q-box.xy)/box.zw;vec4 live_=liveOf(q);
    // A pond beside the ride (nature/rooms.ts) is part of this sheet: nothing runs there and the wind hardly finds it.
    float run_=min(1.,length(flow_)),rush_=rush*run_;
    #if !defined(PLAIN)&&!defined(SEA)
    // Around the horse a finer sheet of the river takes over.
    {vec2 d=abs(q-liveAt.xy);bool in_=liveAt.w>0.&&max(d.x,d.y)<${((cells/2-spared-.6)*cell).toFixed(2)};if(in_!=(patch_>.5))discard;}
    #endif
    bool here=uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.;vec2 hl=texture2D(relief_,(clamp(uv,.0,1.)*(cells-1.)+.5)/cells).rg;
    float depth=here?at3.y-hl.r:9.;
    #ifdef SEA
    float D=(here?${tide.toFixed(3)}-hl.r:0.)+max(0.,-q.y-${sands})*.03;
    // The bed of a beach is never quite even, so still water ends in tongues, not on a line.
    D=tongues(D,q);vec2 swell=surfAt(D,q,clock);vec3 sheet_=swashOf(D,q,clock);float ph=surfPhase(D,q,clock),since=fract(ph);
    // A thin sheet near its edge, a wave farther out.
    float thin=clamp(sheet_.x*.014,-.02,.075);depth=mix(thin,max(thin,D+swell.x),smoothstep(-.01,.10,D));
    #endif
    #ifndef SEA
    depth+=lapAt(q,clock);
    if(patch_<.5)depth+=live_.x;
    #else
    depth+=live_.x*smoothstep(-.01,.06,D);
    #endif
    #ifdef SEA
    // Where the sheet has turned, its froth stays on the sand: rows of bubbles, torn, thinner from second to second.
    if(depth<-.004){
     // The rim is a hand wide on a slope. On flat sand the same rim would be metres wide, so there it is torn and thin.
     float slant=length(vec2(dFdx(D),dFdy(D)))/max(1e-4,length(fwidth(q))*.045),wide_=texture2D(laceMap,q*.071+.4).b;
     float s_=sheet_.z*smoothstep(.02,-.02,D)*mix(.52*smoothstep(.42,.66,wide_),1.,smoothstep(.35,.95,slant));if(s_<.04)discard;
     // It lies as the sheet let it down: a skin that holes eat up, then knots, then nothing. It is a film of bubbles, so the sand shows through.
     vec2 lies_=ridesOf(q,clock),fr_=frothAt(vec2(q.x,q.y+${(l.strand??0).toFixed(1)}-.35*lies_.x*step(lies_.y,.0)),1.-min(1.,s_*1.12),length(fwidth(q)));float net_=fr_.y,a_=fr_.x*smoothstep(.04,.30,s_)*(.42+.44*fr_.y);if(a_<.02)discard;
     float far_=length(at3-cameraPosition),veil_=1.-exp(-pow(haze*far_,2.));vec3 c_=vec3(.76,.78,.77)*(key*max(.25,sun.y)*(.72+.42*net_)+fill)*.3183;gl_FragColor=vec4(mix(c_,air,veil_)*a_,a_);
     #include <colorspace_fragment>
     return;}
    #endif
    if(depth<-.004)discard;
    vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;float px=length(fwidth(q));
    vec3 wake=wakeAt(q,clock)*(1.-liveIn(q));wake.xy*=1.-smoothstep(.05,.17,px);
    vec4 mark_=vec4(0.);float turned=0.;
    if(liveIn(q)>0.){
     #ifndef PLAIN
     mark_=marksOf(q);
     #endif
     // Water that has just been cut boils: small sharp slopes on the back of the waves.
     turned=clamp(live_.y*1.5+length(live_.zw)*.35,0.,1.)*(1.-smoothstep(.02,.09,px));vec2 z=q*3.1+live_.zw*.3;vec4 a=texture2D(waveMap,z*.33+clock*vec2(.05,.031)),e=texture2D(waveMap,z.yx*.71-clock*vec2(.043,.06));
     wake.xy+=1.7*live_.zw*(1.-smoothstep(.10,.40,px))+turned*(.34*(a.xy-.502)*6.667+.26*(e.yx-.502)*6.667)*.5;
     #ifndef PLAIN
     if(mark_.y>.02)wake.xy+=rings(q,clock,mark_.y)*.42*smoothstep(.02,.3,mark_.y)*(1.-smoothstep(.008,.035,px));
     #endif
    }
    // Wind first: dark patches of ripples run between calm slicks that mirror the land.
    float gust=gustAt(q,clock);vec2 s=vec2(0.);float all_=.0004;
    #ifdef SEA
    {vec3 v=sea(q,clock,vec3(.050,.078,.075)*(.3+gust)*(.10+.90*smoothstep(.0,1.1,depth)));s=v.xy;all_+=v.z;
     // The slope of the waves themselves, seawards. The sea lies in the direction of -z.
     float e=.12+.5*px,d=e*.045;s.y-=(surfAt(D+d,q,clock).x-swell.x)/e*smoothstep(1.6,.25,px);all_+=.004*smoothstep(.3,1.6,px);}
    #else
    {vec3 v=sea(q,clock,(vec3(.026,.062,.085)*gust*mix(.050,1.,run_)+vec3(.0022,.0028,.0015)*mix(.40,1.,run_))*(.35+.65*smoothstep(.0,.6,depth)));s=v.xy;all_+=v.z;
     // The current carries its own ripples. Two copies ride downstream and take turns.
     float pull=.004+.062*rush_*(1.+.7*smoothstep(.7,.25,depth))*(.3+.7*smoothstep(.02,.3,depth));if(rush_>.02){float fast=.35+.9*rush_,t0=fract(clock*.22),k=abs(2.*t0-1.);
      for(int i=0;i<2;i++){float t=i==0?t0:fract(t0+.5),m=i==0?1.-k:k;vec2 z=q-flow_*fast*(t-.5)*4.5+float(i)*17.3;z+=.5*(texture2D(laceMap,z*.031).ba-.5)*vec2(1.,0.);
       #ifdef PLAIN
       vec4 a=texture2D(waveMap,z/4.1);vec2 g=(a.xy-.502)*6.667;s+=m*pull*g;all_+=m*pull*pull*.5*max(0.,a.z*11.11-dot(g,g));
       #else
       vec4 a=texture2D(waveMap,z/7.9),e=texture2D(waveMap,(z.yx+vec2(3.7,0.))/4.7);vec2 g=(a.xy-.502)*6.667,h=(e.yx-.502)*6.667;s+=m*pull*(.80*g+.45*h);all_+=m*pull*pull*.5*(.64*max(0.,a.z*11.11-dot(g,g))+.20*max(0.,e.z*11.11-dot(h,h)));
       #endif
      }}}
    #endif
    s+=wake.xy;all_+=.004*turned;vec3 n=normalize(vec3(-s.x,1.,-s.y));
    float c=clamp(-dot(eye,n),.02,1.),rough_=sqrt(all_);vec3 r=reflect(eye,n);r.y=abs(r.y)+rough_*1.2;r=normalize(r);
    float f=.02+.98*pow(1.-c,5.*exp(-2.69*rough_))/(1.+22.7*pow(rough_,1.5));vec3 sky_=heavens(r);
    // A pond gives the blue of the zenith back through its own silt and a thousand small slopes: it is never as deep as the sky above it.
    {float deep_=max(0.,sky_.b-1.50*sky_.g);sky_+=deep_*vec3(.10,.14,-.72);}
    #ifdef HILLS
    // The surveyed hills behind the land, lit as they are there.
    {float e=atan(r.y/length(r.xz)),rise=(e-hillSpan.x)/(hillSpan.y-hillSpan.x);if(rise<1.){float turn=atan(r.x,-r.z)/6.2831853+.5,back=step(.5,turn);vec2 at=vec2((fract(turn*2.)*6112.+16.)/6144.,1.-(back+1.-clamp(rise,.002,.998))*.5);vec4 hc=textureLod(hillMap,at,1.);vec3 hf=textureLod(hillForm,at,1.).rgb,hn=vec3(hf.x*2.-1.,0.,hf.y*2.-1.)*.8;hn.y=sqrt(max(.02,1.-dot(hn.xz,hn.xz)));
     vec3 thin=exp(-200.*pow(500.,hf.z)*vec3(1.55,2.15,3.6)*1e-5*murk);thin*=mix(.22,1.,smoothstep(-.004,.030,e));vec3 veil_=heavens(normalize(vec3(r.x,.085*length(r.xz),r.z)))*1.1;veil_=mix(vec3(dot(veil_,vec3(.3,.6,.1))),veil_,.66);
     float blur=.35*all_*20.;sky_=mix(sky_,pow(hc.rgb,vec3(2.2))/1.6*${(r.b.dye?`vec3(${r.b.dye.map(v=>v.toFixed(2)).join(',')})`:'1.')}*.3183*(key*(max(0.,dot(hn,sun))*.94+.02)+fill)*thin+veil_*(1.-thin),hc.a*smoothstep(1.,1.-clamp(blur,.02,.5),rise));}}
    #endif
    #ifdef PEAKS
    {float e=r.y/length(r.xz),top=texture2D(skyline,vec2(atan(r.z,r.x)/6.2831853,.5)).r*.5,k=e/max(top,.02);vec3 stone=mix(vec3(.045,.06,.045),vec3(.17),smoothstep(.25,.5,k));float az=atan(r.z,r.x),rib=1.-abs(2.*noise(vec2(az*26.+e*11.,e*17.))-1.),lee=smoothstep(.36,.62,noise(vec2(az*19.-e*15.,e*13.+5.))*.65+noise(vec2(az*61.,e*47.))*.35);
     vec3 snow=mix(vec3(.86,.88,.90),vec3(.33,.40,.52),lee*.85);snow=mix(snow,vec3(.19,.185,.18),smoothstep(.70,.88,rib)*.9);stone=mix(stone,snow,smoothstep(.40,.72,k+.3*(noise(vec2(az*60.,e*40.))-.5)));
     sky_=mix(sky_,mix(stone*.3183*(key*.62+fill*.8),air,.34),smoothstep(top+.006,top-.006,e)*step(.03,top));}
    #endif
    // The far bank and its trees, upside down.
    {vec2 dir=normalize(r.xz);float slope=max(.003,r.y/length(r.xz)),go=1.6,hit=0.,up=0.,kind=0.,far=0.;
     #ifdef BUILT
     float house_;vec4 built_=builtIn(q,r,sun,key,fill,house_);
     #endif
vec2 a=q;
     for(int i=0;i<MARCH;i++){a+=dir*go;up=at3.y+length(a-q)*slope;vec2 w=(a-box.xy)/box.zw;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;float ground=textureLod(relief_,(w*(cells-1.)+.5)/cells,0.).r,wide_=max(0.,log2(go*.30)),t=textureLod(chart,w,wide_).a*40.*(1.+.28*wide_);
      // The map knows a tree by its height on squares of two metres. Its outline in the water is that of a crown all the same:
      // boughs of three metres, sprays of one, and holes where the sky comes through, all of them fixed to the place and the height.
      if(t>.5&&up>ground){vec2 e_=vec2(dot(a,vec2(.83,.55)),up);float bough=noise(e_*vec2(.36,.44)+11.),spray_=noise(e_*vec2(1.15,1.3)+3.);t*=1.12-.62*smoothstep(.15,.85,bough*.62+spray_*.38)-.30*smoothstep(.72,.98,(up-ground)/max(t,1.))*spray_;}
      if(ground+t>up){float blur=.25+length(a-q)*rough_*1.1,m=t>.5?smoothstep(-blur,1.2+blur,ground+t-up+.6*(noise(a*1.7)-.4)):smoothstep(-blur,blur*.5+.01,ground-up);if(m>hit){hit=m;kind=step(ground,up);far=length(a-q);}
       // Close in on the edge between the last two steps.
       if(hit>.97){float lo=far-go,hi=far;for(int k=0;k<4;k++){float d=.5*(lo+hi);vec2 b=(q+dir*d-box.xy)/box.zw;if(textureLod(relief_,(b*(cells-1.)+.5)/cells,0.).r+textureLod(chart,b,0.).a*40.>at3.y+d*slope)hi=d;else lo=d;}far=hi;a=q+dir*far;up=at3.y+far*slope;break;}}go=min(go*1.19,${low?'22.':'11.'});}
     // The map knows how tall a tree stands, not how it is built. Boughs and the sky between them break its outline.
     if(kind>.5&&hit>.02){float low1=1e3,top=0.;for(int i=0;i<3;i++){vec2 w=clamp((q+dir*(far+.8+float(i*i)*1.9)-box.xy)/box.zw,0.,1.);float g=textureLod(relief_,(w*(cells-1.)+.5)/cells,0.).r;low1=min(low1,g);top=max(top,g+textureLod(chart,w,0.).a*40.);}
      vec2 b=vec2(dot(a,vec2(.71,-.71))+.35*dot(a,vec2(.71)),up);float tall=max(2.,top-low1),bough=.62*noise(b*.37+3.7)+.38*noise(b*1.15+9.1);
      #ifndef PLAIN
      bough+=.30*(noise(b*3.1)-.5);
      #endif
      float soft=.035+(.10+far*rough_*.8)/tall;hit*=smoothstep(soft,-soft,(up-low1)/tall-(.50+.62*bough));}
     float side=.5-.5*dot(dir,normalize(sun.xz+1e-4));
     // Bare rock where the ground at that place is steep.
     vec2 w=clamp((q+dir*(far+1.5)-box.xy)/box.zw,0.,1.),e_=1./cells;float gx=textureLod(relief_,w+vec2(e_.x,0.),0.).r-textureLod(relief_,w-vec2(e_.x,0.),0.).r,gz=textureLod(relief_,w+vec2(0.,e_.y),0.).r-textureLod(relief_,w-vec2(0.,e_.y),0.).r,steep=(1.-kind)*smoothstep(4.5,9.,length(vec2(gx,gz)))*hit;
     // Crowns differ, and each is dark below and bright where the sun strikes it.
     float own_=noise(a*.052+3.),low_=smoothstep(.2,.9,noise(vec2(dot(a,vec2(.7,-.7)),up)*.42));vec3 crown_=wood*mix(vec3(.62,1.05,1.1),vec3(1.35,.88,.8),own_)*(.45+1.1*low_);${r.c.land==='autumn'?'\n     // Every second oak is green still.\n     crown_=mix(crown_,vec3(.040,.050,.015)*(.45+1.1*low_),smoothstep(.30,.50,noise(a*.047+11.)));':''}
     vec3 tree=mix(mix(bank,crown_,kind),vec3(.25,.235,.21)*(.55+.9*noise(vec2(a.x+a.y,up*.5)*.6)),steep)*.3183*(key*(.10+.62*side)*(.55+.9*noise(a*.8))+fill*.6);
     #ifdef BUILT
     // Whatever stands behind it is hidden, what stands before it hides it.
     if(built_.a>.5&&(hit<.5||house_<far+7.)){tree=built_.rgb;hit=1.;far=house_;}
     #endif
     sky_=mix(sky_,mix(tree,air,1.-exp(-far*haze)),hit*.94);}
    {vec4 own=pairAt(q,s);sky_=mix(sky_,own.rgb,own.a);}
    vec3 col=sky_*f;float cover=f;
    #ifdef TARN
    // Water off the peat is as brown as tea: a hand deep one still sees the stones, a yard deep nothing at all.
    {float tea=(1.-exp(-max(0.,depth)*4.6))*smoothstep(1.25,.70,length(q-tarn_.xy)/tarn_.z)*(1.-f);vec3 brew=mix(peat_*3.4,peat_,smoothstep(.05,.75,depth))*(key*max(.25,sun.y)+fill)*.3183;col+=brew*tea;cover+=tea;}
    #endif
    {vec3 hv=normalize(sun-eye);float v2=.0008+all_*1.4;vec2 gl=hv.xz/hv.y+s;float glint=exp(-dot(gl,gl)/(2.*v2))/(6.2832*v2*pow(hv.y,4.))*(.02+.98*pow(1.-clamp(dot(hv,sun),0.,1.),5.));float open_=here?textureLod(chart,uv,0.).b:1.;
     // Facets that catch the sun come and go. Each lives in a cell of the water that
     // stays a few pixels wide at any distance, so the glitter neither boils nor blurs.
     float star=1.;
     #ifndef PLAIN
     {float l=log2(max(px,.004)*3.2),f=fract(l);star=0.;for(int i=0;i<2;i++){float size=exp2(floor(l)+float(i));vec2 z=q/size,c=floor(z);float r=windHash(ivec2(c)),t=windHash(ivec2(c)+7919);vec2 o=z-c-.5-.5*(vec2(r,t)-.5);float on=pow(.5+.5*sin(clock*(2.5+4.*r)+t*44.),9.);star+=(i==0?1.-f:f)*(.30+on*3.6*smoothstep(.46,.10,length(o))*1.6);}}
     star=mix(1.,star,.85*smoothstep(.0,.006,all_));
     #endif
     col+=key*min(glint*.25/max(.12,c),14.)*open_*star;}
    float open2=here?textureLod(chart,uv,0.).b:1.;vec3 white=vec3(.78,.81,.82)*(key*max(.25,sun.y)*open2+fill)*.3183;float foam=0.;
    #ifdef SEA
    {float R=max(D,0.)/.045,grain=texture2D(laceMap,q*1.7).a,clouds=texture2D(laceMap,q*.043+clock*.004).b;
     // The roller tumbles with the front of the wave. What it leaves behind stays
     // where it is, tears into a net and thins until the next one comes.
     vec2 roll=vec2(q.x*.23,ph*3.1+q.x*.02);float tumble=texture2D(laceMap,roll+vec2(0.,clock*.23)).r*.55+texture2D(laceMap,roll*vec2(3.1,2.3)-clock*.11).b*.45;
     float front=swell.y*smoothstep(.0,.030,since)*exp(-since*8.5)*surfSize(ph,q);foam=smoothstep(.40,.86,front*(.20+1.45*tumble));
     float left=swell.y*exp(-since*2.3)*(.55+.75*clouds)+.10*clouds*smoothstep(2.4,.6,D);
     // On the sand a lip of foam runs ahead of the sheet and strands of it stay behind.
     float lip=max(smoothstep(.34+.5*texture2D(laceMap,q*.37).b,.03,sheet_.x),.62*exp(-max(0.,sheet_.x-.1)*.55))*smoothstep(.13,-.01,D+.07*(texture2D(laceMap,q*.45+.2).b-.5)),skin=smoothstep(.10,-.05,D)*(.08+.62*smoothstep(.50,.80,.62*texture2D(laceMap,vec2(q.x*.021+.3,(q.y+.35*sheet_.x)*.085)).b+.38*texture2D(laceMap,vec2(q.x*.07,q.y*.21)+.6).b)),
      // Where the sand lies flat the lip would be metres wide and one white floor from afar: there it is torn into islands.
      flat_=1.-smoothstep(.30,.95,length(vec2(dFdx(D),dFdy(D)))/max(1e-4,px*.045)),isle=smoothstep(.40,.66,texture2D(laceMap,q*vec2(.09,.17)+.4).b);lip*=mix(1.,.16+.62*isle,max(flat_,smoothstep(.03,.14,px)));left*=smoothstep(-.12,.05,D);
     // The sheet takes its froth up the sand and drags it back: there it is drawn out into streaks, and it bursts on the way.
     vec2 rides=ridesOf(q,clock),onto=vec2(q.x+.5*(clouds-.5),(q.y+${(l.strand??0).toFixed(1)})*mix(1.,.50,rides.y)-.9*rides.x*mix(1.,.62,rides.y));
     vec2 warp=.8*vec2(texture2D(laceMap,q*.05+clock*.011).b,texture2D(laceMap,q*.05-clock*.009+.5).b);
     vec2 fa=frothAt(q*vec2(.62,.86)+warp,1.-min(.80,left*.92),px),fb=frothAt(onto,1.-min(1.,max(lip*1.1,skin*(1.-.55*rides.y))),px);
     fa.x*=smoothstep(.05,.28,left);fb.x*=smoothstep(.06,.26,max(lip,skin));float body_=mix(fa.y,fb.y,step(fa.x,fb.x)),film_=max(fa.x,fb.x),net=texture2D(laceMap,q*.31).b;
     foam=max(foam,film_*mix(.40+.60*body_,1.,smoothstep(.4,1.2,D)));
     // Froth has a body: thin and grey where it frays, white on its knots, and shaded where it leans away from the sun.
     float lump=texture2D(laceMap,q*vec2(.62,.47)+.2*since).b*.5+.5*body_;white*=mix(1.,.52+.72*lump,smoothstep(.16,.03,px)*.9+.1);
     // Far out the wind tips a crest over here and there.
     foam=max(foam,.8*smoothstep(1.2,2.4,D)*smoothstep(.80,.96,texture2D(laceMap,vec2(q.x*.011,q.y*.027)+clock*vec2(.002,.012)).b+.35*(gust-.8))*smoothstep(.35,.7,net));}
    #else
    {float fast=.6+1.4*rush_,shoal=smoothstep(.62,.12,depth)*smoothstep(.0,.05,depth),t0=fract(clock*.21),net=0.,body=0.,grain=texture2D(laceMap,q*1.9).a;
     // White water breaks over the shallows. What it leaves drifts on in rafts that
     // draw out along the stream and thin.
     for(int i=0;i<2;i++){float t=fract(t0+.5*float(i)),k=1.-abs(2.*t-1.);vec2 z=q-flow_*fast*(t-.5)*4.7+float(i)*11.7;vec2 along_=vec2(dot(z,flow_),dot(z,vec2(-flow_.y,flow_.x)));z+=.45*(texture2D(laceMap,z*.09).bb-.5);net+=k*texture2D(laceMap,z*.29).r;body+=k*texture2D(laceMap,along_*vec2(.021,.083)+.31).b;}
     float raft=smoothstep(.60,.95,body),much=rush_*(.10+.42*shoal)*(.25+1.1*body)+.42*rush_*raft;
     foam=smoothstep(1.02-.92*much,1.22-.60*much,net+.10*(grain-.5))*.95;
     // A thin broken line where the water ends.
     foam=max(foam,(.18+.30*rush_)*smoothstep(.022,.004,depth)*smoothstep(.42,.85,texture2D(laceMap,q*.43).r+.3*gust));}
    #endif
    {vec2 z=q+wake.xy*.06;float lace=1.-abs(noise(z*15.+.3*clock)*2.-1.),fine=1.-abs(noise(z*39.-.5*clock)*2.-1.);foam=max(foam,.8*smoothstep(1.02-.62*min(1.3,wake.z),1.30-.36*min(1.3,wake.z),lace*.62+fine*.38+.25*wake.z));}
    if(max(live_.y,mark_.a)>.004){
     // White water behind each leg: a dense crown that tears into a net and thins.
     vec2 z=q+live_.zw*.05;float net_=texture2D(laceMap,z*.93+clock*.006).r*.55+texture2D(laceMap,z*2.6-clock*.009).r*.45,fine_=texture2D(laceMap,z*7.3).r,f_=max(1.-exp(-2.6*live_.y),.80*mark_.a);
     float white_=smoothstep(.66-.52*f_,.98-.56*f_,net_*.9+.42*(fine_-.35)+.10*f_);foam=max(foam,.90*white_*smoothstep(.02,.14,f_));
     // Bubbles that went under show as a pale cloud below the surface.
     float pale=.11*smoothstep(.04,.75,f_)*(1.-foam);col=mix(col,white*vec3(.36,.34,.28),pale);cover=mix(cover,1.,pale*.8);}
    foam=clamp(foam,0.,1.);{float lit_=clamp(.72+.75*dot(normalize(vec3(-live_.z*1.6-wake.x*.5,1.,-live_.w*1.6-wake.y*.5)),sun)-.30*sun.y,.45,1.35)*(.62+.38*texture2D(laceMap,q*5.1).r);white*=mix(1.,lit_,liveIn(q));}
    col=mix(col,white,foam);cover=mix(cover,1.,foam*.94);
    float edge=smoothstep(-.004,.03,depth);col*=edge;cover*=edge;
    float veil=1.-exp(-pow(haze*dist,2.));col=mix(col,air*cover,veil);
    gl_FragColor=vec4(col,cover);
    // Straight alpha for the encoder, premultiplied again behind it.
    #include <colorspace_fragment>
   }`})
 mat.userData.emitter=true
 const m=new T.Mesh(g,mat);m.name='Living water';m.frustumCulled=false;m.renderOrder=2;root.add(m)
 footRings(root,r,{sun,key,fill,clock})
 if(sea)breaker(root,mat,l.strand!,sands,low)
 livingBed(root,new T.Color(...(sea?[.34,.285,.20]:[.205,.142,.080]) as [number,number,number]),sea?.38:1)
 // The sheet around the horse. The physics says where it lies, the river how high.
 if(!low&&!sea){
  const near=new T.Mesh(patch(),mat);near.name='River around the horse';near.frustumCulled=false;near.renderOrder=2;near.visible=false;root.add(near)
  const level=(x:number,z:number)=>river.level(f.local(x,-z)[0]),o=f.at(0,0)
  near.userData.settle=(x:number,z:number)=>{
   const L=level(x,z);liveLevel.value.set(L,level(x+1,z)-L,level(x,z+1)-L)
   const s=f.local(x,-z)[0],c1=(river.centre(s+2)-river.centre(s-2))/4,k=Math.hypot(1,c1),d=f.at(1,c1);liveFlow.value.set((d[0]-o[0])/k,-(d[1]-o[1])/k)
  }
 }
 // Where the pair can be mirrored: over water, and on sand that the sea has wetted.
 m.userData.level=(x:number,z:number)=>{if(sea)return -z>l.strand!-34&&r.height(x,-z)<tide+1?Math.max(tide,r.height(x,-z)):undefined;const w=waterAt(r.c,x,-z);return w!==undefined&&r.height(x,-z)<w+.6?w:undefined}
 streams(sc,root,r,{key,fill,sun,clock,low})
 pondGlass(root,r,{key,fill,sun,clock,low})
 lowMist(root,r,fog?.color??new T.Color(.6,.7,.8),sun,key,clock,low)
 void step
 return m
}
