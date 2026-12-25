// Steam and smoke as balls of vapour that know how light falls through them from six sides
// (tools/assets/moments/plume.py). Whoever has something that steams says for each ball where it is, how large, how
// far it has come apart and how thick it is. It remembers nothing, so a ride that jumps has the same cloud.
import * as T from 'three'
import {picture} from '../../view/textures'

export type Cloud={mesh:T.Mesh,begin:()=>void,puff:(x:number,y:number,z:number,size:number,age:number,seed:number,thick:number,white:number)=>void,end:(eye:T.Vector3)=>void,count:()=>number,ready:Promise<void>}
export function cloud(most:number,sun:T.Vector3,key:T.Vector3,sky:number,name:string):Cloud{
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
 const spot=new T.InstancedBufferAttribute(new Float32Array(4*most),4),kind=new T.InstancedBufferAttribute(new Float32Array(4*most),4);spot.setUsage(T.DynamicDrawUsage);kind.setUsage(T.DynamicDrawUsage);g.setAttribute('spot',spot);g.setAttribute('kind',kind);g.instanceCount=0
 const map={value:null as T.Texture|null},m=new T.ShaderMaterial({name:'Steam',transparent:true,depthWrite:false,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),map,sun:{value:sun.clone().normalize()},key:{value:key},sky:{value:sky}},
  vertexShader:`attribute vec4 spot,kind;varying vec2 p_;varying vec4 kind_;varying vec3 sun_,up_;uniform vec3 sun;
   #include <fog_pars_vertex>
   void main(){p_=position.xy;kind_=kind;vec4 mvPosition=viewMatrix*vec4(spot.xyz,1.);float a=kind.y*6.2832,c=cos(a),s=sin(a);
    // Every ball lies turned another way. Its light is turned back by as much.
    mvPosition.xy+=spot.w*mat2(c,s,-s,c)*position.xy;vec3 l=mat3(viewMatrix)*sun,u=mat3(viewMatrix)*vec3(0.,1.,0.);mat2 back=mat2(c,-s,s,c);sun_=vec3(back*l.xy,l.z);up_=vec3(back*u.xy,u.z);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`varying vec2 p_;varying vec4 kind_;varying vec3 sun_,up_;uniform sampler2D map;uniform vec3 key;uniform float sky;
   #include <fog_pars_fragment>
   float six(vec3 d,vec4 a,vec4 b){vec3 w=d*d;return dot(w,vec3(d.x>0.?a.r:b.r,d.y>0.?a.g:b.g,d.z>0.?b.b:a.b));}
   void main(){
    float row=clamp(kind_.x,0.,3.),k=min(floor(row),2.),part=smoothstep(.15,.85,row-k),col=floor(fract(kind_.y*7.31)*3.999);vec2 u=clamp(vec2(p_.x,-p_.y)*.5+.5,.01,.99),u0=(vec2(col,k)+u)*vec2(.125,.25),u1=u0+vec2(0.,.25);
    vec4 a=mix(texture2D(map,u0),texture2D(map,u1),part),b=mix(texture2D(map,u0+vec2(.5,0.)),texture2D(map,u1+vec2(.5,0.)),part);
    float cover=a.a*kind_.z;if(cover<.004)discard;
    // The sun on its side, the sky on its back, the green of the glen from below.
    vec3 lit=key*pow(six(sun_,a,b),.8)*1.15+sky*vec3(.93,1.,1.12)*(.30+1.05*six(up_,a,b))+sky*vec3(.16,.17,.10)*six(-up_,a,b);
    vec3 body=mix(vec3(.17,.155,.145),vec3(.86,.87,.88),kind_.w);gl_FragColor=vec4(body*lit*.3183,cover);
    #include <fog_fragment>
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=7;mesh.visible=false
 const at=new Float32Array(8*most),far=new Float32Array(most),order:number[]=[];let n=0,warm=3
 const ready=typeof document==='undefined'?Promise.resolve():picture('moments/plume',{up:false}).then(t=>{map.value=t})
 return {mesh,ready,count:()=>n,begin(){n=0},puff(x,y,z,size,age,seed,thick,white){if(n<most&&thick>.004)at.set([x,y,z,size,age,seed,thick,white],8*n++)},
  end(eye){
   order.length=n;for(let i=0;i<n;i++){order[i]=i;far[i]=(at[8*i]-eye.x)**2+(at[8*i+1]-eye.y)**2+(at[8*i+2]-eye.z)**2}
   order.sort((a,b)=>far[b]-far[a]);for(let j=0;j<n;j++){const i=8*order[j];for(let k=0;k<4;k++){spot.array[4*j+k]=at[i+k];kind.array[4*j+k]=at[i+4+k]}}
   // Its picture and its program go to the graphics card in the first frames, long before there is anything to see.
   const first=!!map.value&&warm>0&&!n;if(first){warm--;spot.array.set([eye.x,eye.y-900,eye.z,.01]);kind.array.set([0,0,0,1])}
   g.instanceCount=first?1:n;mesh.visible=!!map.value&&g.instanceCount>0;spot.needsUpdate=kind.needsUpdate=mesh.visible
  }}
}
