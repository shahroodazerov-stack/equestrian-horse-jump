// Froth that the wind has torn off the edge of the sea. It rolls over the wet sand before the gusts, shivers where it lies,
// and goes on. Everything is worked out from the clock of the ride, so a replay shows the same flakes.
import * as T from 'three'
import {rand} from '../mesh'
import {riverOf,tide} from '../../content/country'
import type {Relief} from '../wild-relief'
import {breath,windShader} from './wind'

export function flakes(root:T.Object3D,r:Relief,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform<number>,low:boolean){
 const strand=riverOf(r.c)?.l.strand;if(strand===undefined)return
 const n=low?90:420,q=rand(1907),g=new T.InstancedBufferGeometry(),ball=new T.IcosahedronGeometry(1,low?0:1),own=new Float32Array(4*n);for(let i=0;i<4*n;i++)own[i]=q()
 g.setAttribute('position',ball.getAttribute('position'));g.setAttribute('own',new T.InstancedBufferAttribute(own,4));g.instanceCount=n
 const m=new T.ShaderMaterial({name:'Flakes of froth',uniforms:{clock,breath,relief_:{value:r.ground},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)},sun:{value:sun},key:{value:key},fill:{value:fill}},
  vertexShader:`attribute vec4 own;uniform float clock;uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;varying vec3 out_;varying float tone_,deep_;${windShader}
   void main(){vec2 room=vec2(46.,38.),c=vec2(cameraPosition.x,cameraPosition.z);float go=clock*(1.1+2.6*own.z)+1.7*sin(clock*(.5+.4*own.w)+own.x*40.);
    vec2 at=own.xy*room*vec2(1.,1.)+breath.xy*go;at=mod(at-c+room*.5,room)-room*.5+c;at.x+=.25*sin(clock*1.3+own.w*50.);
    float g_=gustAt(at,clock),y=texture2D(relief_,(clamp((at-box.xy)/box.zw,.001,.999)*(cells-1.)+.5)/cells).r,up=y-(${tide.toFixed(3)}),size=(.008+.017*own.w*own.w*own.w)*smoothstep(-.03,.03,up)*smoothstep(.24,.09,up)*smoothstep(23.,17.,length(at-c));
    // A blob of bubbles: lumps on it, flat where it sits, and it rolls the way the wind goes. It dries up where the sand is dry: round white
    // balls up there looked like spray that had flown ten metres from the hoof.
    vec3 p=position;p*=1.+.42*sin(p.x*4.+own.x*30.)*sin(p.y*5.+own.y*30.)*sin(p.z*4.+own.w*20.);vec3 n=normalize(position);float a=go*7.;vec3 d=vec3(breath.x,0.,breath.y),s=vec3(-d.z,0.,d.x);
    float f=dot(p,d),h=p.y,ca=cos(a),sa=sin(a);p+=d*(f*ca+h*sa-f);p.y=h*ca-f*sa;f=dot(n,d);h=n.y;n+=d*(f*ca+h*sa-f);n.y=h*ca-f*sa;p.y*=.46;
    p*=size;p.x+=size*.12*sin(clock*23.+own.w*60.)*step(0.,position.y);out_=n;tone_=own.x;deep_=.5+.5*n.y;
    vec3 w=vec3(at.x,max(y,${(tide+.004).toFixed(3)})+size*.62+.05*abs(sin(go*2.3))*g_*step(.55,own.z),at.y)+p;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(size<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 out_;varying float tone_,deep_;uniform vec3 sun,key;uniform float fill;
   void main(){float d=dot(normalize(out_),sun);gl_FragColor=vec4(vec3(.60,.615,.59)*(.88+.2*tone_)*.3183*(key*(.24+.80*max(0.,d*.8+.2))+fill*(.35+.65*deep_)),1.);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Flakes of froth';o.frustumCulled=false;o.castShadow=false;o.userData.noShadow=o.userData.horizon=true
 // Only where the lens is by the sea.
 const eye=new T.Vector3();o.onBeforeRender=(_r,_s,camera)=>{eye.setFromMatrixPosition(camera.matrixWorld);g.instanceCount=Math.abs(-eye.z-strand)<34&&eye.y<14?n:0};root.add(o)
}
