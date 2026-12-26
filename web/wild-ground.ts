// The surface of a cross-country landscape: twelve scans, chosen point by
// point from slope, shade, water and the tread of the track.
import * as T from 'three'
import {picture} from './view/textures'
import {step,type Relief} from './wild-relief'
import {roomsOf} from './nature/rooms'
import {wayOf} from './nature/progress'
import {layer} from './wild-lands'
import {breath,setWind,windShader} from './nature/wind'
import {waterSheets,waveShader} from './nature/waves'
import {ribs,surfShader} from './nature/strand'
import {mirrorShader,pairMirror} from './nature/mirror'
import {bend,grazed,moorShader,tussocks} from './nature/moor'
import {aprons,strewn} from './nature/apron'
import {floorOf} from './nature/trunks'
import {living,swardLight,turfOf,tussockShader} from './nature/tussock'
import {mireShader} from './nature/mire'
import {ringKeep} from './nature/gneiss'
import {churnShader,heldShader,keepsAt,lieMap,trackShader,treads,weather} from './nature/track'
import {laidMap,laidShader,poachShader} from './nature/treads'
import {rainedShader} from './nature/rained'

let sheets:[T.DataArrayTexture,T.DataArrayTexture]|undefined,going:Promise<void>|undefined
// Colour and slopes of twelve scans.
export const twelve=(name:string)=>Promise.all([picture(name,{srgb:true,layers:12,repeat:true}),picture(name+'-n',{layers:12,repeat:true})]) as Promise<[T.DataArrayTexture,T.DataArrayTexture]>
export const loadWildGround=()=>going??=twelve('wild/ground').then(p=>{sheets=p}).catch(e=>{going=undefined;throw e})
export const wildSheets=()=>sheets
// h2 at the four corners at once: the same sums, and Windows takes a third less time for the grass,
// which asks for this noise sixty times (tools/windows-shaders).
export const noiseShader=`
 float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
 float noise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 x=fract((i.x+vec4(0.,1.,0.,1.))*.1031),y=fract((i.y+vec4(0.,0.,1.,1.))*.1030),d=x*(y+33.33)+y*(x+33.33);x+=d;y+=d;x=fract((x+y)*x*13.7);vec2 r=mix(x.xz,x.yw,f.x);return mix(r.x,r.y,f.y);}
 vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),e=h2(i+1.);
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
`
// Mean of each scan in linear light, so a tint can set its colour.
const mean=[[.131,.231,.025],[.118,.152,.030],[.413,.295,.192],[.169,.096,.030],[.059,.037,.014],[.151,.146,.095],[.213,.178,.141],[.222,.170,.106],[.245,.149,.084],[.282,.242,.110],[.524,.364,.246],[.190,.150,.104]]
const size=[2.1,2.4,3,2.6,2.2,3.6,2.6,3.4,3.2,2.6,8.5,3]
// What lies under the crowns: the colour of dead needles or leaves in linear light, and the share of moss.
const needles:Record<string,readonly [number,number,number,number]>={alps:[.134,.091,.047,.52],blossom:[.148,.098,.056,.40],heather:[.134,.090,.048,.56],bluegrass:[.138,.092,.046,.52],lavender:[.158,.118,.074,0],autumn:[.132,.086,.045,.24]}
// Dew: how much of the night is still on the grass. It lies longest where the land is hollow, and the horses of this morning have
// drawn a dark line through it.
const dews:Record<string,number>={alps:.55,bluegrass:.80,blossom:.60,jungle:.50,autumn:.60,heather:.35}
// Soil that has a colour of its own, in linear light: the red laterite of Rio, and the pale dust of tufa in the Alban hills.
const soils:Record<string,readonly [number,number,number]|undefined>={jungle:[.170,.043,.0155],lavender:[.205,.163,.108]}
const N=64,LOD=[1,2,4,8]
// A graphics card reads sixteen pictures in one shader, shadow maps and all, and the ground had come to eighteen: on
// a real card it would not have started. Four small sheets that tile and are of one size lie in one picture now:
// waves, the net of light in water, tussocks, hoof prints. The shaders still call them by their names.
const packs=['waveMap','laceMap','moorMap','treadMap'] as const
let pack:T.DataArrayTexture|undefined
const packed=()=>{
 if(pack)return pack
 const w=waterSheets(),all=[w.waves,w.lace,tussocks(),treads()].map(t=>t.image as {data:Uint8Array,width:number,height:number}),{width,height}=all[0],data=new Uint8Array(4*width*height*all.length)
 all.forEach((t,i)=>{if(t.width!==width||t.height!==height)throw Error('The small sheets of the ground are not of one size');data.set(t.data,4*width*height*i)})
 const t=new T.DataArrayTexture(data,width,height,all.length);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return pack=t
}
// Who writes one of these names, here or in a shader that is added later (living-shaders.ts), means a leaf of the pack.
const unpack=(shader:string)=>`#undef texture2D
#define texture2D tex_
${packs.map((n,i)=>`#define ${n} ${i}.`).join('\n')}
uniform highp sampler2DArray pack_;
vec4 tex_(highp sampler2D s,vec2 p){return texture(s,p);}
vec4 tex_(highp sampler2D s,vec2 p,float b){return texture(s,p,b);}
vec4 tex_(float l,vec2 p){return texture(pack_,vec3(p,l));}
`+shader.replace(/uniform sampler2D ([^;]+);/g,(all,names:string)=>{const left=names.split(',').map(n=>n.trim()).filter(n=>!packs.includes(n as never));return left.length===names.split(',').length?all:left.length?`uniform sampler2D ${left.join()};`:''})
// Where the pair is, for those who are only told the time.
export const seat={at:undefined as T.IUniform<T.Vector3>|undefined}
export function groundMaterial(r:Relief,sun:T.Vector3,focus:T.IUniform,clock:T.IUniform,low:boolean){
 const {b}=r,[pic,rel]=sheets??[],colour=(h:number)=>new T.Color(h)
 // Under bamboo and cedars no petals lie, but long straw-coloured leaves, and brown needles.
 const groves=r.c.land==='blossom'?'float grove_=0.;vec3 dropped_=vec3(.36,.27,.13);'+roomsOf(r.c).filter(o=>o.kind==='wood'&&!o.roof?.[0]?.[0].startsWith('cherry')).map(o=>{const way=wayOf(r),n=Math.ceil((o.to-o.from)/30),at=Array.from({length:n+1},(_,i)=>{const p:[number,number,number]=[0,0,0];way.point(o.from+(o.to-o.from)*i/n,0,p);return [p[0],-p[1]]});return at.slice(1).map((b,i)=>{const a=at[i],f=(v:number)=>v.toFixed(2);return `{vec2 e=vec2(${f(b[0]-a[0])},${f(b[1]-a[1])}),s_=q-vec2(${f(a[0])},${f(a[1])});float l_=length(s_-e*clamp(dot(s_,e)/dot(e,e),0.,1.)),w_=smoothstep(26.,15.,l_+5.*noise(q*.31));${o.culms?'':'dropped_=mix(dropped_,vec3(.19,.098,.045),step(.01,w_));'}grove_=max(grove_,w_);}`}).join('')}).join('\n')+'\n':''
 // Two places with a ground of their own. Montana: two summers ago a wood burnt here, and between the black stems lies ash with
 // the first green in it. The Highlands: inside the ring of stones sheep have kept the grass as short as moss.
 const seg=(from:number,to:number)=>{const way=wayOf(r),n=Math.ceil((to-from)/28),p:[number,number,number]=[0,0,0],at=Array.from({length:n+1},(_,i)=>{way.point(from+(to-from)*i/n,0,p);return [p[0],-p[1]]});return at.slice(1).map((b,i)=>`{vec2 e=vec2(${(b[0]-at[i][0]).toFixed(2)},${(b[1]-at[i][1]).toFixed(2)}),s_=q-vec2(${at[i][0].toFixed(2)},${at[i][1].toFixed(2)});l_=min(l_,length(s_-e*clamp(dot(s_,e)/dot(e,e),0.,1.)));}`).join('')}
 const burnt=r.c.land==='alps'?roomsOf(r.c).find(o=>o.place==='burnt'):undefined,ring=r.c.land==='heather'?ringKeep(r)[0]:undefined
 const own_ground=burnt?`{float l_=99.;${seg(burnt.from+4,burnt.to-4)}if(l_<34.){float a_=noise(q*.23+7.)*.5+noise(q*.9+2.)*.3+n1*.2,ash_=smoothstep(2.9,4.9,l_+3.2*(mid-.5))*smoothstep(31.,21.,l_+7.*(noise(q*.17)-.5))*(1.-shore)*(1.-rock)*(1.-worn);
     vec3 burnt_=mix(vec3(.030,.026,.023),vec3(.115,.108,.100),smoothstep(.42,.66,a_))*(.55+.9*noise(q*7.3))*(1.-.35*smoothstep(.55,.8,noise(q*23.)));float back_=smoothstep(.56,.70,noise(q*.55+40.)*.6+noise(q*2.7+8.)*.4);col=mix(col,mix(burnt_,vec3(.070,.105,.030)*(.6+.8*n1),.62*back_),.90*ash_);g_*=1.-.75*ash_;cavity=mix(cavity,.9,.5*ash_);}}`
  :ring?`{float l_=distance(q,vec2(${ring.x.toFixed(2)},${(-ring.v).toFixed(2)})),in_=smoothstep(${ring.r.toFixed(1)},${(ring.r*.72).toFixed(1)},l_+5.*(mid-.5))*g_;col=mix(col,vec3(.055,.075,.022)*(.55+.55*noise(q*3.1)+.5*noise(q*11.)),.78*in_);}`:''
 const own_soil=soils[r.c.land!],m=new T.MeshStandardMaterial({roughness:.95}),far=low?46:92,sandy=b.bank===layer.sand,soil=own_soil?own_soil.map(v=>v.toFixed(3)).join():(b.trailTint.map((v,i)=>(v*(r.c.land==='autumn'?[.76,.87,.94][i]:1)*mean[b.trail===layer.turf?layer.trail:b.trail][i]*(b.trail===layer.turf?.75:.62)).toFixed(3))).join(','),wild=grazed[r.c.land!];setWind(r.c.land);seat.at=focus;const lawn=aprons(r.c,r.box),under=floorOf(r),needle=needles[r.c.land!],chips=(strewn[r.c.land!]?.tint??[.40,.275,.150]).map(v=>v.toFixed(3)).join()
 const uniforms={sheet:{value:pic},slopes:{value:rel},chart:{value:r.map!},relief_:{value:r.ground},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)},rich:{value:living(b.rich,r.c.land)},pale:{value:living(b.pale,r.c.land)},
  deep:{value:colour(b.water.deep)},shallow:{value:colour(b.water.shallow)},sunAt:{value:sun},sheen_:{value:swardLight(sun)*(r.c.land==='alps'?.84:1)},focus,clock,breath,pack_:{value:packed()},laidMap:{value:laidMap(r)},weather,...(sandy?{ribMap:{value:ribs()},...pairMirror}:{}),...(wild?{lieMap:{value:lieMap(r)}}:{}),...lawn.uniforms,...under.uniforms,means:{value:mean.map(v=>new T.Vector3(...v))}}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  // The tiles of a batch stand where they stand. Without a place for each of them the shader reads two pictures fewer.
  s.vertexShader='varying vec3 at3,up3;\n'+s.vertexShader.replace('#include <batching_pars_vertex>','').replace('#include <batching_vertex>','#ifdef USE_BATCHING\n mat4 batchingMatrix=mat4(1.);\n#endif').replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;up3=normal;')
  s.fragmentShader=`varying vec3 at3,up3;uniform highp sampler2DArray sheet,slopes;uniform sampler2D chart,relief_,laidMap;uniform vec4 box;uniform vec2 cells;uniform vec3 rich,pale,deep,shallow,sunAt,focus,means[12];uniform float clock,sheen_;
   ${low?'#define PLAIN':''}
   ${noiseShader}${windShader}${waveShader}${sandy?surfShader+mirrorShader+'uniform sampler2D ribMap;float mirror_;':''}${wild?'':'uniform vec3 weather;'}${heldShader}${laidShader}${churnShader(wild?r.c.land:undefined)}${wild?moorShader(low)+trackShader(r,low):''}${lawn.shader}${poachShader(r.box,strewn[r.c.land!]?.kind===2?-1:1)}${under.shader}${tussockShader(r.c.land)}${r.c.land==='jungle'?'\n   // How much red earth lies open here. Against a low sun it would else shine as pale as skin.\n   float red_=0.;':''}
   const float size_[12]=float[12](${size.map(v=>v.toFixed(1)).join(',')});
   vec3 lay_,sumC,dx3,dy3;vec2 sumN;float sumW,sumA,open_,shine,cavity,still_,sward_=0.,lean_=1.,high_=.5,mire_=0.,leaves_=0.;
   void lay(float w,int l,vec2 p,vec2 px,vec2 py,vec3 tint,float flat_){
    if(w<.01)return;float k=1./size_[l];vec4 c=textureGrad(sheet,vec3(p*k,float(l)),px*k,py*k);vec3 n=textureGrad(slopes,vec3(p*k,float(l)),px*k,py*k).xyz;high_=c.a;
    // Sand keeps its grain but not the twigs and shells of the scan, which would repeat.
    if(l==${layer.sand}){float g=dot(c.rgb,vec3(.3,.6,.1))/dot(means[${layer.sand}],vec3(.3,.6,.1));c.rgb=mix(means[${layer.sand}]*clamp(g,.72,1.24),c.rgb,.16);}
    w=pow(w,1.4)*exp(5.*(c.a-.5)*w*(1.-w)*4.);sumC+=w*c.rgb*tint;sumN+=w*(n.xy*2.-1.)*flat_;sumA+=w*n.z;sumW+=w;}
   // Turf seen from above: matted blades, thatch and the small shade between them. A blade is finer than a pixel from four
   // metres on, and a plain mipmap would leave flat paint there. So the pattern grows with the pixel, one octave melting
   // into the next, and only its contrast falls off: from bunch to bunch, as the eye gathers it.
   void turf(float w,vec2 p,vec2 px,vec2 py,vec3 green,float d){
    if(w<.01)return;float foot=sqrt(length(px)*length(py)),z=clamp(log2(max(foot/.0034,1.)),0.,1.99),k=floor(z),part=smoothstep(.15,.85,z-k),s0=exp2(-k)/${size[1].toFixed(1)},s1=s0*.5,far_=mix(1.,.72,smoothstep(5.,15.,d))*(1.-smoothstep(16.,85.,d));
    mat2 R0=k<.5?mat2(1.,0.,0.,1.):k<1.5?mat2(.777,-.629,.629,.777):mat2(.208,-.978,.978,.208),R1=k<.5?mat2(.777,-.629,.629,.777):k<1.5?mat2(.208,-.978,.978,.208):mat2(-.454,-.891,.891,-.454);
    vec3 u0=vec3(R0*p*s0+k*.37,${layer.meadow}.),u1=vec3(R1*p*s1+(k+1.)*.37,${layer.meadow}.);vec2 x0=R0*px*s0,y0=R0*py*s0,x1=R1*px*s1,y1=R1*py*s1;
    vec4 c=mix(textureGrad(sheet,u0,x0,y0),textureGrad(sheet,u1,x1,y1),part);vec3 n0=textureGrad(slopes,u0,x0,y0).xyz,n1=textureGrad(slopes,u1,x1,y1).xyz;vec2 n=mix((n0.xy*2.-1.)*R0,(n1.xy*2.-1.)*R1,part);
    vec3 r=c.rgb/means[${layer.meadow}];float l=dot(r,vec3(.3,.6,.1));r=mix(vec3(l),r,.55);r=mix(vec3(1.),pow(max(r,vec3(.02)),vec3(mix(1.,1.30,part*(1.-part)*4.))),mix(.14,.95,far_));
    w=pow(w,1.4)*exp(5.*(c.a-.5)*w*(1.-w)*4.);sumC+=w*green*r;sumN+=w*n*.9*far_;sumA+=w*mix(1.,mix(n0.z,n1.z,part),far_);sumW+=w;}
  ${b.trail===layer.trail?mireShader(size[layer.trail],!!wild,low):'float pond_=0.,brim_=0.,shut_=1.,soaked_=0.;vec2 drops_=vec2(0.);'}\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 q=at3.xz,uv=(q-box.xy)/box.zw;vec4 ch=texture2D(chart,uv);vec2 hl=texture2D(relief_,(uv*(cells-1.)+.5)/cells).rg;
    float d=length(vViewPosition),away=smoothstep(22.,120.,d),route=ch.r*16.,wood=ch.g,still=hl.g-at3.y,depth=still,path=0.;
    dx3=dFdx(at3);dy3=dFdy(at3);vec2 px=dx3.xz,py=dy3.xz;
    ${sandy?'still=tongues(still,q);depth=still;':'if(still>-.4)depth+=lapAt(q,clock);'}
    // Under water the eye does not look straight on. The ray bends down at the
    // surface, the bed seems to rise, and every ripple shifts the stones.
    if(depth>0.){
     vec3 ray=at3-cameraPosition;float top=hl.g+depth-still,k=clamp((cameraPosition.y-top)/max(.02,cameraPosition.y-at3.y),0.,1.);vec2 S=cameraPosition.xz+ray.xz*k;ray=normalize(ray);
     vec2 tilt_=vec2(0.);${low?'':'if(d<70.)tilt_=sea(S,clock,vec3(.026,.062,.06)*gustAt(S,clock)+vec3(.004,.006,.004)).xy;'}
     vec3 down=refract(ray,normalize(vec3(-tilt_.x,1.,-tilt_.y)),.752);float n=depth;q=S+down.xz/max(.3,-down.y)*n;
     // The bed lies higher or lower there than where the straight line ends.
     vec2 there=texture2D(relief_,((q-box.xy)/box.zw*(cells-1.)+.5)/cells).rg;n=clamp(mix(top-there.r,depth,.15),.0,30.);q=S+down.xz/max(.3,-down.y)*n;depth=max(.001,n);px*=k;py*=k;path=n/max(.35,-down.y)+n*1.15;
    }
    open_=1.;float n1=noise(q*.93)*.5+noise(q*3.1)*.3+noise(q*9.7)*.2,big=noise(q*.021+7.)*.5+noise(q*.083)*.3+noise(q*.31)*.2,mid=noise(q*.37+23.)*.55+noise(q*1.3+5.)*.45;
    vec3 N=normalize(up3);float tilt=1.-N.y;vec4 kept=apron(q,n1,mid),poach_=poachAt(q,n1);kept.z=poach_.z;kept.w=max(poach_.x*1.7,kept.w*poach_.w);float fresh=fresh_;float mown=kept.x*step(depth,-.02);wood*=1.-mown;
    // No mower drives along the side of a bank.
    {float side=1.-smoothstep(.06,.19,tilt+.13*(noise(q*.83+3.)-.5)+.07*(n1-.5));mown*=side;kept.w*=side;}
    sumC=vec3(0.);sumN=vec2(0.);sumW=sumA=1e-4;${wild?.hang?'float hang_=0.,sageK=0.,sageS=0.;vec3 sage_=vec3(0.);':''}
    // How the ground lies here against that around it: metres above it, on a crest more than nothing.
    ${sandy||r.c.land==='lavender'?`float rise_;{vec2 e_=${sandy?'8.':'17.'}/(box.zw*cells/(cells-1.)),u_=(uv*(cells-1.)+.5)/cells;rise_=hl.r-.25*(texture2D(relief_,u_+vec2(e_.x,0.)).r+texture2D(relief_,u_-vec2(e_.x,0.)).r+texture2D(relief_,u_+vec2(0.,e_.y)).r+texture2D(relief_,u_-vec2(0.,e_.y)).r);}`:''}${r.c.land==='lavender'?'dip_=clamp(-rise_*2.2,-1.,1.);':''}
    // One meadow, one green (nature/tussock.ts). What is smaller than ten metres is grass and not colour.
    vec3 grass=meadowAt(q,rich,pale,tilt),green_=grass;vec4 laid_=laidAt(texture2D(laidMap,uv),q,route);laid_.x*=1.-.35*mown;
    // How far from the middle of the forty, in metres. Where nobody rode it is as far as the way.
    float churn_=churnAt(q,laid_.y*(1.-mown),wood),fine2_=noise(q*9.7)*.55+noise(q*23.)*.45,ribbon_=laid_.x,off_way=${sandy?'route':'mix(route,abs(laneU_)*1.22,step(abs(laneU_),2.9)*step(route,5.))'};
    // Beside the lens it is the blades themselves that lie flat; what one sees between them stays dark.
    grass=bruised(grass,ribbon_*smoothstep(3.,14.,d));
    // Laid grass has two sides. Looked at the way they galloped it turns its broad back to the lens and is light, against it one
    // looks between the leaves and it is dark; and with a low sun behind them it shines.
    float along_=dot(normalize(q-cameraPosition.xz),laid_.zw),sunward_=dot(laid_.zw,normalize(sunAt.xz));
    grass*=1.+ribbon_*smoothstep(2.,12.,d)*(.08*along_+.05*along_*sunward_);
    ${low&&!sandy?`// Few blades stand here, and the drawn ground alone was greyer than a sward that is made of leaves: as deep as that one, then.
    grass*=mix(${r.c.land==='bluegrass'?'vec3(.68,.88,.84)':'vec3(1.,1.02,.80)'},vec3(1.),smoothstep(20.,70.,d));`:''}
    float rock=smoothstep(${(.40-.16*b.hills.crag).toFixed(3)},${(.52-.16*b.hills.crag).toFixed(3)},tilt+.16*(n1-.5)+.05*(big-.5));
    float shore=smoothstep(-.62,-.10,depth+.34*(n1-.5)),worn=0.,verge=0.,over=9.,fine=0.,torn=-1.;
    // The track: bare in the middle, with grass creeping back in.
    {float fine_=1.-smoothstep(18.,60.,d),tear=mix(.5,noise(q*4.7+2.)*.62+noise(q*11.3)*.38,.3+.7*fine_)*.62+noise(q*1.7+13.)*.38,edge=edgeAt(q,churn_)+(.45+.55*churn_)*(tear-.5)+.20*(mid-.5);over=off_way-edge-.08;fine=fine_;
     // Bare where most of them galloped. Turf holds on in islands. The fringe is wide here, and the relief of both layers cuts it.
     torn=tornAt(q,off_way,mid,fine_,${keepsAt(b.bare,r.c.land)},churn_);worn=smoothstep(mix(-.40,-.20,fine_),mix(.58,.30,fine_),torn)*.97;
     worn=mix(worn,max(kept.w*(.55+.6*n1),worn*${r.c.land==='jungle'?'.96':'.45'}),mown);${r.c.land==='jungle'?'red_=worn;':''}verge=smoothstep(3.4,1.2,route+1.1*(n1-.5));}
    vec2 out_=vec2(0.,1.);vec4 root_=vec4(0.);if(wood>.03&&d<70.){root_=rootAt(q)*(1.-smoothstep(45.,70.,d));}
    float leafy=${needle?['bluegrass','alps','heather','autumn'].includes(r.c.land!)?'max(littered(q,wood,n1),.75*root_.x)':'max(littered(q,wood,n1),.75*root_.x)':'smoothstep(.22,.62,wood+.30*(n1-.5))'}*(1.-${b.litter===layer.leaves?'.55':'.80'}*verge)${sandy?'*smoothstep(10.,15.5,route+3.*(mid-.5))*smoothstep(1.2,2.6,-depth)':''};
    // It has no edge: where it grows thin one sees single leaves and needles between the grass.
    if(leafy>.004&&leafy<.996){float leaf_=noise(q*13.)*.60+noise(q*31.+4.)*.40,near_=1.-smoothstep(14.,44.,d);leafy=mix(leafy,smoothstep(-.10,.10,leafy*1.16-.08-smoothstep(.20,.80,leaf_)),near_);}
    float g_=(1.-rock)*(1.-shore)*(1.-leafy)*(1.-worn);
    ${b.bank===layer.sand?`lay(g_,${layer.sand},q,px,py,vec3(.65,.515,.345)/means[${layer.sand}]*(.95+.10*mid),1.);`:`turf(g_,q,px,py,grass,d);sward_=g_*(1.-.35*away);{vec2 to_=q-cameraPosition.xz;lean_=1.+.16*dot(to_,normalize(sunAt.xz))/max(length(to_),.1)*smoothstep(4.,16.,d);}`}
    ${needle?`// Needles, bark and twigs, with cushions of moss where the ground stays damp.
    float cushion=smoothstep(.60-.40*${needle[3].toFixed(2)},.76-.40*${needle[3].toFixed(2)},noise(q*.31+71.)*.44+noise(q*1.3+17.)*.30+noise(q*11.)*.26)*(1.-root_.x);
    lay(leafy*(1.-rock)*(1.-shore)*(1.-worn)*(1.-${b.litter===layer.leaves?'.62*cushion-.30':'cushion'}),${layer.litter},q,px,py,vec3(${needle.slice(0,3).join(',')})/means[${layer.litter}]*(.84+.32*mid)*mix(1.,.72,root_.x),1.3);`:'float cushion=1.;'}
    lay(leafy*(1.-rock)*(1.-shore)*(1.-worn)${needle?b.litter===layer.leaves?'*(.45+.55*cushion)':'*cushion':''},${b.litter},q,px,py,vec3(${b.litter===layer.moss?r.c.land==='bluegrass'?'.30,.45,.27':'.42,.50,.30':b.litter===layer.dry?'.46,.46,.36':b.litter===layer.leaves?'1.05,.88,.72':'1.15,1.1,.9'})*(.88+.24*mid),1.);
    // Chips of pale wood or sharp sand where the horses take off and land.
    // Towards the edge it thins out grain by grain, and in the middle hooves have mixed it with the soil.
    float grit_=abs(kept.z)*mown,loose_=0.;
    if(grit_>.01){float near_=1.-smoothstep(.008,.05,max(length(dx3),length(dy3))),crumb=mix(.5,smoothstep(.22,.78,noise(q*31.)*.55+noise(q*73.)*.45),near_),wide_=mix(.42,.10,near_),k=smoothstep(-wide_,wide_,grit_*1.12-.06-mix(.10,.90,crumb));
     float churned=smoothstep(.48,.70,noise(q*1.6+17.)*.55+noise(q*4.7)*.3+noise(q*13.)*.15)*.75;vec3 used_=mix(vec3(1.),vec3(.60,.565,.52),churned)*(.86+.26*noise(q*.9+41.));sumC*=1.-k;sumN*=1.-k;sumA*=1.-k;sumW*=1.-k;g_*=1.-k;if(kept.z>0.)lay(k,${layer.litter},q*1.9,px*1.9,py*1.9,vec3(${chips})/means[${layer.litter}]*(.80+.4*mid)*used_,1.3);else{
      // Crushed stone, no piece larger than a thumb, trodden into its own dust. Two throws of the shovel that lie across each other.
      vec3 tint=vec3(${chips})/means[${layer.gravel}]*(.86+.28*mid)*used_;float other=smoothstep(.38,.62,noise(q*1.1+53.)*.6+noise(q*4.3+7.)*.4);mat2 T_=mat2(.866,.5,-.5,.866);
      lay(k*(1.-other)+.001,${layer.gravel},q*3.3,px*3.3,py*3.3,tint,.55);lay(k*other+.001,${layer.gravel},T_*q*2.7+.31,T_*px*2.7,T_*py*2.7,tint,.55);
      float dust=smoothstep(.40,.66,noise(q*2.3+19.)*.5+noise(q*7.1+3.)*.5)*.50;sumC=mix(sumC,vec3(${chips})*sumW*(.92+.24*noise(q*37.))*used_,dust*k);sumN*=1.-.75*dust*k;sumA=mix(sumA,sumW,dust*k*.8);loose_=k*near_;}}
    if(rock>.01){vec2 qr=abs(N.x)>abs(N.z)?vec2(q.y,at3.y):vec2(q.x,at3.y),rx=abs(N.x)>abs(N.z)?vec2(dx3.z,dx3.y):dx3.xy,ry=abs(N.x)>abs(N.z)?vec2(dy3.z,dy3.y):dy3.xy;lay(rock*(1.-shore),${b.rock},qr,rx,ry,${b.rock===layer.cliff?`vec3(.30,.285,.26)/means[10]*(.75+.5*big)`:'vec3(.9+.3*big)'},1.1);}
    ${wild?.scree?`{// Below the crags lies what the frost has broken off.
     float scree=smoothstep(.16,.30,tilt+.10*(big-.5))*(1.-rock)*smoothstep(.46,.58,noise(q*.055+33.)*.7+noise(vec2(q.x+q.y,q.x-q.y)*.21)*.3)*smoothstep(5.,9.,route)*(1.-shore)*${wild.scree.toFixed(2)};g_*=1.-scree;lay(scree,${layer.pebbles},q*.62,px*.62,py*.62,vec3(.62,.60,.57)/means[${layer.pebbles}]*.42*(.7+.6*mid),1.5);}`:''}
    ${wild?.hang?`// Where a bank is too steep for turf everything hangs down the slope: bunch grass in tongues, runs of scree, ribs of
    // rock, soil under the lip, and sage in single cushions. Seen from the side and not from above, or it would smear.
    {float hang=smoothstep(.060,.125,tilt+.06*(big-.5)+.035*(n1-.5))*(1.-rock)*(1.-shore)*(1.-mown)*smoothstep(5.,10.,route)*${wild.hang.toFixed(2)};
     if(hang>.01){
      bool east=abs(N.x)+.10*(n1-.5)>abs(N.z);vec2 p_=vec2(east?q.y:q.x,at3.y*1.15),gx_=east?vec2(dx3.z,dx3.y*1.15):vec2(dx3.x,dx3.y*1.15),gy_=east?vec2(dy3.z,dy3.y*1.15):vec2(dy3.x,dy3.y*1.15);
      float bow=1.6*(noise(p_*vec2(.05,.09)+7.)-.5),a_=noise(vec2(p_.x*.21+bow,p_.y*.030)+3.)*.46+noise(vec2(p_.x*.62+bow*2.,p_.y*.085)+11.)*.32+noise(vec2(p_.x*2.1,p_.y*.31)+5.)*.22,fine2=noise(vec2(p_.x*3.7,p_.y*.9)+31.)*.55+noise(vec2(p_.x*8.3,p_.y*2.6))*.45;fine2=mix(fine2,.5,smoothstep(60.,200.,d));
      float steep_=smoothstep(.09,.26,tilt),run_=smoothstep(.50,.58,a_+.17*(steep_-.5)+.10*(fine2-.5)+.10*(big-.5)),rib=smoothstep(.565,.61,noise(vec2(p_.x*.085+bow,p_.y*.055)+61.)*.52+noise(p_*vec2(.33,.21)+17.)*.30+noise(p_*vec2(1.2,1.6)+2.)*.18+.17*(steep_-.62));
      run_*=1.-rib;float grass_=1.-max(run_,rib);
      // Straw of last year stands between this year's green, and both hang.
      vec3 bunch=mix(vec3(.082,.098,.034),vec3(.215,.176,.082),clamp(.40+1.1*(fine2-.5)+.9*(a_-.5)+.35*steep_,0.,1.))*(.62+.80*fine2);
      sumC*=1.-hang;sumN*=1.-hang;sumA*=1.-hang;sumW*=1.-hang;
      lay(hang*grass_,${layer.meadow},p_,gx_,gy_,bunch/means[${layer.meadow}],1.6);
      lay(hang*run_,${layer.pebbles},p_*.8,gx_*.8,gy_*.8,mix(vec3(.150,.112,.076),vec3(.245,.222,.190),smoothstep(.30,.70,noise(vec2(p_.x*.9,p_.y*.16)+41.)))/means[${layer.pebbles}]*(.55+.85*fine2),1.7);
      lay(hang*rib,${layer.mossy},p_*.7,gx_*.7,gy_*.7,vec3(.95,.92,.84)*(.70+.55*fine2),1.5);
      g_*=1.-hang;hang_=hang;
      // Sage: silver green, round, dark on the side away from the light and at its foot.
      for(int i=0;i<2;i++){vec2 z=(i==0?q:vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6)+9.)/(i==0?2.3:3.9),cell=floor(z);float h=h2(cell+float(i)*5.+2.5);if(h>.46)continue;vec2 o=(fract(z)-.5-.5*(vec2(h2(cell+3.1),h2(cell+5.3))-.5))*(i==0?2.3:3.9);float R=(i==0?.34:.62)*(.6+.8*h2(cell+8.)),l=length(o)/R+.45*(noise(q*(i==0?4.1:2.6))-.5),k=smoothstep(1.,.72,l)*hang*(1.-.7*rib),foot_=smoothstep(1.7,.9,length(o-normalize(sunAt.xz)*-R*.55)/R)*(1.-k)*hang;
       vec2 L=normalize(sunAt.xz);float lit_=.62+.55*dot(o/R,L)*smoothstep(1.2,0.,l*.4);sage_=mix(sage_,vec3(.150,.172,.118)*lit_*(.75+.5*noise(q*9.))*(.8+.4*h2(cell+1.2)),k);sageK=max(sageK,k);sageS=max(sageS,foot_*.38);}
     }}`:''}
    lay(shore,${b.bank},q,px,py,${b.bank===layer.sand?'vec3(.62,.495,.340)/means['+layer.sand+']':'vec3(1.14)'}*(.86+.28*mid),1.);
    float own_=${b.trail===layer.trail?'worn*(1.-shore)':'0.'};
    ${b.trail===layer.trail?`mire(own_,q,uv,px,py,depth,d,at3,sunAt,vec3(${soil})/means[${layer.trail}]*(1.02+.36*mid));`:`${b.trail===layer.turf?`float open_earth=smoothstep(.06,.50,torn)*smoothstep(.15,.6,churn_);open_earth=max(open_earth*(1.-mown),poach_.x*mown);lay(worn*open_earth*(1.-shore),${layer.trail},q,px,py,vec3(.132,.088,.052)/means[${layer.trail}]*(.94+.24*mid),1.);`:''}lay(worn*(1.-shore)${b.trail===layer.turf?'*(1.-open_earth)':''},${b.trail},q,px,py,vec3(${b.trailTint.map(v=>v.toFixed(3)).join(',')})${b.bank===layer.sand?`*vec3(.350,.316,.264)/means[${layer.sand}]`:''}*(.86+.28*mid)${b.trail===layer.turf?'*grass/means[0]*1.05':''},1.);`}
    vec3 col=sumC/sumW;vec2 slope_=sumN/sumW*(1.-.75*away);${sandy?'':'slope_+=laid_.zw*vec2(-1.,1.)*.20*ribbon_*g_;'}cavity=mix(sumA/sumW,1.,.6*away);${wild?.hang?'\n    col=mix(col*(1.-sageS),sage_,sageK);cavity*=1.-.25*sageK;':''}
    // Roots come out of the soil beside the trunk. Bark is grey where feet and rain have polished it.
    {float k=root_.y*(1.-worn)*(1.-mown);col=mix(col*(1.-.45*root_.x*(1.-root_.y)),vec3(.118,.098,.076)*(.55+.8*noise(q*vec2(19.,23.))),k*.85);slope_+=vec2(root_.z,-root_.w)*k*1.3;cavity*=1.-.40*root_.x*(1.-root_.y);}
    ${r.c.land==='lavender'?`// Poppies stand in drifts as large as a room. Near him they are plants (wild.ts); beyond them the ground carries the red, head by
    // head as long as a head is a point of the picture, and then as a breath of it over the straw.
    {float drift_=smoothstep(.53,.65,noise(q*.034+19.)*.66+noise(q*.12+2.)*.34)*g_*(1.-mown)*(1.-.8*wood)*smoothstep(3.4,6.5,route)*smoothstep(15.,32.,d);
     if(drift_>.01){float px_=max(length(dx3),length(dy3)),head_=smoothstep(.60,.70,noise(q*5.7+3.)*.5+noise(q*13.7)*.5);col=mix(col,vec3(.43,.036,.014)*(.8+.4*n1),drift_*mix(head_*.80,.15,smoothstep(.07,.45,px_)));}}`:''}
    ${b.bank===layer.sand?`{// Marram, where grass-tufts.ts lets it stand. Beside him the blades are there themselves; further off than they reach the
     // ground carries them, tussock by tussock: a dark foot, a grey green crown with a light and a dark side, its shade on the sand,
     // and clean sand between them. Only where a tussock is smaller than a point of the picture the stand melts into one tone.
     vec2 L=normalize(sunAt.xz),W_=normalize(breath.xy);float lee_=dot(N.xz,W_),stand_=marramAt(q,rise_,lee_)*smoothstep(.7,1.9,-depth)*(1.-worn)*smoothstep(5.5,10.5,route+2.*(n1-.5)),foot_=max(length(dx3),length(dy3)),melt_=smoothstep(.28,.95,foot_),dune=stand_*smoothstep(${low?'4.,13.':'10.,30.'},d);
     if(dune>.01){float tuss_=0.,dark_=0.,lit_=1.,hue_=.5;for(int i=0;i<3;i++){float size=i==0?1.45:i==1?.92:.60;vec2 z=(i==0?q:i==1?vec2(q.x*.8-q.y*.6,q.y*.8+q.x*.6):vec2(q.x*.28+q.y*.96,q.y*.28-q.x*.96)),l_=i==0?L:i==1?vec2(L.x*.8-L.y*.6,L.y*.8+L.x*.6):vec2(L.x*.28+L.y*.96,L.y*.28-L.x*.96);z=z/size+float(i)*7.3;vec2 c_=floor(z);float h=h2(c_+float(i)*3.7);if(h>stand_*(i==0?.80:.92))continue;
       vec2 o=(fract(z)-.5-.34*(vec2(h2(c_+3.1),h2(c_+5.3))-.5))*size;float R=size*(.20+.13*h2(c_+8.)),rag_=.55*(noise(q*6.1)-.5)+.35*(noise(q*17.)-.5),l=length(o)/R+rag_,k=smoothstep(1.06,.70,l);
       dark_=max(dark_,smoothstep(1.35,.55,length(o+l_*R*.95)/R+rag_*.6)*(1.-k));if(k>tuss_){tuss_=k;lit_=.74+.42*dot(o/R,l_)+.34*smoothstep(1.,.2,l);hue_=h2(c_+1.9);}}
      vec3 crown_=mix(vec3(.150,.172,.088),vec3(.262,.236,.132),hue_*.8)*(.72+.56*fine2_),whole_=vec3(.176,.182,.098);
      float share_=mix(tuss_,stand_*.74,melt_);col*=1.-.34*mix(dark_,stand_*.30,melt_)*dune/max(stand_,.01);col=mix(col,mix(crown_*lit_,whole_,melt_),share_*dune/max(stand_,.01)*.94);g_*=0.;slope_*=1.-share_;}
     // The wind has combed the bare sand: ridges a hand apart across its way, long and gentle on its side and steep in the lee, that
     // run into each other and end; and where the sand is coarse a second, wider swell under them.
     {float bare_=smoothstep(.15,.6,-depth)*(1.-stand_*smoothstep(.0,.3,stand_))*(1.-worn)*smoothstep(2.4,5.2,route+1.6*(n1-.5)),wide_=(1.-smoothstep(22.,80.,d))*(1.-smoothstep(.16,.42,foot_)),fine3_=(1.-smoothstep(10.,30.,d))*(1.-smoothstep(.030,.075,foot_));
      float a_=dot(q,W_),b_=dot(q,vec2(-W_.y,W_.x)),bow_=1.5*noise(vec2(b_*.42,a_*.23))+.55*noise(vec2(b_*1.3,a_*.7)+9.)+.16*noise(q*5.1),p1_=fract(a_*6.6+bow_*2.6),p2_=fract(a_*1.05+bow_*.9+.3);
      float s1_=smoothstep(0.,.72,p1_)*smoothstep(1.,.80,p1_),s2_=smoothstep(0.,.70,p2_)*smoothstep(1.,.78,p2_),d1_=p1_<.72?-.55:1.5,d2_=p2_<.70?-.55:1.4,here_=bare_*mix(.45,1.,smoothstep(.30,.55,noise(q*.13+3.)));
      vec2 up_=W_*(d1_*.34*fine3_+d2_*.15*wide_)*here_;slope_+=up_*vec2(1.,-1.);col*=1.+here_*(.17*(s1_-.55)*fine3_+.12*(s2_-.55)*wide_);}}`:''}
    ${wild?`Trod trod;trod.pool=trod.soak=0.;float line_=smoothstep(.10,-.12,over)*(1.-shore)*(1.-rock);
    if(route<4.&&d<140.){vec2 e=1.7/box.zw,o=vec2(texture2D(chart,uv+vec2(e.x,0.)).r-texture2D(chart,uv-vec2(e.x,0.)).r,texture2D(chart,uv+vec2(0.,e.y)).r-texture2D(chart,uv-vec2(0.,e.y)).r);o/=max(length(o),.02);out_=o;
     trod=trodden(q,uv,line_*mix(.10,1.,worn),o,mix(9.,over,(1.-shore)*(1.-rock)),n1,d);trod.lean*=1.-own_;trod.dark=mix(trod.dark,1.,own_);trod.shut=mix(trod.shut,1.,own_);trod.pool=mix(trod.pool,pond_,own_);trod.soak=max(trod.soak,soaked_*own_);slope_=slope_*mix(1.,.6,line_*(1.-own_))+trod.lean;col=mix(col,vec3(${soil})*(.7+.6*n1),line_*clamp(trod.bare_*1.1,0.,.8)*mix(.04,1.,worn)*(1.-own_));col*=trod.dark;cavity*=trod.shut;
     // Loose stones, kicked out of the soil by one hoof and trodden in by the next.
     if(d<16.&&line_>.1){vec2 z=q/.33,cell=floor(z);float h=h2(cell+2.5);vec2 k=fract(z)-.5-.5*(vec2(h2(cell+3.1),h2(cell+5.3))-.5);float R=.035+.09*h2(cell+8.)*h2(cell+1.7),a=h*40.;k=vec2(k.x*cos(a)+k.y*sin(a),(k.y*cos(a)-k.x*sin(a))*1.4);float t=length(k)/R+.25*(noise(q*60.)-.5),up=step(h,.30*(1.-own_))*smoothstep(1.,.86,t)*(1.-trod.pool);col=mix(col*(1.-.45*step(h,.30*(1.-own_))*smoothstep(1.6,1.,t)),vec3(.128,.118,.104)*(.45+.8*h2(cell+6.))*(.8+.4*noise(q*70.)),up);slope_=mix(slope_,(k/R)*vec2(.7,-.7),up);}}`:''}
