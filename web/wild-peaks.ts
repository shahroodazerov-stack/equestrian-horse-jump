// Mountains beyond the course as they were surveyed, a third of their size. Montana has the head of Lake McDonald
// above its falls (tools/assets/terrain/glacier.py), Karuizawa Mount Asama with its plume of steam, the Highlands
// Beinn a' Ghlo with its head in a cloud (both tools/assets/terrain/cones.py). The tools lay them out in rings and
// dress them for the season. Here they get their light, the shadows of the clouds and the air in between.
import * as T from 'three'
import type {Plate,Rig} from './photo-sky'
import {picture} from './view/textures'
import {airShader} from './land'
import type {Relief} from './wild-relief'
import {noiseShader,wildSheets} from './wild-ground'
import {riverOf} from '../content/country'
import {rainCurtain,type Shower} from './nature/rain-curtain'

// span: half the view in radians, near and far: the first ring and the last in metres, all three as in the tools.
// from: the middle of the rings and a point in the direction of the mountain. haze: how thick the air is there.
// stone: how rough bare ground looks. ends: where the survey, cut off at both sides, begins to sink into the plain (tools/assets/terrain/around.ts). breath: steam that leaves the summit, in metres. rain: a shower over one glen. snow: metres where the last snow of the winter begins and where it is whole.
export type Range={file:string,span:number,near:number,far:number,haze:number,stone:number,ends?:number,breath?:{wide:number,high:number},rain?:Shower,snow?:readonly [number,number],from:(r:Relief)=>[[number,number],[number,number]]|undefined}
const middle=(r:Relief):[number,number]=>[r.box.x+r.box.z/2,-(r.box.y+r.box.w/2)],towards=(p:readonly number[],deg:number,far:number):[number,number]=>[p[0]+far*Math.sin(deg*Math.PI/180),p[1]+far*Math.cos(deg*Math.PI/180)]
export const lands:Record<string,Range>={
 alps:{file:'glacier',span:1.42,near:560,far:3500,haze:6.2,stone:.8,ends:.72,from:r=>{const {f,r:river}=riverOf(r.c)!,s=-f.half-120;return [f.at(s,river.centre(s)) as [number,number],f.at(s-10,river.centre(s)) as [number,number]]}},
 // Asama stands at the end of the first avenue, a hand's breadth to the right of the rider.
 blossom:{file:'asama-near',span:1.05,near:940,far:4300,haze:3.1,stone:.34,snow:[330,500],breath:{wide:760,high:430},from:r=>[middle(r),towards(r.c.spawn,328,3000)]},
 heather:{file:'atholl-near',span:1.15,near:940,far:4200,haze:3.0,stone:.30,rain:{at:324,half:27,far:1900,high:900},from:r=>[middle(r),towards(middle(r),226,2700)]}
}
export const ranged=(id?:string)=>!!id&&id in lands
type Survey={cols:number,rows:number,h:Float32Array,seen:Uint8Array,look:T.Texture,form:T.Texture}
const surveys=new Map<string,Survey>(),going=new Map<string,Promise<void>>()
export function surveyed(raw:Uint16Array){
 const [cols,rows]=raw,h=new Float32Array(cols*rows),seen=new Uint8Array(cols*rows)
 for(let k=0;k<h.length;k++){h[k]=(raw[k+2]&0xfffe)/64-40;seen[k]=raw[k+2]&1}
 return {cols,rows,h,seen}
}
export function loadPeaks(id:string):Promise<void>{
 const f=lands[id].file;let p=going.get(id)
 if(!p)going.set(id,p=Promise.all([fetch(`./land/${f}.bin`).then(r=>r.arrayBuffer()),picture('land/'+f,{srgb:true,up:false}),picture(`land/${f}-form`,{up:false})])
  .then(([b,look,form])=>{surveys.set(id,{...surveyed(new Uint16Array(b)),look,form})}).catch(e=>{going.delete(id);throw e}))
 return p
}
// What a lake needs to know of them: how high they stand in each direction.
export type Skyline={map:T.DataTexture}
export function peaks(root:T.Object3D,r:Relief,p:Plate,rig:Rig,sun:T.Vector3,clock:T.IUniform,low:boolean):Skyline|undefined{
 const own=lands[r.c.land!],survey=surveys.get(r.c.land!),place_=own?.from(r),sheets=wildSheets();if(!place_||!sheets||!survey||typeof document==='undefined')return
 const {cols,rows,h,seen,look,form}=survey,{span,near,far}=own,[[cx,cv],[ax,av]]=place_,n=Math.hypot(ax-cx,av-cv),ux=(ax-cx)/n,uv=(av-cv)/n,deep=Math.log(far/near)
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
   sun:{value:sun.clone().normalize()},key:{value:new T.Vector3(...rig.tint).multiplyScalar(rig.sun)},fill:{value:rig.sky},murk:{value:(r.b.murk??1)*own.haze}},
  // It stands beyond the far plane: keep its order in depth and squeeze it in.
  vertexShader:'varying vec3 spot;varying vec2 at_;void main(){spot=(modelMatrix*vec4(position,1.)).xyz;at_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.034/gl_Position.w);}',
  fragmentShader:`precision highp sampler2DArray;varying vec3 spot;varying vec2 at_;uniform sampler2DArray sheet;uniform sampler2D look,form,shade,plate;uniform float azimuth,bias,gain,fill,murk,clock;uniform vec2 valley;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   vec3 side(vec3 w,float k){return texture(sheet,vec3(spot.zy*k,10.)).rgb*w.x+texture(sheet,vec3(spot.xz*k,10.)).rgb*w.y+texture(sheet,vec3(spot.xy*k,10.)).rgb*w.z;}
   void main(){
    vec3 col=texture2D(look,at_).rgb,f=texture2D(form,at_).rgb;vec2 q=f.rg*2.-1.;float up=sqrt(max(.02,1.-dot(q,q))),d=length(spot-cameraPosition);
    vec3 N=vec3(valley.x*q.x-valley.y*q.y,up,-(valley.y*q.x+valley.x*q.y)),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;
    ${own.snow?`{float lie=spot.y+130.*(noise(spot.xz*.012)-.5)+90.*(noise(spot.xz*.047+9.)-.5);col=mix(col,vec3(.76,.79,.84),.94*smoothstep(${own.snow[0].toFixed(1)},${own.snow[1].toFixed(1)},lie)*smoothstep(.40,.68,up));}
    `:''}// Leaves have more green than red, snow is as blue as it is red.
    float leaf=smoothstep(1.04,1.28,col.g/max(col.r,.002)),snow=smoothstep(.34,.46,col.b),stone=(1.-leaf)*(1.-snow);
    float grain=dot(side(w,.021),vec3(.33))*dot(side(w,.074),vec3(.33))/.17,crowns=noise(spot.xz*.41)*.55+noise(spot.zx*.93+7.)*.45;
    col*=mix(1.,clamp(.45+.62*grain,.5,1.5),stone*${own.stone.toFixed(2)})*mix(1.,.62+.76*crowns,leaf*smoothstep(3200.,900.,d));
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
 const mesh=new T.Mesh(g,m);mesh.name='Far mountains';mesh.frustumCulled=false;mesh.renderOrder=-19;mesh.castShadow=mesh.receiveShadow=false;mesh.userData.noShadow=true;root.add(mesh)
 if(own.breath)root.add(breath(own.breath,summit(at,seen,cols,leap,nx,ny,cx,cv),m,ux,uv,sun,clock,low))
 // When it rains here as well, nobody sees a single shower.
 if(own.rain&&rig.sun>2)root.add(rainCurtain(own.rain,r.box.x+r.box.z/2,r.box.y+r.box.w/2,m,rig.filter??1,low))
 // Seen from the middle of the course, one value to each part of the circle.
 const n1=512,sky=new Uint8Array(n1),[ox,oz]=[r.box.x+r.box.z/2,r.box.y+r.box.w/2],wide=low?4:2
 for(let k=0;k<nx*ny;k++){const x=at[3*k]-ox,z=at[3*k+2]-oz,i=Math.floor((Math.atan2(z,x)/6.2831853+1)%1*n1),e=Math.round(Math.max(0,at[3*k+1])/Math.hypot(x,z)*510);for(let o=-wide;o<=wide;o++){const m=(i+o+n1)%n1;if(e>sky[m])sky[m]=Math.min(255,e)}}
 const line=new T.DataTexture(sky,n1,1,T.RedFormat);line.unpackAlignment=1;line.wrapS=T.RepeatWrapping;line.minFilter=line.magFilter=T.LinearFilter;line.needsUpdate=true;m.addEventListener('dispose',()=>line.dispose())
 return {map:line}
}
// The top that stands highest in the eye, seen from the middle of the course.
function summit(at:Float32Array,seen:Uint8Array,cols:number,leap:number,nx:number,ny:number,cx:number,cv:number){
 let k=0,most=-1e9;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const n=j*nx+i,e=at[3*n+1]/Math.hypot(at[3*n]-cx,at[3*n+2]+cv);if(seen[j*leap*cols+i*leap]&&e>most){most=e;k=n}}
 return new T.Vector3(at[3*k],at[3*k+1],at[3*k+2])
}
// One sheet that faces the course. Steam leaves the crater, leans with the wind and thins out.
function breath(b:NonNullable<Range['breath']>,top:T.Vector3,land:T.ShaderMaterial,ux:number,uv:number,sun:T.Vector3,clock:T.IUniform,low:boolean){
 const g=new T.PlaneGeometry(b.wide,b.high);g.translate(b.wide*.42,b.high*.41,0)
 const u=land.uniforms,m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,uniforms:{clock,plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain,key:u.key,fill:u.fill,murk:u.murk,sun:u.sun},
  vertexShader:'varying vec3 spot;varying vec2 at_;void main(){spot=(modelMatrix*vec4(position,1.)).xyz;at_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);if(gl_Position.w>1.)gl_Position.z=gl_Position.w*(1.-.036/gl_Position.w);}',
  fragmentShader:`varying vec3 spot;varying vec2 at_;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,murk,clock;uniform vec3 sun,key;
   ${airShader}
   ${noiseShader}
   float puff(vec2 q){return noise(q)*.50+noise(q*2.1+vec2(3.,clock*.05))*.27+noise(q*4.3+7.)*.15${low?'+.04':'+noise(q*8.7+2.)*.08'};}
   void main(){
    vec2 p=at_;float d=length(spot-cameraPosition),a,shade;
    float x=max(0.,p.x-.09),large=noise(vec2(p.x*3.1-clock*.045+5.,p.y*2.+3.)),line=.09+.36*(1.-exp(-x*3.4))+.05*sin(x*7.-clock*.21)*smoothstep(.1,.6,x),w=.055+.24*pow(x,.8);float n=puff(vec2(p.x*7.5-clock*.10,p.y*6.5-clock*.045+.8*x)),e=(p.y-line+(n-.5)*(.10+.30*x)+(large-.5)*.22*x)/w;
    a=exp(-pow(abs(e),2.4)*1.1)*smoothstep(.03,.075,p.x)*smoothstep(1.,.30,p.x+.25*(large-.5))*smoothstep(.18,.60,n*1.05+.42*(1.-x*1.5)-.10*abs(e));a=min(.93,a*1.05);shade=.60+.40*clamp(.5+e*.42+(n-.5)*1.9,0.,1.);
    if(a<.004)discard;
    vec3 body=.3183*.86*(key*shade*(.42+.58*max(0.,sun.y))+fill*vec3(.90,1.,1.14)*(.62+.38*shade)*2.1);
    vec3 through=exp(-d*vec3(1.55,2.15,3.6)*1e-5*murk*.8);vec2 h=normalize(spot.xz-cameraPosition.xz),s_=vec2(-h.y,h.x);vec3 veil=(air(normalize(h+.2*s_),.10)+air(normalize(h-.2*s_),.10))*.45;
    gl_FragColor=vec4(body*through+veil*(1.-through),a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Steam of the crater';o.position.copy(top);o.position.y-=6;o.rotation.y=Math.atan2(-ux,uv);o.frustumCulled=false;o.renderOrder=-18;o.castShadow=o.receiveShadow=false;o.userData.noShadow=true
 // A little before the top, so that the crater does not cut it.
 o.position.x-=ux*10;o.position.z+=uv*10;return o
}
