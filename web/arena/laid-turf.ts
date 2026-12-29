// Turf that is rolled out indoors for a week: short, dense, cut at its edge. From the saddle one sees a pile and not
// blades, so the pile is worked out for every point of the picture, and only what stands up against the light, above all
// along the edges, is drawn as blades.
import * as T from 'three'
import {rand} from '../mesh'

export function turfPaint(color:number){
 const m=new T.MeshStandardMaterial({color,roughness:.93,metalness:0,envMapIntensity:.6});m.name='Laid turf'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 sodAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n sodAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 sodAt;
   float sodHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float sodNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(sodHash(i),sodHash(i+vec2(1.,0.)),f.x),mix(sodHash(i+vec2(0.,1.)),sodHash(i+1.),f.x),f.y);}
   // Blades lie three ways across each other; which of them is on top changes from one hand's breadth to the next.
   float sodPile(vec2 p){float a_=sodNoise(p*11.),b_=sodNoise(p*13.+9.);vec2 u=vec2(p.x*.86+p.y*.5,p.y*.86-p.x*.5),v=vec2(p.x*.6-p.y*.8,p.y*.6+p.x*.8);
    return mix(mix(sodNoise(p*vec2(230.,46.)),sodNoise(u*vec2(210.,52.)+5.),smoothstep(.35,.65,a_)),sodNoise(v*vec2(220.,40.)+17.),smoothstep(.4,.7,b_));}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float sodFar=smoothstep(.0018,.011,length(fwidth(sodAt.xz))),sodP=mix(sodPile(sodAt.xz),.5,sodFar),sodC=sodNoise(sodAt.xz*27.)*.6+sodNoise(sodAt.xz*6.3)*.4,sodW=sodNoise(sodAt.xz*1.7+3.);
   diffuseColor.rgb*=(.40+1.20*sodP)*(.72+.56*sodC);
   // Here and there it has been on the lorry too long.
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.32,1.06,.86),smoothstep(.55,.85,sodW)*.8)*mix(vec3(.93,1.,1.05),vec3(1.12,1.03,.82),sodC);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float e_=.004;vec2 g_=vec2(sodPile(sodAt.xz+vec2(e_,0.))-sodP,sodPile(sodAt.xz+vec2(0.,e_))-sodP)*(1.-sodFar)+.5*vec2(sodNoise(sodAt.xz*27.+3.)-.5,sodNoise(sodAt.zx*27.+8.)-.5);normal=normalize(normal-(viewMatrix*vec4(g_.x,0.,g_.y,0.)).xyz*.75);}`)
 }
 m.customProgramCacheKey=()=>'laid turf'
 return m
}
// `where` says for a point how far in from the edge it lies, 0 to 1, or less than nothing where there is no turf.
export function turfBlades(color:number,spots:Iterable<readonly [x:number,z:number,y:number,edge:number]>,seed:number){
 const p:number[]=[],n:number[]=[],c:number[]=[],r=rand(seed),C=new T.Color(color),{sin,cos}=Math
 for(const [x,z,y,edge] of spots){
  const a=r()*6.3,lean=.35+.9*r(),h=(.020+.022*r())*(1+.75*edge*r()),w=.0034+.0030*r(),X=x+h*lean*sin(a),Z=z+h*lean*cos(a),dry=r()<.09,k=.75+.75*r(),g=dry?[1.9,1.35,.9]:[.95+.5*r(),1.15,.80]
  p.push(x-w*cos(a),y,z+w*sin(a),x+w*cos(a),y,z-w*sin(a),X,y+h,Z);for(let i=0;i<3;i++)n.push(.35*sin(a),1,.35*cos(a))
  for(const q of [.55,.55,1.55])c.push(C.r*g[0]*k*q,C.g*g[1]*k*q,C.b*g[2]*k*q)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.normalizeNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.8,metalness:0,side:T.DoubleSide,envMapIntensity:.6})
 // Both sides are lit from above: a blade this thin lets the light through.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')};m.customProgramCacheKey=()=>'blades of laid turf'
 const e=new T.Mesh(o,m);e.name='Blades of the turf';e.receiveShadow=true;return e
}
