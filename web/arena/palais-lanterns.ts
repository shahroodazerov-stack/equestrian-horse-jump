// Paper lanterns under the glass, as somebody hangs them who has a boom lift for one night:
// a cloud that is dense on the right of the crossing and frays towards both ends, three sizes,
// no two at one height. Each is a balloon of white paper over hoops of cane with one lamp in it.
import * as T from 'three'
import {blueFrom} from '../light/places'
import type {Body} from './body'
import {height} from './palais-form'
import {paint} from './surfaces'
const {sin,cos,PI}=Math
// x, height of the middle, z, breadth. The cable camera has the air up to ten metres and the
// trusses of the lamps begin at 27; the clock and the screen at the far end stay free.
const hung:readonly [number,number,number,number][]=[
 [11.6,18.9,-12.4,3.2],[15.3,16.4,-7.9,2.4],[8.9,15.6,-17.2,1.6],[14.2,21.6,-17.8,2.4],[18.7,19.7,-13.1,1.6],
 [-9.3,20.6,3.4,3.2],[-13.8,17.7,-1.2,2.4],[-7.1,17.1,8.3,1.6],
 [6.2,23.3,8.8,3.2],[10.4,19.2,14.7,2.4],[2.8,18.3,19.6,1.6],
 [-16.9,22.4,-21.7,2.4],[-19.6,18.4,-26.3,1.6],[-11.7,16.9,-32.8,2.4],
 [7.4,14.6,-30.2,2.4],[-22.6,20.9,-30.8,1.6],[17.4,17.6,31.2,2.4],[-14.6,20.1,35.7,3.2],[-10.2,16.7,30.4,1.6]
]
export function lanterns(b:Body,low:boolean){
 const g=new T.SphereGeometry(.5,low?14:32,low?8:20),lit={value:0},m=new T.MeshBasicMaterial({color:0xffffff})
 // By day the paper is lit from above and lets a little of its lamp through. After dark it is
 // the lamp: warm in the middle, where one looks through the least paper, dimmer to the rim.
 m.onBeforeCompile=s=>{s.uniforms.lit=lit
  s.vertexShader='varying vec3 own_,out_,eye_;varying float lot_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   own_=position*2.;vec4 at_=vec4(position,1.);
   #ifdef USE_INSTANCING
    out_=normalize(mat3(instanceMatrix)*normal);at_=instanceMatrix*at_;lot_=fract(instanceMatrix[3].x*3.71+instanceMatrix[3].z*1.37);
   #endif
   eye_=cameraPosition-(modelMatrix*at_).xyz;`)
  s.fragmentShader='uniform float lit;varying vec3 own_,out_,eye_;varying float lot_;\n'+s.fragmentShader.replace('#include <color_fragment>',`{
   vec3 n=normalize(own_),o=normalize(out_),e=normalize(eye_);float face=max(0.,dot(o,e)),up=.5+.5*o.y;
   float turn=atan(n.z,n.x)/6.28318*18.+lot_*3.,seam=abs(fract(turn)-.5),fw=fwidth(turn);if(fw>.5)fw=.02;
   float rib=1.-smoothstep(.0,.035+fw,seam),hoop=abs(fract(asin(clamp(n.y,-1.,1.))*5.1)-.5),hw=fwidth(asin(clamp(n.y,-1.,1.))*5.1);hoop=1.-smoothstep(0.,.05+hw,hoop);
   // Between two seams the paper is pulled a little flat, and no gore was cut from the same sheet.
   float gore=.97+.05*fract(sin(floor(turn-.5)*12.98+lot_*70.)*437.5),core=pow(face,2.4),spot=pow(face,14.);
   vec3 day=mix(vec3(.50,.53,.58),vec3(.90,.92,.94),smoothstep(.05,.95,up))*(.80+.20*face)+vec3(.40,.385,.35)*core*.55+vec3(.35,.33,.28)*spot;
   vec3 dark=vec3(1.,.80,.54)*(.62+1.55*core)+vec3(1.1,.95,.70)*spot;dark*=.90+.20*lot_-.14*o.y;
   vec3 paper=mix(day,dark,lit)*gore*(1.-.13*rib-.055*hoop);
   // The ring at the foot, and the bulb one sees through it from below.
   float hole=smoothstep(-.965,-.985,n.y),edge=smoothstep(-.945,-.955,n.y)*(1.-hole);paper=mix(paper,vec3(.16,.13,.10),edge);paper=mix(paper,vec3(2.2,1.9,1.4),hole*(.35+.65*lit));
   diffuseColor.rgb*=paper;}
  #include <color_fragment>`)}
 m.customProgramCacheKey=()=>'palais-paper'
 const o=new T.InstancedMesh(g,m,hung.length),q=new T.Object3D(),wire=paint('fibre',0x3a3e40)
 for(const [i,[x,y,z,d]] of hung.entries()){
  q.position.set(x,y,z);q.rotation.set(.05*sin(i*2.3),i*1.9,.045*cos(i*3.1));q.scale.set(d,d*(.93+.03*sin(i*5)),d);q.updateMatrix();o.setMatrixAt(i,q.matrix)
  // One wire up to the iron, and on the big ones a second that keeps them from turning.
  const top=height(x)-1.4,t=y+d*.46;b.pipe(wire,[[x,t,z],[x+.06,top,z]],.014,3);if(!low)b.slab(wire,x,t+.02,z,.20,.05,.20);if(d>3)b.pipe(wire,[[x,t+.4,z],[x+(x<0?2.3:-2.3),height(x+(x<0?2.3:-2.3))-1.4,z+1.1]],.010,3)
 }
 o.name='Paper lanterns';o.userData.noShadow=true;o.castShadow=o.receiveShadow=false;o.frustumCulled=false
 // The clock of the hall says whether they burn (web/light/palace.ts).
 o.onBeforeRender=()=>{let r:T.Object3D=o;while(r.parent)r=r.parent;lit.value=(r.userData.hour as number|undefined??15)>=blueFrom?1:0}
 return o
}
