// The mountains of Montana, beyond the falls: the head of Lake McDonald as it was surveyed, a third of its
// size. tools/assets/terrain/glacier.py lays them out in rings around the lip of the falls and dresses them
// for June. Here they get their light, the shadows of the clouds and the air in between.
import * as T from 'three'
import type {Plate,Rig} from './photo-sky'
import {picture} from './view/textures'
import {airShader} from './land'
import {wallOf} from './wild-falls'
import type {Relief} from './wild-relief'
import {noiseShader,wildSheets} from './wild-ground'

// The same three numbers as in glacier.py: half the view in radians, the first ring and the last, in metres.
const span=1.42,near=560,far=3500
type Survey={cols:number,rows:number,h:Float32Array,seen:Uint8Array,look:T.Texture,form:T.Texture}
let survey:Survey|undefined,going:Promise<void>|undefined
export function surveyed(raw:Uint16Array){
 const [cols,rows]=raw,h=new Float32Array(cols*rows),seen=new Uint8Array(cols*rows)
 for(let k=0;k<h.length;k++){h[k]=(raw[k+2]&0xfffe)/64-40;seen[k]=raw[k+2]&1}
 return {cols,rows,h,seen}
}
export const loadPeaks=()=>going??=Promise.all([fetch('./land/glacier.bin').then(r=>r.arrayBuffer()),picture('land/glacier',{srgb:true,up:false}),picture('land/glacier-form',{up:false})])
 .then(([b,look,form])=>{survey={...surveyed(new Uint16Array(b)),look,form}}).catch(e=>{going=undefined;throw e})
