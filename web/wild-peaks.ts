// Snow mountains behind a waterfall. The height is a worn fractal: slopes
// that are steep already take less of the finer relief, as water leaves them.
import * as T from 'three'
import type {Plate,Rig} from './photo-sky'
import {airShader} from './land'
import {wallOf} from './wild-falls'
import {smooth,type Relief} from './wild-relief'
import {noiseShader,wildSheets} from './wild-ground'

const hash=(i:number,j:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
// Smooth noise with its two slopes.
function slope(x:number,y:number,out:Float64Array){
 const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10),du=30*f*f*(f*(f-2)+1),dv=30*g*g*(g*(g-2)+1)
 const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1),k=b-a,l=c-a,m=a-b-c+d
 out[0]=a+k*u+l*v+m*u*v;out[1]=du*(k+m*v);out[2]=dv*(l+m*u)
}
const cell=new Float64Array(3),tall=.64
export function worn(x:number,y:number,octaves=9){
 let a=0,b=1,dx=0,dy=0
 for(let i=0;i<octaves;i++){slope(x,y,cell);dx+=cell[1];dy+=cell[2];a+=b*cell[0]/(1+dx*dx+dy*dy);b*=.5;const u=1.6*x-1.2*y;y=1.2*x+1.6*y;x=u}
 return a
}
// Summits: metres beyond the falls, metres to the right, height, girth.
const summits=[[2350,-190,1010,760],[2700,900,800,900],[2500,-1350,820,820],[2100,1750,560,900],[1900,-2250,520,900]]
// What a lake needs to know of them: how high they stand in each direction.
export type Skyline={map:T.DataTexture}
export function peaks(root:T.Object3D,r:Relief,p:Plate,rig:Rig,sun:T.Vector3,low:boolean):Skyline|undefined{
 const w=wallOf(r),sheets=wildSheets();if(!w||!sheets||typeof document==='undefined')return
 const [cx,cv]=w.at(0,0),[ax,av]=w.at(0,-10),n=Math.hypot(ax-cx,av-cv),ux=(ax-cx)/n,uv=(av-cv)/n
 // Along the valley and across it, from the lip of the falls.
 const height=(s:number,t:number,octaves=9)=>{
  let top=0;for(const [a,b,h,g] of summits)top+=h*Math.exp(-((s-a)**2+(t-b)**2)/(g*g))
  const d=Math.hypot(s,t),rise=smooth(560,1900,d)*smooth(-500,900,s),q=worn(s*.00115+4.7,t*.00115+1.9,octaves)
  return tall*rise*(top*(.42+.86*q)+230*q*smooth(500,1200,d))-26*(1-smooth(560,900,d))
 }
 const cols=low?190:440,rows=low?64:150,W=cols+1,count=W*(rows+1),at=new Float32Array(3*count),up=new Float32Array(3*count),lit=new Float32Array(count),index:number[]=[]
 const place=(i:number,j:number):[number,number]=>{const a=(i/cols*2-1)*1.42,d=560*Math.pow(3500/560,j/rows);return [d*Math.cos(a),d*Math.sin(a)]}
 // A coarser square map tells which slopes lie in the shade of a ridge.
 const M=low?150:300,span=7400,map=new Float32Array(M*M);for(let j=0;j<M;j++)for(let i=0;i<M;i++)map[j*M+i]=height((j/(M-1)-.05)*span*.55,(i/(M-1)-.5)*span,7)
 const look=(s:number,t:number)=>{const x=(t/span+.5)*(M-1),y=(s/(span*.55)+.05)*(M-1);if(x<0||y<0||x>=M-1||y>=M-1)return -100;const i=x|0,j=y|0,f=x-i,g=y-j,k=j*M+i;return (map[k]*(1-f)+map[k+1]*f)*(1-g)+(map[k+M]*(1-f)+map[k+M+1]*f)*g}
 const ls=sun.x*ux-sun.z*uv,lt=-sun.x*uv-sun.z*ux,flat=Math.hypot(sun.x,sun.z)
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const k=j*W+i,[s,t]=place(i,j),y=height(s,t),e=5+s*.002,hs=(height(s+e,t)-height(s-e,t))/(2*e),ht=(height(s,t+e)-height(s,t-e))/(2*e)
  at.set([cx+ux*s-uv*t,y,-(cv+uv*s+ux*t)],3*k)
  const nx=-(ux*hs-uv*ht),nz=uv*hs+ux*ht,l=Math.hypot(nx,1,nz);up.set([nx/l,1/l,nz/l],3*k)
  let free=1;for(let d=36;d<1900;d*=1.13){const over=y+4+sun.y/flat*d-look(s+ls/flat*d,t+lt/flat*d);free=Math.min(free,.5+over/(d*.05));if(free<=0)break}
  lit[k]=Math.max(0,Math.min(1,free));if(i&&j)index.push(k-W-1,k-W,k-1,k-1,k-W,k)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('normal',new T.BufferAttribute(up,3));g.setAttribute('lit',new T.BufferAttribute(lit,1));g.setIndex(index)
 const plate=new T.Texture(p.image);plate.colorSpace=T.NoColorSpace;plate.wrapS=T.RepeatWrapping;plate.minFilter=plate.magFilter=T.LinearFilter;plate.generateMipmaps=false;plate.needsUpdate=true
 const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{sheet:{value:sheets[0]},slopes:{value:sheets[1]},plate:{value:plate},azimuth:{value:p.azimuth},bias:{value:p.bias},gain:{value:rig.sky*1.25},
   sun:{value:sun.clone().normalize()},key:{value:new T.Vector3(...rig.tint).multiplyScalar(rig.sun)},fill:{value:rig.sky},murk:{value:(r.b.murk??1)*6.2}},
  // It stands beyond the far plane: keep its order in depth and squeeze it in.
  vertexShader:'attribute float lit;varying vec3 spot,up_;varying float sun_;void main(){spot=(modelMatrix*vec4(position,1.)).xyz;up_=normal;sun_=lit;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.034/gl_Position.w);}',
  fragmentShader:`precision highp sampler2DArray;varying vec3 spot,up_;varying float sun_;uniform sampler2DArray sheet,slopes;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,murk;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   vec3 side(sampler2DArray s,vec3 w,float k,float l){return texture(s,vec3(spot.zy*k,l)).rgb*w.x+texture(s,vec3(spot.xz*k,l)).rgb*w.y+texture(s,vec3(spot.xy*k,l)).rgb*w.z;}
   void main(){
    vec3 N=normalize(up_),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float y=spot.y/${tall.toFixed(2)},d=length(spot-cameraPosition);
    float big=noise(spot.xz*.0042)*.6+noise(spot.xz*.013+3.)*.4,small=noise(spot.xz*.047)*.6+noise(spot.xz*.13)*.4;
    vec3 a=side(sheet,w,.0085,10.),b=side(sheet,w,.031,10.),n1=side(slopes,w,.0085,10.)*2.-1.,n2=side(slopes,w,.031,10.)*2.-1.;
    float grain=dot(a,vec3(.33))*dot(b,vec3(.33))/.17,bed=.5+.5*sin(y*.115+5.*noise(spot.xz*.0023)+2.*noise(spot.xz*.02));
    vec3 rock=mix(vec3(.098,.100,.104),vec3(.255,.248,.236),clamp(.25+.55*grain+.18*bed,0.,1.))*mix(vec3(1.06,.97,.90),vec3(.93,1.,1.08),big);
    vec3 scree=vec3(.235,.225,.205)*(.7+.6*small),grass=vec3(.105,.135,.045)*(.7+.7*small);
    // Forest up to the tree line, then alpine grass, scree and bare faces.
    float line=y+120.*(big-.5)+45.*(small-.5),steep=1.-N.y;
    vec2 q1=mat2(.8,.6,-.6,.8)*spot.xz,q2=mat2(.28,.96,-.96,.28)*spot.xz;float crowns=noise(q1*.145)*.38+noise(q2*.31+7.)*.36+noise(q1.yx*.67+3.)*.26;
    vec3 wood=mix(vec3(.013,.026,.013),vec3(.052,.082,.030),crowns*crowns*1.5)*(.8+.5*big);
    vec3 col=mix(grass,scree,smoothstep(380.,520.,line));col=mix(col,rock,smoothstep(.17,.34,steep+.10*(grain-.8)));
    float trees=smoothstep(390.,285.,line)*smoothstep(.62,.40,steep);col=mix(col,wood,trees);
    float lie=smoothstep(450.,700.,line+150.*(1.-smoothstep(.22,.42,steep)))*smoothstep(.60,.36,steep+.22*(small-.5)+.12*(grain-.8));
    col=mix(col,vec3(.86,.89,.93),lie*(1.-trees));
    N=normalize(N+(n1*.55+n2*.42)*(1.-.75*lie)*(1.-trees)+trees*.75*vec3(noise(spot.xz*.31)-.5,0.,noise(spot.zx*.31+5.)-.5));
    float face=max(0.,dot(N,sun))*smoothstep(.12,.88,sun_),sky_=.62+.38*N.y;
    vec3 light=key*face+fill*vec3(.86,1.,1.22)*sky_*mix(.75,1.,smoothstep(.1,.7,grain))+(key*sun.y+fill)*vec3(.050,.048,.036)*(1.-N.y);light=mix(light,light*(.45+.75*crowns),trees);
    vec3 lit=col*.3183*light+lie*vec3(.02,.03,.05)*fill;
    vec3 through=exp(-d*vec3(1.55,2.15,3.6)*1e-5*murk);through*=mix(.62,1.,smoothstep(20.,260.,y+60.*noise(spot.xz*.004+2.)));
    vec2 h=normalize(spot.xz-cameraPosition.xz),s_=vec2(-h.y,h.x);vec3 veil=(air(normalize(h+.16*s_),.07)+air(normalize(h-.16*s_),.07)+air(normalize(h+.30*s_),.10)+air(normalize(h-.30*s_),.10))*.225;
    veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,.8);
    gl_FragColor=vec4(lit*through+veil*(1.-through),1.);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;m.addEventListener('dispose',()=>plate.dispose())
 const mesh=new T.Mesh(g,m);mesh.name='Snow mountains';mesh.frustumCulled=false;mesh.renderOrder=-19;mesh.castShadow=mesh.receiveShadow=false;mesh.userData.noShadow=true;root.add(mesh)
 // Seen from the middle of the course, one value to each part of the circle.
 const n1=512,sky=new Uint8Array(n1),[mx,mz]=[r.box.x+r.box.z/2,r.box.y+r.box.w/2]
 for(let k=0;k<count;k++){const x=at[3*k]-mx,z=at[3*k+2]-mz,i=Math.floor((Math.atan2(z,x)/6.2831853+1)%1*n1),e=Math.round(Math.max(0,at[3*k+1])/Math.hypot(x,z)*510);for(let o=-2;o<=2;o++){const m=(i+o+n1)%n1;if(e>sky[m])sky[m]=Math.min(255,e)}}
 const line=new T.DataTexture(sky,n1,1,T.RedFormat);line.unpackAlignment=1;line.wrapS=T.RepeatWrapping;line.minFilter=line.magFilter=T.LinearFilter;line.needsUpdate=true;m.addEventListener('dispose',()=>line.dispose())
 return {map:line}
}
