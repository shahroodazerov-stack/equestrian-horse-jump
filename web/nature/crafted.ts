// What a carver, a painter and a paper folder leave on their work. The figures
// beside the fences are cut from one trunk: the rings of the year run through
// the wood itself, so they follow every hollow the gouge has made, the way
// they do in a real carving. Each corner of a figure knows where it stands in
// its trunk (`solid`, metres from the pith and above the foot).
import * as T from 'three'
import {houseMaterial,type Kit,type C,type P} from '../wild-houses'
import {rework} from './living-shaders'

// wood: cut and left to the weather. paint: the same under milk paint that has
// begun to wear off the ridges. fold: waxed paper, its corners told by their
// place in the triangle. print: the same with waves printed on it. glass: an eye.
// cloth: canvas that hangs, lit through by the sun.
export const H={wood:20,paint:21,fold:22,print:23,glass:24,horn:25,cloth:26} as const
const head=`varying vec3 solid_;float craft_=0.;vec3 thin_=vec3(0.);
 vec3 c33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float c31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float grain3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(c31(i),c31(i+vec3(1,0,0)),f.x),mix(c31(i+vec3(0,1,0)),c31(i+vec3(1,1,0)),f.x),f.y),mix(mix(c31(i+vec3(0,0,1)),c31(i+vec3(1,0,1)),f.x),mix(c31(i+vec3(0,1,1)),c31(i+vec3(1,1,1)),f.x),f.y),f.z);}
 // Dishes that a gouge leaves side by side, with a ridge where two of them meet. 0 in the middle of a dish.
 float gouge(vec3 p){vec3 b=floor(p-.5);float a=2.;for(int i=0;i<8;i++){vec3 c=b+vec3(float(i&1),float((i>>1)&1),float(i>>2)),r=c+.5+.62*(c33(c)-.5)-p;a=min(a,dot(r,r));}return min(a,1.);}
 // Height of the worked surface in metres.
 float cutAt(vec3 p){return craft_>25.5?.060*abs(grain3(p*vec3(2.3,.8,2.3))-.5)+.010*abs(grain3(p*vec3(9.,3.,9.))-.5):craft_>21.5?.050*abs(grain3(p*1.35)-.5)+.012*abs(grain3(p*4.7+9.)-.5):.026*gouge(p*vec3(8.6,4.3,8.6))+.004*grain3(p*vec3(34.,3.,34.));}
`
export function crafted(warm:number){
 const m=houseMaterial(warm)
 rework(m,'crafted',{},head,[
  ['}else{diffuseColor.rgb=tint*(.86',`}else if(l>=20){
    craft_=float(l);vec3 p=solid_,N=normalize(wide3);float reach=length(fwidth(p)),near_=1.-smoothstep(.035,.11,reach),fine=1.-smoothstep(.008,.030,reach);
    if(l==20||l==21){
     float g=gouge(p*vec3(8.6,4.3,8.6)),ridge=smoothstep(.16,.52,g);
     // The rings, drawn out of the round by the wind of a hundred years. The heart is darker than the sap.
     float r=length(p.xz+.42*(vec2(grain3(p*vec3(1.1,.42,1.1)+3.),grain3(p*vec3(1.1,.42,1.1)+17.))-.5)),f_=fract(r*15.),late=smoothstep(.25,.86,f_)*(1.-smoothstep(.90,1.,f_)),broad=grain3(vec3(r*4.3,p.y*.16,2.)),fibre=grain3(p*vec3(46.,3.4,46.));
     vec3 wood=(l==20?tint:vec3(.27,.215,.150))*(.64+.62*broad)*(1.-.34*late*near_)*(.90+.20*mix(.5,fibre,fine));
     // Cracks that opened as the trunk dried: from the bark to the heart, dark, each with an end.
     float a_=atan(p.z,p.x)/6.2832*7.+.55*grain3(vec3(p.xz/max(.05,length(p.xz))*1.4,p.y*.75)),kind=c31(vec3(floor(a_+.5),3.,7.)),c_=abs(fract(a_+.5)-.5)*max(.12,length(p.xz))*.9,open_=smoothstep(.36,.60,grain3(vec3(kind*37.,p.y*.62,5.)))*step(.30,kind),crack=(1.-smoothstep(.004,.012+.022*open_+reach*.5,c_))*open_;
     if(l==20){
      // Oiled every spring where the tint is a strong one: there the wood keeps its colour.
      float oiled=smoothstep(.66,.78,1.-tint.b/max(tint.r,.001)),silver=(smoothstep(-.25,.85,N.y)*.42+.22*grain3(p*1.7+5.))*(1.-.72*oiled);float grey_=dot(wood,vec3(.3,.5,.2));wood=mix(wood,vec3(1.06,1.,.90)*grey_*1.12,silver);diffuseColor.rgb=wood*(.80+.34*ridge*near_);gloss_=.86;}
     else{
      // Brush strokes that lie across the form, thin on every ridge, gone where hands and weather have been.
      // White is painted afresh every spring: few flakes, no open crack.
      float cared=smoothstep(.80,.86,tint.b/max(tint.r,.001));crack*=1.-cared;
      float stroke=grain3(p*vec3(5.,26.,5.)),off=grain3(p*2.6+1.)*.55+grain3(p*9.7)*.30+.24*ridge+.20*smoothstep(.9,.0,p.y)-.085*cared,bare=smoothstep(.735,.775,off),lip=smoothstep(.70,.735,off)-bare;
      vec3 coat=tint*(.80+.30*stroke)*(.86+.28*grain3(p*1.3+7.));coat=mix(coat,vec3(dot(coat,vec3(.3,.5,.2)))*1.25,.16*smoothstep(0.,.9,N.y));diffuseColor.rgb=mix(coat*(1.-.30*lip),wood*.86,bare);gloss_=mix(.60,.88,bare);}
     diffuseColor.rgb*=1.-.80*crack;crev_=(1.-.75*crack)*(.74+.26*mix(1.,ridge,near_));
     // Rain runs down in dark threads; the foot stays wet, and moss has come up from the ground and sits on every ledge.
     float run=smoothstep(.56,.84,grain3(vec3(p.x*6.,p.y*.35,p.z*6.)+21.));diffuseColor.rgb*=1.-.26*run*smoothstep(.75,-.2,N.y);
     diffuseColor.rgb*=mix(vec3(.42,.42,.36),vec3(1.),smoothstep(-.05,.85,p.y+.5*(grain3(p*2.1+2.)-.5)));
     float moss=smoothstep(.70,.86,grain3(p*2.4+11.)*.52+grain3(p*8.3)*.26+(l==20?.44*smoothstep(1.35,.0,p.y):.30*smoothstep(.55,.0,p.y))+.10*N.y+.10*ridge-.13*smoothstep(1.3,2.3,p.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.088,.020)*(.55+.9*grain3(p*31.)),moss*.88);crev_=mix(crev_,1.,moss);gloss_=mix(gloss_,.97,moss);
    }else if(l==22||l==23){
     // Paper that was folded once and opened again: worn pale along each edge, fibres in the sheet, wet at the foot.
     vec3 b=vec3(u,max(0.,1.-u.x-u.y));float e=min(min(b.x,b.y),b.z),w_=fwidth(e),edge=1.-smoothstep(.006,.020+w_,e),shy=1.-smoothstep(.0,.16,e),fib=grain3(p*vec3(90.,14.,38.));
     vec3 col=tint*(.90+.12*grain3(p*1.9))*(.95+.10*mix(.5,fib,fine));
     if(l==23){vec2 q=vec2(p.x+p.z*.35,p.y+p.z*.5)*3.3;q.x+=.5*mod(floor(q.y*2.),2.);vec2 c=vec2(fract(q.x)-.5,fract(q.y*2.)*.5);float d_=length(c),arc=smoothstep(.055,.02,abs(fract(d_*6.)-.5)-.12)*step(d_,.5);col=mix(col,col*.35+vec3(.62,.58,.50)*.75,arc*.62*near_);}
     col=mix(col,col*1.15+vec3(.05),edge*.55);col*=1.-.13*shy;col=mix(col*vec3(.62,.60,.50),col,smoothstep(.1,1.1,p.y+.6*(grain3(p*2.3)-.5)));float stain=smoothstep(.62,.80,grain3(vec3(p.x*3.,p.y*.7,p.z*3.)+5.));col*=1.-.15*stain;
     diffuseColor.rgb=col;gloss_=.66;crev_=1.-.18*shy;thin_=col;
    }else if(l==26){
     // Canvas: a thread that shows close by, seams, rain marks, green at the foot where it has stood in the grass.
     float th=sin((p.x+p.z)*900.)*sin(p.y*900.)*(1.-smoothstep(.0006,.0025,reach));vec3 col=tint*(.86+.20*grain3(p*1.7))*(1.+.06*th)*(1.-.10*smoothstep(.62,.8,grain3(vec3(p.x*2.6,p.y*.6,p.z*2.6)+4.)));col=mix(col*vec3(.66,.66,.52),col,smoothstep(.0,.55,p.y+.3*(grain3(p*3.)-.5)));diffuseColor.rgb=col;gloss_=.90;thin_=col;
    }else if(l==25){diffuseColor.rgb=tint*(.70+.45*grain3(p*vec3(9.,30.,9.)))*(.9+.2*grain3(p*60.));gloss_=.52;}
    else{diffuseColor.rgb=tint;gloss_=.10;}
   }else{diffuseColor.rgb=tint*(.86`],
  ['#include <emissivemap_fragment>',`{float reach=length(fwidth(solid_));float amount=(1.-smoothstep(.045,.12,reach))*(craft_>19.5&&craft_<23.5||craft_>25.5?1.:0.);
   if(amount>0.){float h0=cutAt(solid_);vec2 dh=vec2(cutAt(solid_+dFdx(solid_)),cutAt(solid_+dFdy(solid_)))-h0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-amount*sign(det)*(dh.x*r1+dh.y*r2));}}
  #include <emissivemap_fragment>`],
  ['#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   if(craft_>21.5&&craft_<23.5||craft_>25.5){float back=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=pow(max(thin_,vec3(1e-4)),vec3(.85))*directionalLights[0].color*RECIPROCAL_PI*back*.36;}
   #endif`]
 ],[['varying float own;','varying float own;attribute vec3 solid;varying vec3 solid_;'],['mat_=matter;','mat_=matter;solid_=solid;']])
 return m
}
// Where each corner lies in its own trunk. What never told it stands at the pith and is no carving.
const trunks=new WeakMap<Kit,number[]>()
export const solidOf=(k:Kit)=>{let a=trunks.get(k);if(!a)trunks.set(k,a=[]);while(a.length<k.p.length)a.push(0);return a}
export const withSolid=(k:Kit)=>{const g=k.geometry();g.setAttribute('solid',new T.Float32BufferAttribute(solidOf(k),3));return g}
// A surface worked from the round: at(u,v) says where each point lies, u once round and v from foot to head. The
// light on it comes from the surface itself, so feathers and muscles need no seams. `crisp`: one colour for each
// patch, for stripes that are sewn and not painted.
export function form(k:Kit,nu:number,nv:number,at:(u:number,v:number)=>P,l:number,t:C|((u:number,v:number,p:P)=>C),closed=true,crisp=false){
 // On Performance the same thing with a third of the corners.
 if(k.far){nu=Math.max(6,Math.round(nu*(crisp?1:.62)));nv=Math.max(1,Math.round(nv*.62))}
 const p:P[][]=[],n:P[][]=[];for(let j=0;j<=nv;j++)p.push(Array.from({length:nu+1},(_,i)=>at(closed&&i===nu?0:i/nu,j/nv)))
 for(let j=0;j<=nv;j++){n.push([]);for(let i=0;i<=nu;i++){const w=(i:number)=>closed?(i+nu)%nu:Math.max(0,Math.min(nu,i)),a=p[j][w(i+1)],b=p[j][w(i-1)],c=p[Math.min(nv,j+1)][i],d=p[Math.max(0,j-1)][i],x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=Math.hypot(...m)||1;n[j].push([m[0]/s,m[1]/s,m[2]/s])}}
 // At a pole the ring has no width; its light is that of the ring beside it, all together.
 for(const [j,o] of [[0,1],[nv,nv-1]] as const)if(Math.hypot(p[j][0][0]-p[j][nu>>1][0],p[j][0][1]-p[j][nu>>1][1],p[j][0][2]-p[j][nu>>1][2])<1e-4){const m=n[o].slice(0,nu).reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]] as P,[0,0,0] as P),s=Math.hypot(...m)||1;for(let i=0;i<=nu;i++)n[j][i]=[m[0]/s,m[1]/s,m[2]/s]}
 const c=typeof t==='function'?t:()=>t
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)for(const [a,b] of [[j,i],[j,i+1],[j+1,i+1],[j,i],[j+1,i+1],[j+1,i]]){const q=p[a][b];k.p.push(...q);k.n.push(...n[a][b]);k.m.push(b/nu*3,a/nv*3,l);k.c.push(...(crisp?c((i+.5)/nu,(j+.5)/nv,q):c(b/nu,a/nv,q)))}
}
