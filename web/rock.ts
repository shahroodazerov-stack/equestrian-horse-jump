// The Rock of Monaco as it stands over the harbour: grey limestone with
// scrub on its ledges, the ramparts of the old town along the edge, and the
// towers of the palace. The relief behind it comes from the survey.
import * as T from 'three'
import type {Plant} from './groves'
import {hazed} from './landmarks'
import {V,bake,box,group,mesh,rand,rod} from './mesh'
const {floor,sin,hypot,max,min,abs,pow}=Math
const edge=[[-425,-440],[-365,-372],[-300,-326],[-180,-306],[-60,-318],[30,-330],[66,-292],[165,-244],[212,-250],[228,-310],[204,-384]],top=55.4,foot=5
const hash=(x:number,y:number)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
const length=edge.slice(1).reduce((s,p,i)=>s+hypot(p[0]-edge[i][0],p[1]-edge[i][1]),0)
// A point of the edge, rounded at the corners, with the way out over the drop.
function along(s:number){
 const raw=(s:number)=>{let k=0,u=min(length,max(0,s));while(k<edge.length-2){const l=hypot(edge[k+1][0]-edge[k][0],edge[k+1][1]-edge[k][1]);if(u<=l)break;u-=l;k++}
  const [a,b]=[edge[k],edge[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l]}
 let x=0,z=0;for(let i=-3;i<=3;i++){const p=raw(s+i*6);x+=p[0]/7;z+=p[1]/7}
 const a=raw(s-20),b=raw(s+20),dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1
 return {x,z,u:-dz/l,v:dx/l}
}
const wallFoot=(s:number)=>45.5+3*noise(s*.05,3)+5.5*Math.min(1,max(0,(noise(s*.011,5)-.42)*5))+(s>560?-min(16,(s-560)*.16):0)
// How far the face stands out from the edge at a height.
function face(s:number,y:number){
 const w=wallFoot(s);if(y>=w)return 12+(top-y)*.09
 const t=(y-foot)/(w-foot),bench=noise(s*.021+7,y*.10)*.62+noise(s*.06,y*.23+4)*.38,cleft=max(0,.56-noise(s*.085+.6*noise(s*.02,y*.05),y*.028+9))
 return 15+17*pow(1-t,1.25)+11*(bench-.45)-15*cleft+2.6*(noise(s*.31,y*.29)-.5)+1.1*(noise(s*.9,y*.8)-.5)
}
export function theRock(root:T.Object3D,sheet:[T.DataArrayTexture,T.DataArrayTexture],low:boolean,lit:boolean,murk:number,plan:Plant[],ground:(x:number,z:number)=>number){
 const n=Math.round(length/(low?6:2.6)),rows=low?16:34,p:number[]=[],stone:number[]=[],index:number[]=[],r=rand(98000)
 for(let i=0;i<=n;i++){
  const s=length*i/n,{x,z,u,v}=along(s),w=wallFoot(s),put=(o:number,y:number,k:number)=>{p.push(x+u*o,y,z+v*o);stone.push(k)}
  for(let j=0;j<=rows;j++){const y=foot+(w-.02-foot)*j/rows;put(face(s,y),y,0)}
  put(face(s,w)+.5,w,1);put(face(s,w)+.5,w+.5,1);put(face(s,w+.5),w+.6,1);put(face(s,top),top-.5,1);put(12.35,top-.45,1);put(12.35,top+.95,1);put(11.6,top+.95,1);put(11.6,top,1);put(4,top,2);put(-24,top-.12,2)
 }
 const m=rows+11;for(let i=1;i<=n;i++)for(let j=1;j<m;j++){const a=(i-1)*m+j,b=i*m+j;index.push(a-1,b-1,b,a-1,b,a)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('made',new T.Float32BufferAttribute(stone,1));g.setIndex(index)
 const flat=g.toNonIndexed();g.computeVertexNormals();const soft=g.toNonIndexed(),made=flat.getAttribute('made');flat.computeVertexNormals()
 // Round the rock and keep the masonry crisp.
 for(let i=0;i<made.count;i++)if(made.getX(i)<.5)flat.getAttribute('normal').setXYZ(i,...([0,1,2].map(k=>.55*soft.getAttribute('normal').getComponent(i,k)+.45*flat.getAttribute('normal').getComponent(i,k)) as [number,number,number]))
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{s.uniforms.walls={value:sheet[0]};s.uniforms.wallsN={value:sheet[1]}
  s.vertexShader='attribute float made;varying float made_;varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normal;made_=made;')
  s.fragmentShader=`varying float made_;varying vec3 at3,n3;uniform highp sampler2DArray walls,wallsN;vec3 bump_;float dark_;
   float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
   vec3 three(highp sampler2DArray t,float s,float k,vec3 w){return texture(t,vec3(at3.zy/s,k)).rgb*w.x+texture(t,vec3(at3.xz/s,k)).rgb*w.y+texture(t,vec3(at3.xy/s,k)).rgb*w.z;}\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{vec3 w=pow(abs(n3),vec3(4.));w/=w.x+w.y+w.z;float run=at3.x+at3.z*.4;
     if(made_>.5){vec3 t=mix(three(walls,made_>1.5?5.:4.2,made_>1.5?9.:3.,w),three(walls,made_>1.5?17.:15.7,made_>1.5?9.:3.,w),.45),m=three(wallsN,made_>1.5?5.:4.2,made_>1.5?9.:3.,w);
      float wet=ns(vec2(run*.35,at3.y*.05)),drip=smoothstep(.42,.8,wet)*(1.-w.y),age=ns(vec2(run*.045,at3.y*.09))*.6+ns(vec2(run*.19,at3.y*.31))*.4;
      diffuseColor.rgb=mix(vec3(.50,.43,.33),vec3(.60,.55,.46),ns(vec2(run*.07,at3.y*.2)))*(.35+1.5*dot(t,vec3(.33)))*(1.-.42*drip)*(.68+.62*age);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.12,.055),smoothstep(.62,.8,age)*smoothstep(52.,44.,at3.y)*.6);bump_=vec3(m.x*2.-1.,m.y*2.-1.,0.);dark_=m.z*(.72+.28*smoothstep(40.,50.,at3.y));
     }else{vec3 t=three(walls,6.3,15.,w),t2=three(walls,27.,15.,w),m=three(wallsN,6.3,15.,w);
      float l=dot(t,vec3(.33)),l2=dot(t2,vec3(.33)),bed=ns(vec2(at3.y*.34+1.8*ns(at3.xz*.04),run*.012)),fine=ns(vec2(at3.y*1.6+.3*run,run*.2)),stain=ns(vec2(run*.16,at3.y*.035)),moss=ns(at3.xy*.09+3.)*.6+ns(vec2(run,at3.y)*.33)*.4;
      vec3 rock=mix(vec3(.27,.255,.225),vec3(.52,.485,.415),bed*.6+fine*.4);rock=mix(rock,vec3(.44,.31,.19),smoothstep(.55,.8,ns(vec2(run*.05+9.,at3.y*.07)))*.5);rock=mix(rock,vec3(.085,.085,.08),smoothstep(.58,.84,stain)*.6*(1.-w.y));
      float green=smoothstep(.44,.66,moss+.34*n3.y+.12*smoothstep(26.,6.,at3.y));
      rock*=(.36+1.3*l*l*2.)*(.68+.7*l2);diffuseColor.rgb=mix(rock,mix(vec3(.050,.078,.026),vec3(.13,.135,.055),fine)*(.5+1.2*l),green*.86);
      bump_=vec3(m.x*2.-1.,m.y*2.-1.,0.)*(1.+green);dark_=m.z*(.55+.45*smoothstep(-.35,.5,n3.y+.25))*(1.-.3*green);}}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*(vec3(-n3.z,0.,n3.x)*bump_.x+vec3(0.,1.,0.)*bump_.y)*.8);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=dark_;reflectedLight.indirectSpecular*=.2;')}
 hazed(mat,murk,1,true);mat.customProgramCacheKey=()=>'the-rock'+murk
 const o=new T.Mesh(flat,mat);o.name='The Rock';o.castShadow=o.receiveShadow=true;root.add(o)
 // Scrub and pines hold on to the ledges and stand along its foot.
 for(let i=0,q=low?170:520;i<q;i++){
  const s=8+r()*(length-16),{x,z,u,v}=along(s),y=foot+3+pow(r(),1.2)*(wallFoot(s)-foot-5),d=face(s,y),slope=face(s,y-2)-d;if(slope<-.4&&r()<.8)continue
  const pine=r()<.10,h=pine?5+4*r():1.1+2.6*r();plan.push({kind:pine?'pine':'scrub',x:x+u*(d-.5),y:y-.5,z:z+v*(d-.5),w:h*(pine?.34:.8),h,yaw:r()*6.283,tint:.55+r()*.45})
 }
 for(let i=0,q=low?50:130;i<q;i++){const s=r()*length,{x,z,u,v}=along(s),d=face(s,foot+1)+1+pow(r(),1.6)*34,X=x+u*d,Z=z+v*d,h=6+9*r();if(Z>-196)continue;plan.push({kind:r()<.45?'pine':'olive',x:X,y:ground(X,Z)-.2,z:Z,w:h*.4,h,yaw:r()*6.283,tint:.6+r()*.5})}
 for(let s=30;s<length-90;s+=6+7*r()){const {x,z,u,v}=along(s),h=7+6*r();plan.push({kind:r()<.7?'pine':'olive',x:x+u*5.5,y:top-.1,z:z+v*5.5,w:h*.38,h,yaw:r()*6.283,tint:.65+r()*.4})}
 // Watch boxes on the ramparts, and the crenellated towers of the palace.
 const b=group(root),cream=0xe9d8b8,pale=0xf3e9d2;b.name='Ramparts'
 for(const s of [66,232,372,470,548]){const {x,z,u,v}=along(s),X=x+u*12.6,Z=z+v*12.6
  rod(b,0xcdbb98,V(X,top-3.2,Z),V(X,top-1,Z),.25,1.35,10);rod(b,0xd8c7a4,V(X,top-1,Z),V(X,top+2.7,Z),1.35,1.35,10);rod(b,0xc4b08a,V(X,top+2.7,Z),V(X,top+4.5,Z),1.6,.12,10);for(let i=0;i<4;i++)box(b,0x3a342b,X+1.32*Math.cos(i*1.57+.8),top+1.5,Z+1.32*sin(i*1.57+.8),.3,1.1,.3)}
 const tower=(x:number,z:number,w:number,h:number,turn:number)=>{const g=group(b,x,top-2,z);g.rotation.y=turn;box(g,cream,0,h/2,0,w,h,w);box(g,pale,0,h-2.2,0,w+.9,.5,w+.9);box(g,pale,0,h-.6,0,w+1.1,1.5,w+1.1)
  for(let i=0;i<5;i++)for(const s of [-1,1]){const k=-w/2+(i+.5)*w/5;box(g,pale,k,h+.9,s*(w/2+.2),w/9,1.5,.6);box(g,pale,s*(w/2+.2),h+.9,k,.6,1.5,w/9)}
  for(let y=6;y<h-4;y+=5)for(const s of [-1,1])for(const k of [-w*.22,w*.22]){box(g,lit?0xffd79a:0x39444a,k,y,s*(w/2+.02),1.1,2.1,.12);box(g,lit?0xffd79a:0x39444a,s*(w/2+.02),y,k,.12,2.1,1.1);box(g,pale,k,y+1.25,s*(w/2+.1),1.5,.25,.2);box(g,pale,s*(w/2+.1),y+1.25,k,.2,.25,1.5)}}
 tower(121,-303,10,25,.66);tower(147,-283,8.5,22,.66);tower(170,-257,10,24,.8);tower(207,-268,10.5,29,.1)
 for(let i=0;i<14;i++){const t=(i+.5)/14;for(const [x0,z0,x1,z1] of [[126,-299,145,-285],[150,-280,167,-261],[174,-255,203,-266]])box(b,pale,x0+(x1-x0)*t,top+14.4,z0+(z1-z0)*t,.8,1.3,.8)}
 rod(b,0xf0efe9,V(207,top+27,-268),V(207,top+38,-268),.14,.08,6);const flag=mesh(b,new T.BoxGeometry(5,1.6,.08),0xce1126,209.6,top+36.4,-268);mesh(b,new T.BoxGeometry(5,1.6,.08),0xf4f2ec,209.6,top+34.8,-268);flag.castShadow=false
 bake(b,true,160);for(const c of b.children)if(c instanceof T.Mesh){c.castShadow=c.receiveShadow=true;if(c.material instanceof T.MeshStandardMaterial){const from=c.material,own=from.clone();own.onBeforeCompile=from.onBeforeCompile;hazed(own,murk,1);own.customProgramCacheKey=()=>from.customProgramCacheKey()+'far'+murk;c.material=own}}
}
