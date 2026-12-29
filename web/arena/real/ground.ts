// The ground round a real ring where it is nearer than the survey can draw it: walks of gravel,
// banks of grass, asphalt, bare earth and fallen needles under the trees. The place gives the lines
// along which the ground bends, from the rail outwards, and how high every point lies, and paints a
// plan of what covers it. The survey's own ground lies lower there (`own` in tools/assets/places/sites.py).
//
//   lie(sc,{lines,box:[x0,z0,x1,z1],rise,paint,shade,tones})
import * as T from 'three'
import {wallSheets} from '../../estate'
import {scan} from '../../ground-scan'

export type Spot=[number,number]
type Pen=CanvasRenderingContext2D
export type Tones={grass:number,dry:number,gravel:number,paving:number,litter:number}
export type Lie={
 // Closed lines of as many points each, from the inside to the outside.
 lines:Spot[][],box:[number,number,number,number],rise:(x:number,z:number)=>number,
 // Both draw in metres of the world. Red is gravel, green what lies under trees or is worn bare,
 // blue is paving, black is grass. In the shade map white is open sky.
 paint:(c:Pen)=>void,shade:(c:Pen)=>void,tones:Tones,low:boolean,name?:string
}
const plan=(box:Lie['box'],px:number,ground:string,draw:(c:Pen)=>void)=>{
 const [x0,z0,x1,z1]=box,c=document.createElement('canvas');c.width=Math.round((x1-x0)*px);c.height=Math.round((z1-z0)*px)
 const g=c.getContext('2d')!;g.fillStyle=ground;g.fillRect(0,0,c.width,c.height);g.setTransform(px,0,0,px,-x0*px,-z0*px);draw(g)
 const t=new T.CanvasTexture(c);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t
}
let kept:T.MeshStandardMaterial|undefined
// One shader for every place. What differs are its numbers.
const live={kinds:{value:null as T.Texture|null},open:{value:null as T.Texture|null},frame:{value:new T.Vector4()},grass_:{value:new T.Color()},dry_:{value:new T.Color()},gravel_:{value:new T.Color()},paving_:{value:new T.Color()},litter_:{value:new T.Color()},
 walls:{value:null as T.Texture|null},wallsN:{value:null as T.Texture|null},turfPic:{value:null as T.Texture|null},turfN:{value:null as T.Texture|null}}