// What a lake needs to know of them: how high they stand in each direction.
export type Skyline={map:T.DataTexture}
export function peaks(root:T.Object3D,r:Relief,p:Plate,rig:Rig,sun:T.Vector3,clock:T.IUniform,low:boolean):Skyline|undefined{
 const w=wallOf(r),sheets=wildSheets();if(!w||!sheets||!survey||typeof document==='undefined')return
 const {cols,rows,h,seen,look,form}=survey,[cx,cv]=w.at(0,0),[ax,av]=w.at(0,-10),n=Math.hypot(ax-cx,av-cv),ux=(ax-cx)/n,uv=(av-cv)/n,deep=Math.log(far/near)
 const height=(s:number,t:number)=>{
  const x=(Math.atan2(t,s)/span+1)*.5*(cols-1),y=Math.log(Math.hypot(s,t)/near)/deep*(rows-1);if(x<0||y<0||x>=cols-1||y>=rows-1)return -100
  const i=x|0,j=y|0,f=x-i,g=y-j,k=j*cols+i;return (h[k]*(1-f)+h[k+1]*f)*(1-g)+(h[k+cols]*(1-f)+h[k+cols+1]*f)*g
 }
 const place=(u:number,v:number):[number,number]=>{const a=(u*2-1)*span,d=near*Math.exp(v*deep);return [d*Math.cos(a),d*Math.sin(a)]}
 // Along the valley (s) and across it (t), from the lip of the falls. What no rider can see is not built.
 const leap=low?2:1,nx=Math.floor((cols-1)/leap)+1,ny=Math.floor((rows-1)/leap)+1,at=new Float32Array(3*nx*ny),flat_=new Float32Array(2*nx*ny),index:number[]=[],open=(i:number,j:number)=>seen[j*leap*cols+i*leap]
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const k=j*nx+i,u=i*leap/(cols-1),v=j*leap/(rows-1),[s,t]=place(u,v);at.set([cx+ux*s-uv*t,h[j*leap*cols+i*leap],-(cv+uv*s+ux*t)],3*k);flat_.set([u,v],2*k)
  if(i&&j&&(open(i,j)||open(i-1,j)||open(i,j-1)||open(i-1,j-1)))index.push(k-nx-1,k-nx,k-1,k-1,k-nx,k)
 }
 // Which slopes lie in the shade of a ridge.
 const ls=sun.x*ux-sun.z*uv,lt=-sun.x*uv-sun.z*ux,level=Math.hypot(sun.x,sun.z),fine=low?1:2,mx=(cols-1)*fine,my=(rows-1)*fine,lit=new Uint8Array(mx*my)
 for(let j=0;j<my;j++)for(let i=0;i<mx;i++){
  const [s,t]=place((i+.5)/mx,(j+.5)/my),y=height(s,t);let free=1
  for(let d=22;d<1500;d*=1.16){const over=y+3+sun.y/level*d-height(s+ls/level*d,t+lt/level*d);free=Math.min(free,.5+over/(d*.05+3));if(free<=0)break}
  lit[j*mx+i]=255*Math.max(0,free)
 }
 const shade=new T.DataTexture(lit,mx,my,T.RedFormat);shade.unpackAlignment=1;shade.minFilter=shade.magFilter=T.LinearFilter;shade.needsUpdate=true
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('uv',new T.BufferAttribute(flat_,2));g.setIndex(index)
 const plate=new T.Texture(p.image);plate.colorSpace=T.NoColorSpace;plate.wrapS=T.RepeatWrapping;plate.minFilter=plate.magFilter=T.LinearFilter;plate.generateMipmaps=false;plate.needsUpdate=true
 const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{look:{value:look},form:{value:form},shade:{value:shade},sheet:{value:sheets[0]},valley:{value:new T.Vector2(ux,uv)},clock,plate:{value:plate},azimuth:{value:p.azimuth},bias:{value:p.bias},gain:{value:rig.sky*1.25},
   sun:{value:sun.clone().normalize()},key:{value:new T.Vector3(...rig.tint).multiplyScalar(rig.sun)},fill:{value:rig.sky},murk:{value:(r.b.murk??1)*6.2}},
  // It stands beyond the far plane: keep its order in depth and squeeze it in.
  vertexShader:'varying vec3 spot;varying vec2 at_;void main(){spot=(modelMatrix*vec4(position,1.)).xyz;at_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.034/gl_Position.w);}',
  fragmentShader:`precision highp sampler2DArray;varying vec3 spot;varying vec2 at_;uniform sampler2DArray sheet;uniform sampler2D look,form,shade,plate;uniform float azimuth,bias,gain,fill,murk,clock;uniform vec2 valley;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   vec3 side(vec3 w,float k){return texture(sheet,vec3(spot.zy*k,10.)).rgb*w.x+texture(sheet,vec3(spot.xz*k,10.)).rgb*w.y+texture(sheet,vec3(spot.xy*k,10.)).rgb*w.z;}
   void main(){
    vec3 col=texture2D(look,at_).rgb,f=texture2D(form,at_).rgb;vec2 q=f.rg*2.-1.;float up=sqrt(max(.02,1.-dot(q,q))),d=length(spot-cameraPosition);
    vec3 N=vec3(valley.x*q.x-valley.y*q.y,up,-(valley.y*q.x+valley.x*q.y)),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;
    // Leaves have more green than red, snow is as blue as it is red.
    float leaf=smoothstep(1.04,1.28,col.g/max(col.r,.002)),snow=smoothstep(.34,.46,col.b),stone=(1.-leaf)*(1.-snow);
    float grain=dot(side(w,.021),vec3(.33))*dot(side(w,.074),vec3(.33))/.17,crowns=noise(spot.xz*.41)*.55+noise(spot.zx*.93+7.)*.45;
    col*=mix(1.,clamp(.45+.62*grain,.5,1.5),stone*.8)*mix(1.,.62+.76*crowns,leaf*smoothstep(3200.,900.,d));
    N=normalize(N+leaf*.55*vec3(noise(spot.xz*.31)-.5,0.,noise(spot.zx*.31+5.)-.5)+stone*.35*(vec3(grain)-.8)*vec3(1.,0.,-1.));
    // Clouds cross the slopes and take the sun from one face while the next one shines.
    vec2 c=(spot.xz-clock*vec2(9.,5.))*.00135;c+=.35*vec2(noise(c*2.3+3.),noise(c*2.3+8.));float cloud=1.-.74*smoothstep(.50,.66,noise(c)*.68+noise(c*2.7+5.)*.32);
    float face=max(0.,dot(N,sun))*smoothstep(.12,.88,texture2D(shade,at_).r)*cloud,sky_=(.55+.45*N.y)*f.b;
    vec3 light=key*face+fill*vec3(.86,1.,1.22)*sky_+(key*sun.y*cloud+fill)*vec3(.050,.048,.036)*(1.-N.y);
    // Snow holds its form: it takes the light of the sky blue, and full sun stays below white.
    vec3 lit=col*.3183*light;lit=mix(lit,lit/(1.+.55*dot(lit,vec3(.3,.6,.1))),snow);
    vec3 through=exp(-d*vec3(1.55,2.15,3.6)*1e-5*murk);through*=mix(.70,1.,smoothstep(0.,150.,spot.y+50.*noise(spot.xz*.004+vec2(2.,clock*.01))));
    vec2 h=normalize(spot.xz-cameraPosition.xz),s_=vec2(-h.y,h.x);vec3 veil=(air(normalize(h+.16*s_),.07)+air(normalize(h-.16*s_),.07)+air(normalize(h+.30*s_),.10)+air(normalize(h-.30*s_),.10))*.225;
    veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,.8)*mix(.82,1.,cloud);
    gl_FragColor=vec4(lit*through+veil*(1.-through),1.);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;m.addEventListener('dispose',()=>{plate.dispose();shade.dispose()})
 const mesh=new T.Mesh(g,m);mesh.name='Snow mountains';mesh.frustumCulled=false;mesh.renderOrder=-19;mesh.castShadow=mesh.receiveShadow=false;mesh.userData.noShadow=true;root.add(mesh)
 // Seen from the middle of the course, one value to each part of the circle.
 const n1=512,sky=new Uint8Array(n1),[ox,oz]=[r.box.x+r.box.z/2,r.box.y+r.box.w/2],wide=low?4:2
 for(let k=0;k<nx*ny;k++){const x=at[3*k]-ox,z=at[3*k+2]-oz,i=Math.floor((Math.atan2(z,x)/6.2831853+1)%1*n1),e=Math.round(Math.max(0,at[3*k+1])/Math.hypot(x,z)*510);for(let o=-wide;o<=wide;o++){const m=(i+o+n1)%n1;if(e>sky[m])sky[m]=Math.min(255,e)}}
 const line=new T.DataTexture(sky,n1,1,T.RedFormat);line.unpackAlignment=1;line.wrapS=T.RepeatWrapping;line.minFilter=line.magFilter=T.LinearFilter;line.needsUpdate=true;m.addEventListener('dispose',()=>line.dispose())
 return {map:line}
}
