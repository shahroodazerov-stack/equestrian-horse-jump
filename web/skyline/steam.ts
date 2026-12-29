// Steam from a few roofs. Each plume is a row of soft balls that rise, spread and drift away
// with the wind from the sea, and all of them are one draw.
import * as T from 'three'
import type {Kit} from './kit'
import {borrowed,dice,halo,heavens,veil,type Light} from './facade'

export function steam(k:Kit,l:Light){
 const n=l.low?7:16,p:number[]=[],c:number[]=[],own:number[]=[],i:number[]=[]
 for(const [x,y,z,size,seed,dark] of k.steam)for(let j=0;j<n;j++){const o=p.length/3;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);c.push(a,b);own.push(size,(j+.6*Math.abs(Math.sin(j*7.3+seed)))/n,seed,dark)}i.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('corner',new T.Float32BufferAttribute(c,2));g.setAttribute('own',new T.Float32BufferAttribute(own,4));g.setIndex(i)
 const b=borrowed(l),m=new T.ShaderMaterial({name:'City steam',transparent:true,depthWrite:false,defines:b.defines,uniforms:b.uniforms,
  vertexShader:`attribute vec2 corner;attribute vec4 own;uniform float time;varying vec2 q;varying vec3 vP;varying vec4 of;
   void main(){
    float age=fract(own.y+time*.021*(.8+.4*fract(own.z*3.7))),r=own.x*(.35+1.9*pow(age,.8)),turn=own.y*40.+age*1.3;
    vec3 p=position+vec3(own.x*(1.1*age+4.6*age*age)+own.x*.35*sin(own.y*50.+age*5.),own.x*(5.2*age-1.5*age*age),own.x*1.6*age);
    vec3 a=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));float s=sin(turn),e=cos(turn);vec2 k=mat2(e,s,-s,e)*corner;
    vP=p;q=corner;of=vec4(age,own.y*17.+own.z,own.w,corner.y*.5+.5);gl_Position=projectionMatrix*viewMatrix*vec4(p+(a*k.x+vec3(0.,1.,0.)*k.y)*r,1.);
   }`,
  fragmentShader:`varying vec2 q;varying vec3 vP;varying vec4 of;uniform sampler2D plate;uniform float azimuth,bias,gain,fill,night,damp,lamps,dusk,smog;uniform vec3 sun,key,air;
   ${dice}${heavens}${halo}${veil}
   void main(){
    float r=dot(q,q),n=ns(q*1.7+of.y)*.65+ns(q*4.1+of.y*2.)*.35,a=smoothstep(1.,.1,r+.75*(n-.45))*smoothstep(0.,.06,of.x)*pow(1.-of.x,1.6)*.46;if(a<.004)discard;
    // The sun shines through it, so the side towards him is bright and the other only a little less so.
    vec3 eye=normalize(vP-cameraPosition),white=mix(vec3(.86),vec3(.20,.18,.17),of.z);float through=.5+.5*dot(eye,sun);
    vec3 c=white*(.3183*key*(.42+.5*through)+fill*vec3(.86,.96,1.12)*.34)*(.82+.3*n);
    c+=white*night*(vec3(1.,.62,.32)*.16*exp(-of.x*2.2)+halo(.1)*.6)+white*lamps*(1.-night)*vec3(1.,.7,.4)*.03;
    gl_FragColor=vec4(veiled(c,vP,length(vP-cameraPosition),eye),a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='City steam';o.frustumCulled=false;o.renderOrder=3;o.userData.noShadow=true;return o
}