${dews[r.c.land!]?`    {vec2 e_=9./(box.zw*cells/(cells-1.));float low_=.25*(texture2D(relief_,(uv+vec2(e_.x,0.))*(cells-1.)/cells+.5/cells).r+texture2D(relief_,(uv-vec2(e_.x,0.))*(cells-1.)/cells+.5/cells).r+texture2D(relief_,(uv+vec2(0.,e_.y))*(cells-1.)/cells+.5/cells).r+texture2D(relief_,(uv-vec2(0.,e_.y))*(cells-1.)/cells+.5/cells).r)-hl.r;
     float dew_=${dews[r.c.land!].toFixed(2)}*g_*smoothstep(12.,34.,d)*smoothstep(-.10,.42,low_+.22*(big-.5))*(1.-.7*wood)*smoothstep(-.2,-.8,depth);float grey_=dot(col,vec3(.3,.6,.1)),gone_=smoothstep(2.1,.9,route+.6*(mid-.5));
     col=mix(col,mix(col,grey_*vec3(1.10,1.24,1.16),.6)*1.12,.50*dew_*(1.-gone_));col*=1.-.20*dew_*gone_;}`:''}
    // Beside the line the grass is trodden flat and pale, and single shoes have cut through it: a dark crescent, a clod thrown out behind.
    {float side_=smoothstep(4.6,1.4,route+1.3*(mid-.5))${sandy?'*.6':''}*(1.-worn)*(1.-shore)*(1.-rock)*(1.-.35*mown)*step(depth,-.02);
     ${sandy?'':`vec3 cut_=cutAt(q,min(1.,ribbon_*(${r.c.land==='jungle'?'.30':'.15'}+.40*churn_)*(.45+.75*smoothstep(.28,.66,noise(q*.43+61.)))),laid_.zw)*(1.-worn)*(1.-shore)*(1.-rock)*(1.-leafy)*step(depth,-.02)*(1.-smoothstep(16.,36.,d));if(cut_.x+abs(cut_.y)>.01){float sunny_=dot(cut_.yz,normalize(sunAt.xz));col=mix(col,vec3(${soil})*(.62+.70*fine2_),.86*cut_.x);cavity*=1.-.30*cut_.x;open_*=1.-.45*max(0.,sunny_)*cut_.x;slope_+=cut_.yz*vec2(-1.,1.)*.9+(vec2(noise(q*29.),noise(q*29.+9.))-.5)*1.1*cut_.x;}`}
     // The marks of shoes point along the line, lie thickest where every horse goes and over each other: the toe digs in, the soil
     // rises in front of it, and the wall towards the sun throws its shade on the floor.
     float reach=max(max(laid_.x*${sandy?'.62':'.40'},side_*(.25+.75*churn_)*mix(.04,.42,smoothstep(2.8,.4,off_way+.8*(n1-.5)))),max((worn-own_)*mix(.45,1.,smoothstep(1.5,.2,route)),max(min(kept.w,1.)*.42*mown,grit_*grit_*mix(.22,.92,smoothstep(.36,.62,noise(q*.71+3.)*.65+noise(q*1.9+8.)*.35)))))*(1.-smoothstep(16.,34.,d))*(1.-smoothstep(.035,.10,max(length(dx3),length(dy3))));
     if(reach>.02){vec2 sun_=normalize(sunAt.xz);float soft_=mix(.45,1.,max(max(worn,kept.w*mown),grit_*.8)),goes=mix(atan(out_.x,-out_.y),atan(laid_.w,laid_.z),step(.01,laid_.x));for(int i=0;i<2;i++){vec2 z=(i==0?q:vec2(q.x*.8-q.y*.6,q.y*.8+q.x*.6)+3.7)/.36,cell=floor(z);float h=h2(cell+float(i)*19.);if(h>reach*.86)continue;
      vec2 o=(fract(z)-.5-.30*(vec2(h2(cell+3.1),h2(cell+5.3))-.5))*.36,L=sun_;if(i==1){o=vec2(o.x*.8+o.y*.6,o.y*.8-o.x*.6);}float a=goes+1.1*(h2(cell+4.4)-.5)*(.4+h2(cell+6.1)),ca=cos(a),sa=sin(a);o=vec2(o.x*ca+o.y*sa,o.y*ca-o.x*sa);L=vec2(L.x*ca+L.y*sa,L.y*ca-L.x*sa);
      // Pressed by a shod foot: the iron cuts a horseshoe, open at the heel, the sole between it stays higher, the edge breaks as
      // the hoof tears out of it, and the next one has trodden half of it shut again.
      float R=.060+.012*h2(cell+7.),deep_=(.30+.70*h2(cell+8.6))*soft_,br=noise(q*23.)*.6+noise(q*61.)*.4,left_=smoothstep(.20,.52,noise(q*7.3+h*31.)*.7+noise(q*19.+5.)*.3+.30*h2(cell+2.2));deep_*=left_;
      float l=length(o*vec2(o.x>0.?1.:.88,1.06))+.030*(br-.5),toe=clamp(.5+.6*o.x/R,.12,1.),in_=smoothstep(R*1.10,R*.80,l),rim=smoothstep(R*.98,R*1.18,l)*smoothstep(R*1.85,R*1.2,l)*toe*(.35+1.3*br),wall=in_*smoothstep(R*.62,R*.95,l),shade_=in_*smoothstep(-.05,.75,dot(o,L)/R);
      float iron_=smoothstep(R*.56,R*.70,l)*smoothstep(R*1.06,R*.92,l)*smoothstep(-.72,-.18,o.x/R),sole=smoothstep(R*.50,R*.60,l)*smoothstep(R*.78,R*.66,l)*smoothstep(-.72,-.18,o.x/R);
      col*=1.-in_*deep_*(.10+.14*toe)-iron_*deep_*.20;col=mix(col,col*1.22,rim*deep_*soft_);open_*=1.-.62*shade_*deep_*mix(.55,1.,toe)*(1.-.45*(in_-iron_)*step(l,R*.6));cavity*=1.-.30*in_*deep_-.16*iron_*deep_;
      vec2 n_=(o/max(l,.01))*(wall*-1.15+rim*.60+sole*.55)*deep_+vec2(-.30,0.)*in_*deep_+(vec2(noise(q*43.),noise(q*43.+9.))-.5)*in_*deep_*.55;n_=vec2(n_.x*ca-n_.y*sa,n_.x*sa+n_.y*ca);slope_+=n_*vec2(1.,-1.);}}}
    // Three hundred horses in the same few strides: print cut into print until nothing is level. Every edge that looks to the sun is
    // light and dry, every hole is dark and damp, and the wall between them throws its shade into it.
    float deep_=poach_.x*mown*(1.-shore)*(1.-rock)*(1.-smoothstep(22.,52.,d));
    if(deep_>.01){vec2 L=normalize(sunAt.xz),q2=vec2(q.x*.743+q.y*.669,q.y*.743-q.x*.669),L2=vec2(L.x*.743+L.y*.669,L.y*.743-L.x*.669);vec4 a=texture2D(treadMap,q/3.1),b_=texture2D(treadMap,q2/4.3+.37);
     float h=min(a.z,b_.z+.05),up_=min(texture2D(treadMap,(q+L*.055)/3.1).z,texture2D(treadMap,(q2+L2*.055)/4.3+.37).z+.05),grain=noise(q*37.)*.6+noise(q*83.)*.4;vec2 s=(a.xy-.502)+(b_.xy-.502)*mat2(.743,-.669,.669,.743)*.8;
     // Half of them are trodden shut again and lie as crumb and dust, or it would be a floor of cobbles.
     float clear_=.22+.78*smoothstep(.40,.68,noise(q*.83+33.)*.5+noise(q*2.9+8.)*.5),crumb_=.50+.34*(noise(q*5.3+3.)-.5)+.30*(grain-.5);h=mix(crumb_,h,clear_);up_=mix(crumb_,up_,clear_);s=s*clear_+(vec2(noise(q*21.),noise(q*21.+9.))-.5)*.20*(1.-clear_);
     float soft_=1.-.6*grit_;col*=mix(vec3(1.),mix(vec3(.60,.575,.55),vec3(1.20,1.18,1.12),smoothstep(.28,.72,h+.16*(grain-.5)))*(${r.c.land==='autumn'?'1.10':'.80'}+.40*noise(q*.61+44.))*mix(vec3(1.),vec3(.78,1.06,.66),.55*smoothstep(.50,.72,noise(q*2.1+51.)*.6+noise(q*7.7)*.4)),deep_*soft_);slope_+=s*vec2(-1.,1.)*3.7*deep_*soft_;cavity*=mix(1.,.58+.68*h,deep_*soft_);open_*=1.-.50*smoothstep(.02,.18,up_-h)*deep_*soft_;}
    // What the shoes tore out lies at the sides: sods as large as a hand, some with the grass still up, most of them earth upwards.
    if(poach_.y>.03&&d<26.&&mown>.2){vec2 L=normalize(sunAt.xz);float far_=1.-smoothstep(16.,26.,d),many=.34*smoothstep(.04,.30,poach_.y)*smoothstep(1.,.45,poach_.y);
     for(int i=0;i<2;i++){float cw=i==0?.46:.27;vec2 z=(i==0?q:vec2(q.x*.8-q.y*.6,q.y*.8+q.x*.6)+5.3)/cw,cell=floor(z);float h=h2(cell+float(i)*23.+.7);if(h>many)continue;
      vec2 o=(fract(z)-.5-.36*(vec2(h2(cell+3.1),h2(cell+5.3))-.5))*cw,S=i==0?L:vec2(L.x*.8-L.y*.6,L.y*.8+L.x*.6);float a=h2(cell+1.9)*6.283,ca=cos(a),sa=sin(a),R=cw*(.13+.11*h2(cell+8.4)),rag=.42*(noise(q*17.+h*50.)-.5)+.26*(noise(q*47.)-.5);
      vec2 t=vec2(o.x*ca+o.y*sa,(o.y*ca-o.x*sa)*(1.2+.7*h2(cell+6.6)))/R,g_o=o+S*R*.75;float l=length(t)+rag,sod=smoothstep(1.,.80,l)*far_,shade_=smoothstep(1.5,.75,length(g_o)/R+rag*.5)*(1.-sod)*far_;
      float turned=step(.30,h2(cell+2.7)),lit_=.72+.55*clamp(dot(o/R,S),-1.,1.);open_*=1.-.60*shade_;cavity*=1.-.30*shade_;
      col=mix(col,mix(col*vec3(.92,.90,.86),vec3(${soil})*(.60+.75*noise(q*61.)),turned)*lit_,sod);slope_=mix(slope_,o/R*vec2(.8,-.8)+(vec2(noise(q*39.),noise(q*39.+7.))-.5)*1.1,sod);g_*=1.-sod*turned;}}
    // Chips that lie on top, each with a lit side and its own small shade.
    if(loose_>.02&&d<11.){vec2 L=normalize(sunAt.xz);float far_=1.-smoothstep(6.,11.,d);for(int i=0;i<3;i++){float cw=i==0?.052:i==1?.031:.083;vec2 z=(i==1?vec2(q.x*.8-q.y*.6,q.y*.8+q.x*.6):i==2?q.yx+1.7:q)/cw,cell=floor(z);float h=h2(cell+float(i)*13.+.5),many=.20+.55*smoothstep(.35,.7,noise(q*1.3+31.));if(h>many)continue;
     vec2 o=(fract(z)-.5-.44*(vec2(h2(cell+3.1),h2(cell+5.3))-.5))*cw,S=i==1?vec2(L.x*.8-L.y*.6,L.y*.8+L.x*.6):i==2?L.yx:L;float a=h*61.,R=cw*(.10+.20*h2(cell+8.4)*h2(cell+1.6)),b=cos(a),c=sin(a);vec2 t=vec2(o.x*b+o.y*c,(o.y*b-o.x*c)*(1.25+.6*h2(cell+6.6)));
     float l=(max(max(abs(t.x),abs(t.y)),dot(abs(t),vec2(.72)))+.3*length(t))/(1.3*R),up=smoothstep(1.,.82,l)*far_*loose_;vec2 w=o+S*R*.85;float shade_=smoothstep(1.35,.6,length(w)/R)*(1.-up)*far_*loose_;
     open_*=1.-.55*shade_;cavity*=1.-.25*shade_;col=mix(col,vec3(${chips})*mix(vec3(.62,.60,.60),vec3(1.34,1.32,1.28),h2(cell+4.7))*(.9+.2*noise(q*170.)),up*.92);vec2 n_=(vec2(h2(cell+7.7),h2(cell+9.1))-.5)*1.1+o/R*.45;if(i==1)n_=vec2(n_.x*.8+n_.y*.6,n_.y*.8-n_.x*.6);else if(i==2)n_=n_.yx;slope_=mix(slope_,n_*vec2(1.,-1.),up);}}
    // Flower meadows colour a hillside long before single blooms show.
    ${b.bank!==layer.sand&&b.herbs.some(h=>['alpine','meadow','heather','poppy'].includes(h[0]))?`{float f=noise(q*.045+31.)*.55+noise(q*.16+4.)*.45,bloom=smoothstep(${b.herbs[0][0]==='heather'?'.36,.58':'.52,.70'},f)${b.herbs[0][0]==='heather'?'*smoothstep(9.,36.,d)':''}*g_*(1.-verge)*(1.-wood);float speck=mix(smoothstep(.62,.80,noise(q*6.3+9.)*.6+noise(q*14.)*.4),.5,away);
     col=mix(col,${b.herbs[0][0]==='heather'?'vec3(.225,.085,.165)':b.herbs[0][0]==='poppy'?'vec3(.52,.05,.022)':'mix(vec3(.62,.46,.05),vec3(.46,.48,.40),step(.5,noise(q*.09+60.)))'}*(.6+.6*mid),bloom*speck*${b.herbs[0][0]==='heather'?'.85':'.34'});}`:''}
    ${r.c.land==='heather'?`// The moor lies in sheets that one tells apart from a mile away: ling in flower, bracken gone to rust, pale bent, and black
    // peat where the wind has opened it. Near the lens the plants say it themselves.
    {float f1=noise(q*.026+31.)*.56+noise(q*.095+4.)*.34+n1*.10,f2=noise(q*.030+77.)*.54+noise(q*.12+9.)*.36+n1*.10,k_=g_*(1.-wood)*(1.-mown)*smoothstep(6.,17.,route+5.*(mid-.5))*smoothstep(24.,75.,d),ling_=smoothstep(.50,.62,f1),rust_=smoothstep(.52,.63,f2)*(1.-ling_),bent_=smoothstep(.48,.36,f1)*(1.-rust_),peat_=smoothstep(.35,.29,f2)*(1.-ling_),tuft_=mix(noise(q*1.9+3.)*.55+noise(q*.71+8.)*.45,.5,smoothstep(120.,420.,d)*.6),lit_=.45+.62*mid+.40*(tuft_-.5);
     // Between the flowers one sees stems and old wood, so a sheet is never of one colour.
     col=mix(col,vec3(.235,.200,.112)*lit_*.80,.50*bent_*k_);col=mix(col,vec3(.142,.078,.034)*lit_,.62*rust_*k_*smoothstep(.22,.50,tuft_));col=mix(col,mix(vec3(.088,.074,.050),vec3(.150,.088,.112),smoothstep(.34,.62,tuft_))*lit_,.70*ling_*k_);col=mix(col,vec3(.034,.026,.019)*(.7+.8*n1),.50*peat_*k_);}`:''}
    // Crowns of grass far away keep the light and shade of tussocks.
    {float t2=noise(q*.061+11.)*.6+noise(q*.17+2.)*.4,afar_=smoothstep(45.,150.,d)*smoothstep(9.,22.,route);${wild?`
     float rough=g_*mix(.25,1.,smoothstep(2.,7.5,route+2.*(n1-.5)))*${wild.rough.toFixed(2)},grown=smoothstep(1.,18.,d);
     if(rough>.02){raked=vec3(0.,0.,1.);vec2 L=normalize(sunAt.xz);float te=sunAt.y/max(.05,length(sunAt.xz)),near_=1.-smoothstep(70.,190.,d);
      vec4 a=crowns(q,8.,0.,mat2(1.),L,te,.95*near_*(.4+.6*grown)),c=crowns(${bend('q')},31.,.37,mat2(.829,-.559,.559,.829),${bend('L')},te,.62),e=texture2D(moorMap,q.yx/163.+.71);raked.xy+=(e.yx-.502)*vec2(-.35,.35);
      // Crowns carry straw, the lanes between them stay green and dark.
      float top=mix(.45,a.z,near_)*.55+c.z*.45,straw=clamp(mix(.35,a.a,near_)*.6+c.a*.5+.9*(t2-.5)+.5*(e.z-.4),0.,1.);
      vec3 tuft=mix(mix(vec3(.94,.98,.92),vec3(1.05,1.02,.94),straw),mix(vec3(.76,.89,.68),vec3(${r.c.land==='alps'?'1.08,1.03,.92':'1.10,1.03,.86'}),straw),afar_)*mix(.66+.72*top,.42+1.22*top,afar_);
      ${wild.bracken?`// Bracken in stands, with ragged edges that follow the hummocks.
      float stand_=smoothstep(.60,.72,e.z*.55+noise(q*.028+51.)*.62+.16*(c.z-.5)+.10*(a.z-.5)*near_)*smoothstep(7.,16.,route)*smoothstep(.7,1.6,-depth)*${wild.bracken.toFixed(2)};col=mix(col,vec3(${wild.fern.join(',')})*(.55+1.1*a.a)*(.7+.6*mid),stand_);raked.xy*=1.+.5*stand_;tuft=mix(tuft,vec3(.35+1.4*top),stand_);`:''}
      col*=mix(vec3(1.),tuft,rough*grown);slope_+=raked.xy*rough*(.35+.65*grown)*1.9;open_=1.-(1.-raked.z)*rough*grown;cavity*=mix(1.,.42+.86*top,rough*grown);
      ${wild.paths?`// Sheep walk one behind the other. Their paths wind along the slope, and on a steep bank they tread terraces.
      {vec3 f=pn(q*.0185+3.7),g=pn(q*.031+40.);float px_=max(length(dx3),length(dy3)),w1=abs(f.x-.5)/(length(f.yz)*.0185+.0009),w2=abs(g.x-.47)/(length(g.yz)*.031+.0012),wide=.20+.10*mid+.5*px_,lane=max(smoothstep(wide+.16,wide-.08,w1+.16*(n1-.5)),.8*smoothstep(wide+.12,wide-.08,w2+.16*(n1-.5))*smoothstep(.5,.6,noise(q*.012+9.)))*min(1.,.24/max(px_,.01));
       float ty=at3.y*1.55+1.1*noise(q*.10)+.35*noise(q*.42),tf=fract(ty),fw=fwidth(ty),bank_=smoothstep(.11,.20,tilt+.05*(n1-.5))*(1.-smoothstep(.25,.7,fw))*smoothstep(.34,.52,noise(q*.045+77.)),tread=smoothstep(.0,.10,tf)*smoothstep(.46,.32,tf),riser=smoothstep(.40,.50,tf)*smoothstep(1.,.72,tf);
       float bare_=max(lane*(1.-verge),bank_*tread*.55)*${wild.paths.toFixed(2)}*(1.-shore);col=mix(col,vec3(${soil})*(.8+.6*n1),bare_*.7);slope_*=1.-.7*bare_;slope_-=N.xz*vec2(1.,-1.)*(tread*.9-riser*.55)*bank_*${wild.paths.toFixed(2)};cavity*=1.-.35*riser*bank_;}`:''}
     }`:`float t1_=noise(q*.42)*.5+noise(q*1.35+3.)*.5,lie=noise(vec2(dot(q,vec2(.8,.6))*.05,dot(q,vec2(-.6,.8))*.33)+17.);col*=mix(1.,(.58+.84*t1_)*(.80+.40*lie),away*g_);`}
     col=mix(col,col*mix(vec3(.84,.95,.82),vec3(1.16,1.05,.94),smoothstep(.36,.64,t2)),.8*g_*afar_);col*=1.+bandAt(q,route,d)*g_*(1.-mown);
     ${wild?.moles&&!low?`// Molehills: fresh earth thrown up in a row, darker than anything around it.
     if(d<60.){vec2 z=q/1.9,cell=floor(z);float h=h2(cell+.5);vec2 o=(fract(z)-.5-.42*(vec2(h2(cell+3.1),h2(cell+5.3))-.5))*1.9;float R=.17+.17*h2(cell+8.),k=length(o)/R+.35*(n1-.5),up=step(h,.34*smoothstep(.60,.72,noise(q*.05+90.)))*smoothstep(1.,.80,k)*g_*smoothstep(3.,5.,route);col=mix(col,vec3(.085,.056,.034)*(.55+.9*noise(q*23.)),up);slope_=mix(slope_,o/R*vec2(.9,-.9)+(vec2(noise(q*19.),noise(q*19.+7.))-.5)*1.2,up);}`:''}
     // Grass between the lens and the sun lets the light through.
     vec3 look_=normalize(at3-cameraPosition);float thru=pow(max(0.,dot(normalize(look_.xz),normalize(sunAt.xz))),3.)*(1.-abs(look_.y))*(1.-.6*sunAt.y);col*=1.+vec3(.95,.85,.25)*thru*g_*smoothstep(4.,30.,d);}
    // Mown short: paler than the meadow, each lane leaning the other way.
    // A longer way was cut this morning: pale stubble, and the hay lies in a row along both edges.
    {float k=mown*g_,hay=fresh*4.*mown*(1.-mown)*(.55+.6*n1);vec3 cut=green_*vec3(1.04,1.05,.98);cut=mix(cut,vec3(dot(cut,vec3(.34,.56,.10)))*vec3(1.62,1.50,.80),.62*fresh);cut*=(1.+.025*kept.y)*(.80+.40*fine2_);cut=bruised(cut,ribbon_*smoothstep(3.,14.,d));cut=mix(cut,dot(cut,vec3(.3,.6,.1))*vec3(1.30,1.02,.52),.55*smoothstep(.04,.55,poach_.y))*(1.+ribbon_*smoothstep(2.,12.,d)*.14*along_);${sandy?'col*=1.+.06*kept.y*k*(1.-worn);':`col=mix(col,mix(cut,col*1.16,.42-.22*fresh),k*.84*(1.-.8*worn));col=mix(col,vec3(.30,.245,.125)*(.55+.75*mid)*(.75+.5*n1),hay*.62*g_);`}slope_*=1.-.55*k;open_=mix(open_,1.,k);cavity=mix(cavity,1.,.6*k);}
    ${sandy?'':`// Turf is closed. The shade at its feet belongs to all of it: where the blades of grass-tufts.ts stand, the
    // ground between them lies in their shade, and as they thin out with the distance it takes over their light.
    {float turf_=g_*(1.-smoothstep(60.,130.,d))*step(depth,-.02);
     if(turf_>.01){
      float slow_=noise(q*.036+61.)*.6+noise(q*.13+17.)*.4,share=coarseShare(slow_,mown)*smoothstep(2.6,6.,route+2.*(n1-.5)),foot=max(length(dx3),length(dy3)),wide_=1.-smoothstep(.30,.80,foot),near_=1.-smoothstep(5.,11.,d);
      vec2 warp=bent(q),crown=crownAt(q,warp,share);
      col=mix(col,turfTone(q,col,crown.y*wide_),turf_);
      // Tufts a hand and a stride wide, soft, for the middle distance.
      float soft_=noise(q*3.7+vec2(4.,9.))*.36+noise(q*8.9+31.)*.36+noise(q*19.+77.)*.28;col*=mix(1.,.72+.56*soft_,turf_*wide_*mix(.95,.35,near_));
      col*=mix(1.,${low?'.84':r.c.land==='alps'?'.70':r.c.land==='jungle'?'.40+.34*fine2_':r.c.land==='bluegrass'?'.78':'.66'},near_*turf_);col*=mix(1.,closeBy(d),turf_);
      ${low?'':`if(d<26.&&crown.y>.001)cavity*=1.-.25*crown.y*turf_*(1.-smoothstep(14.,26.,d));`}
     }}
    // The sod breaks off a hand high: roots and dark soil under its rim, its shade on the earth, crumbs that fell off it.
    if(${sandy?'false':'torn>-.5&&d<46.&&mown<.5'}){float show=(1.-smoothstep(26.,46.,d))*(1.-shore)*(1.-rock);vec2 L=normalize(sunAt.xz);float t2_=tornAt(q+L*.075,off_way+dot(L,out_)*.075,mid,fine,${keepsAt(b.bare,r.c.land)},churn_);
     float cut=smoothstep(.02,.12,torn)*smoothstep(.34,.14,torn)*smoothstep(.30,.62,noise(q*2.9+11.)),shade_=smoothstep(.02,.22,torn)*smoothstep(.16,-.10,t2_)*step(.0001,torn-t2_);
     col=mix(col,vec3(.052,.036,.022)*(.6+.9*noise(q*vec2(57.,61.))),cut*.50*show);open_*=1.-.58*shade_*show;
     float crumb=noise(q*41.)*.6+noise(q*83.+7.)*.4,lie_=smoothstep(.61,.70,crumb)*smoothstep(.02,.12,torn)*smoothstep(.95,.25,torn)*(1.-smoothstep(9.,20.,d));col=mix(col,vec3(.092,.062,.040)*(.7+.9*noise(q*57.+3.)),lie_*.8*show);cavity*=1.-.3*cut*show;}`}
    ${r.c.land==='bluegrass'?`// The track of forty horses over a lawn: the green is bruised, and where they changed legs dark earth looks through in dashes.
    {float lane_=worn*(1.-shore)*(1.-rock)*(1.-mown),grey_=dot(col,vec3(.3,.6,.1)),close_=smoothstep(.03,.34,wood),earth_=open_earth*(1.-smoothstep(60.,130.,d));
     col=mix(col,grey_*vec3(.82,1.20,.58),.50*lane_*(1.-earth_));col=mix(col,dot(col,vec3(.3,.6,.1))*vec3(.98,1.14,.50),.40*close_*g_);col=mix(col,vec3(.128,.086,.052)*(.55+.55*noise(q*19.)+.35*noise(q*47.)),earth_*lane_*.30);g_*=1.-earth_*lane_;
     // Blades that bow turn their waxed side to the sky.
     vec3 to_=normalize(at3-cameraPosition);float flat_=pow(1.-abs(to_.y),5.)*smoothstep(8.,40.,d)*g_*(1.-.8*wood);col+=vec3(.012,.026,.028)*flat_*(.55+.9*smoothstep(.30,.72,noise(q*vec2(.07,.04)+13.)));}`:''}
    ${own_ground}
    // What the trees have dropped: petals or leaves, one by one near the lens and as a tint further off.
    ${['blossom','autumn'].includes(r.c.land!)?`{float f=smoothstep(.22,.66,noise(q*.061+8.)*.7+noise(q*.19+2.)*.3)*(${r.c.land==='autumn'?'.02+1.25*smoothstep(.04,.42,wood)':'.26+1.1*smoothstep(.0,.35,wood)'})*(1.-rock)*(1.-.6*worn)*(1.-.93*mown)*step(depth,-.02),near_=1.-smoothstep(5.,16.,d);vec3 fall=vec3(0.);float one=0.;
${groves}${r.c.land==='blossom'?`     for(int i=0;i<2;i++){vec2 g=(i==0?q:vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6))*31.+float(i)*17.3;g+=2.4*(vec2(noise(q*7.+3.),noise(q*7.+31.))-.5);g.x+=7.*h2(vec2(floor(g.y),float(i)+.5));vec2 cell=floor(g);float h=h2(cell),a=h2(cell+9.7)*6.28;vec2 o=fract(g)-.5-.28*(vec2(h2(cell+3.1),h2(cell+5.3))-.5);o=vec2(o.x*cos(a)+o.y*sin(a),o.y*cos(a)-o.x*sin(a))*vec2(1.,mix(1.55,3.4,grove_));float k=step(h,f*mix(.62,.95,smoothstep(.12,.42,wood)))*smoothstep(.44,.34,length(o));vec3 ink=${r.c.land==='blossom'?'mix(mix(vec3(.80,.50,.58),vec3(.86,.72,.75),h2(cell+1.9)),dropped_*(.55+.9*h2(cell+1.9)),grove_)':'mix(mix(vec3(.44,.21,.022),vec3(.33,.062,.018),h2(cell+1.9)),vec3(.15,.078,.032),step(.6,h2(cell+7.7)))'};fall=mix(fall,ink*(.75+.5*h2(cell+4.4)),k);one=max(one,k);}`:''}
     col=mix(mix(col,${r.c.land==='blossom'?'mix(vec3(.72,.50,.55),dropped_*.62,grove_)':'vec3(.30,.13,.028)'},f*${r.c.land==='autumn'?'.30*(1.-.55*near_)':'mix(.30,.58,smoothstep(.12,.42,wood))*(1.-near_)'}),fall,one*near_);}`:''}
    // Wet ground by the water, and the bed seen through it.
    float damp,film,puddle_=0.;
    ${sandy?`{// The strand between the tides. The last sheet of water leaves it dark and bright
     // at once. Higher up the ribs dry on their crests while water stands between them.
     vec2 last=swashAt(still,q,clock);float up=-still,low_=smoothstep(1.15,.35,up+.45*(noise(q*.045)-.5)+.12*(n1-.5))*smoothstep(-.9,-.1,up);
     vec2 z=q/3.3+.10*vec2(noise(q*.21),noise(q*.21+9.));vec4 rib=texture2D(ribMap,z);float calm_=smoothstep(12.,55.,d);rib.z=mix(rib.z,.46,calm_);float big_=texture2D(ribMap,q/71.).a,own_=texture2D(ribMap,q/23.+.4).a;
     float ribbed=low_*smoothstep(.10,.32,up+.10*own_)*smoothstep(.22,.46,own_+.25*(big_-.5));slope_=mix(slope_,(rib.xy-.502)*1.5,ribbed*.9);
     // Water stands where the sand lies lowest: first between the ribs, then over them.
     float stand=smoothstep(.36,.56,big_*.62+own_*.42)*low_*smoothstep(.10,.26,up)*smoothstep(.75,.45,up),pool=smoothstep(.10+.34*calm_,-.16-.30*calm_,rib.z*ribbed*.9-stand*1.25+.10+.14*(n1-.5));
     // Sand holds water in its hollows long after the crests are dry, so the damp ends in the pattern of the ribs.
     damp=max(low_*clamp(mix(1.02,.44,smoothstep(.22,1.05,up+.16*(n1-.5)))-.42*ribbed*(rib.z-.2)+.45*stand,0.,1.),.98*smoothstep(0.,.6,last.y));film=max(max(pool,last.y*smoothstep(-.9,-.2,-up)),smoothstep(.0,.25,last.x));mirror_=film;slope_*=1.-.94*film;col*=mix(1.,.90+.16*rib.z,ribbed);}`
    :`{// Water climbs a hand's breadth between the stones. The last wave leaves its mark and a line of leaves and foam.
     float up=-still-.06*(n1-.5);damp=smoothstep(.34,.05,up);film=smoothstep(.15,.07,up);damp=max(damp*.5,film);
     float mark=smoothstep(.045,.0,abs(up-.115-.05*(texture2D(laceMap,q*.071).b-.5)))*smoothstep(.42,.62,texture2D(laceMap,q*.37).r+.25*texture2D(laceMap,q*.05).b)*(1.-away)*(1.-rock)*step(-.5,still);
     col=mix(col,${r.c.land==='autumn'?'mix(vec3(.16,.085,.035),vec3(.36,.17,.04),noise(q*31.))':r.c.land==='blossom'?'vec3(.66,.50,.52)':'mix(vec3(.11,.08,.05),vec3(.34,.31,.25),noise(q*37.))'},mark*.75);
     damp=max(damp,worn*.5*smoothstep(.62,.8,noise(q*.13+40.)));${wild?'damp=max(damp,max(trod.soak*mix(line_*.9,1.,own_),trod.pool));film=max(film,trod.pool);puddle_=trod.pool;mire_=own_*trod.soak*(1.-trod.pool)*(1.-.6*away);damp=min(1.,damp+.35*brim_*own_);mire_=max(mire_,brim_*own_);slope_+=drops_*.22*trod.pool*own_;':''}}`}
    ${rainedShader(r.c.land,sandy)}
    if(depth>0.)damp=1.;col*=mix(vec3(1.),${sandy?'vec3(.55,.565,.60)':'vec3(.41,.402,.355)'},damp);shine=film*(1.-.5*away);still_=puddle_;
    // What stands in a hole is thin mud, dark and closed.
    ${b.trail===layer.trail?`col=mix(col,vec3(${soil})*.24,(1.-exp(-wade_*75.))*puddle_*own_);col*=1.-.30*brim_*own_;`:''}
    if(path>0.){
     vec3 through=exp(-path*${(b.water.clear>1?.95:.42/b.water.clear).toFixed(3)}*vec3(${b.water.clear>1?'.52,.13,.11':'1.05,.70,.92'}));
     // Ripples gather the sun into a net of light that wanders over the stones.
     float web=1.;{float t=clock*.10;vec2 z=q*.42;float a=texture2D(laceMap,z+breath.xy*t).g,e=texture2D(laceMap,z*1.31+.37-breath.yx*t*.8).g,k=smoothstep(.0,.16,depth)*exp(-depth*.55)*(1.-away);web=mix(1.,.62+4.4*min(a,e),k);}
     vec3 body=mix(shallow*.22,deep*.55,1.-exp(-depth*1.1));
     ${sandy?'':`// Forty horses have been through before this one. Where they went the mud hangs in the water, in clouds that drift and thin.
     {vec2 z=q*.31+breath.yx*clock*.012;float cloud=noise(z)*.55+noise(z*2.7+5.)*.30+noise(z*6.1+9.)*.15,lane=smoothstep(11.,2.,route),silt=${r.c.land==='autumn'?'1.1+lane*(.9+4.2*smoothstep(.34,.70,cloud))':'lane*.85*smoothstep(.42,.78,cloud)'};
      vec3 mud=${r.c.land==='autumn'?'vec3(.128,.108,.064)*(.80+.45*cloud)':'mix(shallow*.55,col*.8,.5)'};through*=exp(-path*silt*vec3(1.05,1.25,1.65));body=mix(body,mud,1.-exp(-silt*.95));}`}
     col=mix(body,col*web,through);slope_*=exp(-depth*.9)*through.g*through.g;cavity=mix(cavity,1.,.5);shine=0.;}
    // Baked shade beyond the reach of the shadow map, and the dark of a wood.
    float dist=length(q-focus.xz);open_*=mix(1.,shut_,own_);open_*=mix(1.,.12+.88*ch.b,smoothstep(${(far*.72).toFixed(1)},${far.toFixed(1)},dist));leaves_=wood;
    // Crowns take a third of the sky from the floor and give back what the sun sends through their leaves.
    cavity*=mix(1.,${r.c.land==='bluegrass'?'.84':'.76'},wood);
    ${wild?.hang?`// The clouds that cross the mountains cross the plain below them too (the same patches as in wild-peaks.ts). Near the
    // rider the sun stays out, for grass, horses and people there know nothing of clouds.
    {float far_=smoothstep(75.,190.,dist);if(far_>.01){vec2 c=(at3.xz-clock*vec2(9.,5.))*.00135;c+=.35*vec2(noise(c*2.3+3.),noise(c*2.3+8.));open_*=1.-.58*far_*smoothstep(.50,.66,noise(c)*.68+noise(c*2.7+5.)*.32);}}`:''}
    diffuseColor.rgb=max(col,vec3(.004));sumN=slope_;
   }`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(.95,.40,mire_),${sandy?'.055':'mix(.34,.03,still_)'},shine);`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(sumN.x,0.,-sumN.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.42,mix(.9,1.,still_),shine);material.specularF90=mix(mix(.14,.46,mire_),mix(.8,1.,still_),shine);')
   .replace('#include <aomap_fragment>',`reflectedLight.directDiffuse*=open_*mix(vec3(1.),vec3(.86,.89,.66)*sheen_*lean_,sward_);reflectedLight.directSpecular*=open_*(1.-.8*sward_);reflectedLight.indirectDiffuse*=cavity*mix(vec3(1.),vec3(${turfOf(r.c.land).dusk.map((v,i)=>(v*[.84,.88,.70][i]).toFixed(3)).join()}),sward_)*mix(vec3(1.),${sandy?'vec3(1.,.985,.94)':r.c.land==='bluegrass'?'vec3(1.04,1.,.70)':r.c.land==='lavender'?'vec3(.96,1.02,.93)':'vec3(1.06,1.03,.72)'},leaves_);reflectedLight.indirectSpecular*=cavity*mix(.45,1.,shine);${r.c.land==='jungle'?'reflectedLight.directSpecular*=mix(vec3(1.),vec3(.36,.15,.09),red_);reflectedLight.indirectSpecular*=mix(vec3(1.),vec3(.55,.30,.20),red_);':''}${sandy?'':'{\n    // A film on mud is no mirror: what the sky gives it comes back muddy. Blue on red earth would be violet.\n    vec3 sky_=reflectedLight.indirectSpecular;reflectedLight.indirectSpecular=mix(sky_,dot(sky_,vec3(.28,.60,.12))*vec3(1.,.95,.76),min(1.,shine*3.)*(1.-.75*still_));reflectedLight.directSpecular*=mix(vec3(1.),vec3(.62,.56,.44),min(1.,shine*3.)*(1.-still_));float shade_=dot(reflectedLight.indirectDiffuse,vec3(.28,.60,.12));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,shade_*vec3(1.04,1.,.78),.70*shine);}'}${sandy?`{vec4 own=pairAt(at3.xz,sumN);float k=own.a*mirror_;reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,own.rgb*(.03+.85*pow(1.-abs(normalize(at3-cameraPosition).y),4.)),k);reflectedLight.directSpecular*=1.-k;}`:''}`)
  s.fragmentShader=unpack(s.fragmentShader)
 }
 m.customProgramCacheKey=()=>'wild-ground-'+r.c.land+low
 return m
}
// Tiles of the grid at four levels, each with a skirt to hide the seams.
export function groundTiles(sc:T.Object3D,r:Relief,material:T.Material,low:boolean){
 const rim:number[]=[];for(let i=0;i<=N;i++)rim.push(i);for(let j=1;j<=N;j++)rim.push(j*(N+1)+N);for(let i=N-1;i>=0;i--)rim.push(N*(N+1)+i);for(let j=N-1;j>0;j--)rim.push(j*(N+1))
 const base=(N+1)*(N+1),index=LOD.map(k=>{
  const a:number[]=[]
  for(let j=0;j<N;j+=k)for(let i=0;i<N;i+=k){const p=j*(N+1)+i,q=p+k,u=p+k*(N+1),w=u+k;if((i/k+j/k)%2)a.push(p,u,q,q,u,w);else a.push(p,u,w,p,w,q)}
  for(let i=0;i<rim.length;i+=k){const j=(i+k)%rim.length;a.push(rim[i],rim[j],base+i,rim[j],base+j,base+i)}
  return new T.BufferAttribute(new Uint16Array(a),1)
 })
 const tiles:{m:T.Mesh,x:number,z:number,l:number,least:number,id:number,forms:number[]}[]=[],{h,nx,nz,x0,z0}=r,w=N*step
 for(let b=0;b<(nz-1)/N;b++)for(let a=0;a<(nx-1)/N;a++){
  const p=new Float32Array((base+rim.length)*3),n=new Int8Array((base+rim.length)*3)
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
   const gi=a*N+i,gj=b*N+j,k=gj*nx+gi,o=3*(j*(N+1)+i),dx=(h[Math.min(nx-1,gi+1)+gj*nx]-h[Math.max(0,gi-1)+gj*nx])/(2*step),dz=(h[gi+Math.min(nz-1,gj+1)*nx]-h[gi+Math.max(0,gj-1)*nx])/(2*step),l=127/Math.hypot(dx,1,dz)
   p[o]=x0+gi*step;p[o+1]=h[k];p[o+2]=z0+gj*step;n[o]=-dx*l;n[o+1]=l;n[o+2]=-dz*l
  }
  rim.forEach((v,i)=>{const o=3*(base+i);p[o]=p[3*v];p[o+1]=p[3*v+1]-5;p[o+2]=p[3*v+2];n[o]=n[3*v];n[o+1]=n[3*v+1];n[o+2]=n[3*v+2]})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setIndex(index[3]);g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='Countryside';m.receiveShadow=true;m.castShadow=false;m.userData.groundGrid=true;sc.add(m);tiles.push({m,x:x0+(a+.5)*w,z:z0+(b+.5)*w,l:3,least:0,id:-1,forms:[]})
 }
 const steps=low?[20,90,560]:[150,330,560]
 let whole:T.BatchedMesh|undefined
 const choose=(x:number,z:number)=>{
  for(const t of tiles){
   const d=Math.max(0,Math.hypot(t.x-x,t.z-z)-w*.7),l=Math.max(t.least,d<steps[0]?0:d<steps[1]?1:d<steps[2]?2:3);if(l===t.l)continue
   t.l=l;if(whole)whole.setGeometryIdAt(t.id,t.forms[l]);else t.m.geometry.setIndex(index[l])
  }
 }
 // Called when whoever cuts into the ground (nature/ground-steps.ts) is done with it. Until then every tile is a mesh of its own.
 // From then on one batch holds them all, each in its four forms: one call for the whole land, every tile culled by itself and
 // the nearest first, so that this dear shader runs once for a point of the picture and not again for the hill behind.
 // A tile that no lens of the ride comes near to is not kept as fine as one under his feet.
 return Object.assign(choose,{join(){
  const own_=new Set<T.Object3D>(tiles.map(t=>t.m)),built=sc.children.filter(o=>o instanceof T.Mesh&&o.material===material&&!own_.has(o)) as T.Mesh[],route=r.c.route.filter((_,i)=>i%5===0),pieces:T.BufferGeometry[]=[]
  for(const t of tiles){
   const near=Math.max(0,Math.sqrt(route.reduce((m,p)=>Math.min(m,(p[0]-t.x)**2+(p[1]+t.z)**2),1e12))-w*.7-70);t.least=near<steps[0]?0:near<steps[1]?1:near<steps[2]?2:3
   const p=t.m.geometry.getAttribute('position') as T.BufferAttribute,n=t.m.geometry.getAttribute('normal') as T.BufferAttribute
   for(let l=t.least;l<4;l++){
    const own=index[l].array,seen=new Int32Array(p.count).fill(-1),from:number[]=[],I=new Uint32Array(own.length)
    for(let i=0;i<own.length;i++){const v=own[i];if(seen[v]<0){seen[v]=from.length;from.push(v)}I[i]=seen[v]}
    const P=new Float32Array(3*from.length),Q=new Int8Array(3*from.length);from.forEach((v,i)=>{for(let j=0;j<3;j++){P[3*i+j]=p.array[3*v+j];Q[3*i+j]=n.array[3*v+j]}})
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3,true));g.setIndex(new T.BufferAttribute(I,1));t.forms[l]=pieces.push(g)-1
   }
  }
  // The banks that were cut exactly along their edges and those of the railway have the same skin, and lie in the same call.
  const cuts=built.map(o=>{const p=o.geometry.getAttribute('position'),n=o.geometry.getAttribute('normal'),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p.array),3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(n.array,v=>Math.round(127*v)),3,true));g.setIndex(new T.BufferAttribute(o.geometry.index?Uint32Array.from(o.geometry.index.array):Uint32Array.from({length:p.count},(_,i)=>i),1));return pieces.push(g)-1})
  const all=pieces.concat(),o=new T.BatchedMesh(tiles.length+cuts.length,all.reduce((k,g)=>k+g.getAttribute('position').count,0),all.reduce((k,g)=>k+g.index!.count,0),material)
  o.sortObjects=true;const ids=all.map(g=>{const id=o.addGeometry(g);g.dispose();return id})
  for(const t of tiles){t.l=Math.max(t.least,t.l);t.forms=t.forms.map(k=>ids[k]);t.id=o.addInstance(t.forms[t.l]);t.m.removeFromParent();t.m.geometry.dispose()}
  for(const [i,k] of cuts.entries()){o.addInstance(ids[k]);built[i].removeFromParent();built[i].geometry.dispose()}
  o.name='Countryside';o.receiveShadow=true;o.castShadow=false;o.userData.groundGrid=true;o.computeBoundingSphere();sc.add(o);whole=o
 }})
}