function material(){
 if(kept)return kept
 const m=kept=new T.MeshStandardMaterial({roughness:.95});m.name='Ground of the place';m.userData.kept=true
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,live)
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;uniform sampler2D kinds,open,turfPic,turfN;uniform highp sampler2DArray walls,wallsN;uniform vec4 frame;uniform vec3 grass_,dry_,gravel_,paving_,litter_;
   float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
   vec3 tone(float l,vec2 q,out vec2 n){vec3 t=texture(walls,vec3(q,l)).rgb;n=texture(wallsN,vec3(q,l)).xy*2.-1.;return t*t*2.5;}
   vec2 lean_;float deep_;
  `+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 q=at3.xz,uv=(q-frame.xy)*frame.zw;float d=length(vViewPosition),away=smoothstep(18.,120.,d);
    float n1=n2(q*1.1)*.5+n2(q*3.7)*.3+n2(q*11.)*.2,big=n2(q*.034+7.)*.5+n2(q*.11)*.3+n2(q*.37)*.2,fine=n2(q*23.);
    vec3 k=texture2D(kinds,uv+(vec2(n2(q*.9),n2(q*.9+31.))-.5)*.9*frame.zw).rgb;float sky_=texture2D(open,uv).r;
    float gravel=smoothstep(.38,.62,k.r+.5*(n1-.5)*step(.02,k.r)),pave=smoothstep(.44,.56,k.b),bare=clamp(k.g+.75*(n1-.5)*step(.02,k.g)+.25*(big-.5)*step(.02,k.g),0.,1.);
    // Grass: the scan of a lawn, longer and drier where nobody mows it, with clover and seed heads.
    vec3 mean=vec3(.1376,.2424,.0239),a=texture2D(turfPic,q*.62).rgb,b=texture2D(turfPic,vec2(q.x*.777+q.y*.629,q.y*.777-q.x*.629)*.23+.3).rgb;
    float grain=mix(dot(a/mean,vec3(.3,.6,.1)),dot(b/mean,vec3(.3,.6,.1)),.35),patch_=n2(q*.21+3.)*.55+n2(q*.83)*.3+n2(q*2.9)*.15;
    vec3 green=mix(grass_,dry_,smoothstep(.42,.78,patch_+.35*(big-.5)))*mix(.12+.88*grain,.42+.58*grain,away)*(.78+.44*big)*mix(1.,.70+.60*n1,away*.8);
    green*=mix(vec3(1.),vec3(.72,.86,.62),smoothstep(.58,.70,n2(q*.55+19.))*.55);
    green=mix(green,green*vec3(1.5,1.35,1.05),smoothstep(.80,.93,fine*.5+n2(q*6.1+4.)*.5)*(1.-away)*.6);
    // Needles, dust and thin turf below the crowns. Tufts stand up through it.
    vec2 w=q*vec2(9.,7.)+vec2(n2(q*3.),n2(q*3.+9.))*2.;float needle=n2(w)*.6+n2(w*2.7)*.4;
    vec2 e1,e2,e3;vec3 earth=tone(12.,q*.36,e1)*litter_*mix(.62,1.28,needle)*(.8+.4*big);
    vec3 under=mix(earth,green*.72,smoothstep(.52,.74,n1+.22*(patch_-.5))*.75);
    vec3 col=mix(green,under,bare);
    // Gravel: raked, driven over, thin in the wheel tracks and with fine dust along its middle.
    vec3 stones=mix(tone(9.,q*.55,e2),tone(9.,vec2(q.y,-q.x)*.37+.4,e3),.45);float l=dot(stones,vec3(.34,.5,.16));
    vec3 walk=mix(vec3(l),stones,.35)*gravel_*(.80+.42*big)*(.86+.28*n2(q*vec2(1.7,1.9)));walk=mix(walk,gravel_*.62*(.75+.5*n1),.45*smoothstep(.5,.8,n2(q*.27+41.)));
    walk*=1.-.16*smoothstep(.6,.9,n2(q*5.3));
    col=mix(col,walk,gravel);
    vec2 e4;vec3 tar=paving_*tone(11.,q*.45,e4)*(.80+.36*n2(q*.08+3.))*(.92+.16*n1);tar*=1.-.22*smoothstep(.62,.8,n2(vec2(q.x*.19+q.y*.12,q.y*.5)));
    col=mix(col,tar,pave);
    vec3 gn=texture2D(turfN,q*.62).xyz;lean_=((gn.xy*2.-1.)*.7*(1.-gravel)*(1.-pave)+(e2+e3)*.5*gravel+e4*.4*pave)*(1.-.85*away);
    deep_=mix(mix(gn.z,1.,away*.7),1.,max(gravel,pave))*mix(.30,1.,sky_);col*=mix(.80,1.,sky_);
    diffuseColor.rgb=col;}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(lean_.x,0.,-lean_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.45;material.specularF90=.15;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.indirectSpecular*=deep_*.5;')
 }
 m.customProgramCacheKey=()=>'ground-of-the-place'
 return m
}
export function lie(sc:T.Object3D,o:Lie){
 const [a,b]=wallSheets()??[],n=o.lines[0].length,p:number[]=[],i:number[]=[]
 for(const l of o.lines)for(const [x,z] of l)p.push(x,o.rise(x,z),z)
 for(let j=1;j<o.lines.length;j++)for(let k=0;k<n;k++){const A=(j-1)*n+k,B=(j-1)*n+(k+1)%n,C=j*n+k,D=j*n+(k+1)%n;i.push(A,D,C,A,B,D)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 // Whichever way the lines run, the ground looks up.
 const N=g.attributes.normal;let up=0;for(let k=0;k<N.count;k++)up+=N.getY(k)
 if(up<0){for(let k=0;k<i.length;k+=3){const t=i[k+1];i[k+1]=i[k+2];i[k+2]=t}g.setIndex(i);g.computeVertexNormals()}
 const [x0,z0,x1,z1]=o.box,px=o.low?2:4
 live.kinds.value?.dispose();live.open.value?.dispose()
 live.kinds.value=plan(o.box,px,'#000',o.paint);live.open.value=plan(o.box,1,'#fff',o.shade);live.frame.value.set(x0,z0,1/(x1-x0),1/(z1-z0))
 live.grass_.value.set(o.tones.grass);live.dry_.value.set(o.tones.dry);live.gravel_.value.set(o.tones.gravel);live.paving_.value.set(o.tones.paving);live.litter_.value.set(o.tones.litter)
 live.walls.value=a??null;live.wallsN.value=b??null;live.turfPic.value=scan('turf')??null;live.turfN.value=scan('turf-n')??null
 const m=new T.Mesh(g,material());m.name=o.name??'Ground beside the ring';m.receiveShadow=true;m.castShadow=false;sc.add(m)
 return m
}
