// Holes in turf, soil and sand of the country, and in the turf of a ring: a cut edge, the
// dark soil below it, a torn flap of green where the toe went out, water in the bottom
// after rain. One flat piece a hoof, but the eye looks into it: the shader walks down the
// ray until it meets the height that the physics tells.
import * as T from 'three'
import type {Ground} from '../physics/ground'
import {groundAt,stepsAt,type Course} from '../../content/courses'
import {groundNormal} from '../ground'
import {holeShader,readHole,trail} from './holes'
import {weather} from './track'
import {biomes} from '../wild-lands'
import {relief} from '../wild-relief'

const capacity=420
// What a hole shows: soil of its wall and floor, and what lay on top of it.
const kinds:Record<string,number>={turf:0,track:1,mud:2,gravel:3,sand:4,strand:4,fibre:4,water:2}
export function turfHoles(sc:T.Scene,c:Course,sun:T.DirectionalLight){
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,1,2,3])
 const list=['place','how','real','pull','tilt'].map(name=>{const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}),[place,how,real,pull,tilt]=list
 g.instanceCount=0
 const mat=new T.MeshStandardMaterial({name:'Holes',roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,forceSinglePass:true}),clock={value:0},sunAt={value:new T.Vector3(0,1,0)},open=c.mode===2,tone=c.land?biomes[c.land].trailTint:[1,.95,.85],late=c.land==='autumn',earth={value:new T.Vector3(tone[0]*(late?.165:.21),tone[1]*(late?.143:.160),tone[2]*(late?.105:.110))}
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sunAt,weather,earth,clock})
  s.vertexShader=`attribute vec4 place,how,real,pull,tilt;varying vec2 at;varying vec3 eye_;flat varying vec4 own,real_,pull_;flat varying vec4 lie;uniform float clock;\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 up_=normalize(vec3(-tilt.y,1.,-tilt.z)),objectNormal=up_;')
   .replace('#include <begin_vertex>',`at=vec2(position.x>0.?.25:-.30,position.y*.21);own=how;real_=real;pull_=pull;lie=vec4(place.zw,tilt.w,0.);
    // Mud runs back into the hole: the same share of it as in web/physics/ground.ts, and water seeps in behind it.
    if(how.z>0.){float gone=max(0.,clock-floor(how.z))/120.;real_*=1.-fract(how.z)*gone/(gone+1.6);lie.w=1.-exp(-gone*.45);}
    vec2 o=place.zw*at.x+vec2(-place.w,place.z)*at.y;vec3 transformed=vec3(place.x+o.x,tilt.x+dot(o,tilt.yz),place.y+o.y);
    // The way of the eye in the frame of the hoof: ahead, across, down.
    vec3 e=transformed-cameraPosition;eye_=vec3(dot(e.xz,place.zw),dot(e.xz,vec2(-place.w,place.z)),e.y-dot(e.xz,tilt.yz));`)
  s.fragmentShader=`varying vec2 at;varying vec3 eye_;flat varying vec4 own,real_,pull_,lie;uniform vec3 sunAt,earth,weather;
   ${holeShader}
   float th(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float tn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1.,0.)),f.x),mix(th(i+vec2(0.,1.)),th(i+1.),f.x),f.y);}
   vec2 seed_;float clod_,flap_,water_,sun_;vec4 k_;
   float tall(vec2 p){
    // Turf does not cut like clay: the edge tears, and wider on the side the hoof left by.
    float tear=step(lie.z,1.5),soft_=step(1.5,lie.z)*step(lie.z,2.5);vec2 w=p+soft_*(vec2(tn(p*12.+seed_+1.),tn(p*12.+seed_+9.))-.5)*.040+(vec2(tn(p*31.+seed_),tn(p*31.+seed_+7.))-.5)*(.016+.016*tear)+tear*(vec2(tn(p*13.+seed_+2.),tn(p*13.+seed_+5.))-.5)*.030+(vec2(tn(p*83.+seed_),tn(p*83.+seed_+3.))-.5)*.007;
    k_=holeAt(w,own.x,own.y,real_,pull_);
    float h=k_.x*k_.y+(1.-k_.y)*k_.w*(.4+1.3*tn(p*37.+seed_))*mix(1.,.15+1.9*tn(p*10.+seed_+4.),soft_);
    // The toe peels a tongue of turf forward out of the ground, roots and all.
    float q=(w.x-.086-.03*own.w)/.040,side=(w.y+.02*(own.w-.5))/(.040+.02*own.w);flap_=step(lie.z,.5)*smoothstep(1.,.55,length(vec2(q,side))+.5*(tn(p*46.+seed_)-.5))*smoothstep(.006,.016,real_.y+real_.z+.5*pull_.z*step(3.5,real_.x*400.));
    if(flap_>0.)h=mix(max(h,flap_*(.010+.5*real_.x)*(1.-.5*q)),h,k_.y);
    // What the hoof tore out lies behind it, to one side or the other: a clod of dark earth with grass still on its edge.
    vec2 lump=(w-vec2(-.205-.045*own.w,(fract(own.w*7.3)-.5)*.24))/vec2(.040+.022*own.w,.030+.016*fract(own.w*3.7));float round2=dot(lump,lump)+1.1*(tn(p*58.+seed_)-.5);
    clod_=step(lie.z,1.5)*step(.30,fract(own.w*5.1))*smoothstep(1.,.62,round2)*smoothstep(.0,.05,pull_.w+real_.y);if(clod_>0.)h=mix(max(h,clod_*(.030-.012*round2)),h,k_.y);
    // Mud lets go of the hoof with a smack: lumps and strings stay standing on its floor, and slip in from the wall.
    h+=soft_*k_.y*(tn(p*29.+seed_+6.)*.7+tn(p*63.+seed_)*.3-.42)*min(.034,.42*(real_.x+real_.y));
    return h+(tn(p*140.+seed_)-.5)*mix(.0030,.0012,step(1.5,lie.z)*step(lie.z,2.5))*k_.y;
   }
  `+s.fragmentShader.replace('#include <map_fragment>',`
   seed_=vec2(own.w*61.,own.w*23.);float pit=real_.x+real_.y+.004,far_=length(vViewPosition);
   vec2 p=at,go=eye_.xy/max(.12*length(eye_),-eye_.z);
   // Down the ray in short steps, then halve the last one.
   float z=0.,h=tall(p),dz=pit/7.;if(far_<14.)for(int i=0;i<8;i++){if(h>=z)break;z-=dz;p+=go*dz;h=tall(p);if(h>=z){for(int j=0;j<3;j++){dz*=.5;float up_=h>=z?1.:-1.;z+=dz*up_;p-=go*dz*up_;h=tall(p);}break;}}
   vec4 k=k_;float flap=flap_,clod=clod_,cut=k.y,r=k.z,e=max(.0035,far_*.0011),hx=tall(p+vec2(e,0.))-h,hy=tall(p+vec2(0.,e))-h;vec2 slope=vec2(hx,hy)/e;
   // Its own shadow: the rim keeps the sun off the floor.
   vec3 S=normalize(sunAt);vec2 sf=vec2(dot(S.xz,lie.xy),dot(S.xz,vec2(-lie.y,lie.x)));sun_=1.;for(int i=1;i<5;i++){float t=.012*float(i*i)*.55+.006;float over=tall(p+normalize(sf+1e-5)*t)-h-t*S.y/max(.05,length(sf));sun_=min(sun_,1.-smoothstep(0.,.004,over));}
   float kind=lie.z,wet=clamp(weather.x*1.3+smoothstep(.022,.06,real_.x)*(kind<3.5?.6:.2),0.,1.);
   vec3 soil=kind<.5?earth*.30:kind<1.5?earth*.95:kind<2.5?earth*.42:kind<3.5?vec3(.17,.15,.12):vec3(.60,.465,.300);
   float n1=tn(p*52.+seed_),n2=tn(p*190.+seed_);
   vec3 col=soil*(.62+.75*n1)*(.75+.5*n2)*mix(1.,.55,wet);
   // Firm turf hardly opens: a hoof only lays the blades flat and bruises them. The deeper it goes, the more of the soil comes up, first
   // along the iron and the wall. Crushed blades stick to the floor even then.
   float open_=kind<.5?smoothstep(.007,.034,pit+.012*(n1-.5)+.010*smoothstep(.35,1.1,length(slope))):1.,laid=kind<.5?smoothstep(1.05,.55,r)*smoothstep(.40,.72,tn(p*vec2(24.,90.)+seed_)*.7+.3*n1)*(1.-.5*wet):0.;
   vec3 bruised=vec3(.100,.118,.034)*(.45+1.1*tn(p*vec2(38.,150.)+seed_+n1))*mix(1.,.72,wet);col=mix(col,bruised,max(1.-open_,laid*.72));
   vec3 green=vec3(.120,.180,.040)*(.45+1.1*tn(p*vec2(60.,150.)+seed_));if(kind<.5)col=mix(col,mix(soil*.8,green,smoothstep(.2,.6,h/.012+.4*(n1-.5))),flap*(1.-cut));
   // The clod is darker below and still carries its blades.
   col=mix(col,mix(soil*(.55+.9*n2),green,smoothstep(.62,.8,n1)*.6*step(kind,.5)),clod*(1.-cut));
   float crumb=smoothstep(.60,.72,tn(p*85.+seed_+4.))*smoothstep(1.95,1.1,r)*smoothstep(.0,.3,pull_.w*8.);
   // A shallow print only presses what is there, a deep one lays the soil bare.
   float bare=mix(kind<.5?.58:.42,.94,max(smoothstep(.010,.030,pit),smoothstep(.25,.9,length(slope))))*(kind>.5&&kind<1.5?.72:1.);
   float cover=max(max(smoothstep(.10,.55,cut)*bare,max(flap,clod)),max(crumb*.9,(1.-cut)*smoothstep(.0012,.006,k.w)*(kind>1.5&&kind<2.5?smoothstep(.12,.34,n1):smoothstep(.35,.7,n1)*.8)*mix(1.,open_,step(kind,.5))));
   // Deep ground spurts out from under the sole and lies on the grass around the hole in streaks and spots.
   {vec2 on=normalize(p+1e-4);float ray=tn(on*4.+seed_)*.55+tn(on*13.+seed_)*.45,far2=length(p*vec2(.88,1.)),deepen=smoothstep(.020,.060,pit)*step(kind,2.5)*max(smoothstep(.25,.7,wet),step(1.5,kind));
    float film=deepen*max(smoothstep(.0,.045,.075+.15*ray*ray+.03*(n1-.5)-far2),smoothstep(.70,.76,tn(p*70.+seed_+2.))*smoothstep(.205,.10,far2))*(.62+.38*n2)*smoothstep(.21,.17,abs(p.y))*(1.-cut);
    col=mix(col,soil*(.75+.6*n1),film*(1.-cover));cover=max(cover,film*.94);}
   // After rain the bottom fills.
   float fresh=kind>1.5&&kind<2.5?1.-lie.w:0.,wade=mix(-1.4,kind<1.5?-.66:-.34,smoothstep(.30,.80,wet)*(1.-.75*fresh))*pit-h;
   water_=smoothstep(-.0006,.0010+far_*.0002,wade)*smoothstep(.30,.5,wet)*smoothstep(.55,.9,cut);col=mix(col*mix(1.,.62,smoothstep(-.012,0.,wade)*wet*cut),soil*.30,water_*(1.-exp(-max(0.,wade)*150.)));cover=max(cover,water_);
   diffuseColor=vec4(col,cover);if(cover<.02)discard;
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.96,kind>1.5&&kind<2.5?.26+.22*n1:.42,wet*max(cut,.8*step(1.5,kind)*step(kind,2.5))),.06,water_);')
   .replace('#include <normal_fragment_maps>',`{// A cut edge is steeper than a normal can say: beyond it the light turned over, and where one hoof slid through the print of another
    // two streaks of black and white lay on the pale earth of Burghley. The low sun makes a wall of any slope above a half.
    vec2 sl=slope*min(1.,.48/max(.001,length(slope)))*(1.-water_);vec3 b=vec3(lie.x*sl.x-lie.y*sl.y,0.,lie.y*sl.x+lie.x*sl.y);normal=normalize(normal-mat3(viewMatrix)*b*.9);}`)
   .replace('#include <aomap_fragment>',`float deep_=clamp(-h/max(.012,pit),0.,1.)*cut;reflectedLight.directDiffuse*=mix(1.,(.22+.78*sun_)*(1.-.55*deep_*(1.-water_)),cut);reflectedLight.directSpecular*=mix(1.,sun_,cut);reflectedLight.indirectDiffuse*=1.-.72*deep_*(1.-.5*water_);reflectedLight.indirectSpecular*=mix(mix(.25,1.,wet*.4*cut),1.75,water_);`)
 }
 mat.customProgramCacheKey=()=>'turf holes'
 const mesh=new T.Mesh(g,mat);mesh.name='Holes in the ground';mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.renderOrder=1;sc.add(mesh)
 const hole=new Float32Array(16),up=new T.Vector3(),land=c.land?relief(c):undefined
 const own=trail(Infinity,{
  write(k,ground,tick){
   const n=k%capacity,last=readHole(ground,k,tick,hole),p=ground.print(k)
   place.array.set(hole.subarray(0,4),4*n);how.array.set(hole.subarray(4,8),4*n);how.setZ(n,p.closes&&p.to?p.to+Math.min(.98,p.closes):0);how.setW(n,(k*.61803+.13)%1);real.array.set(hole.subarray(8,12),4*n);pull.array.set(hole.subarray(12,16),4*n)
   let y=.004,a=0,b=0
   if(open){
    groundNormal(p.x,p.v,up);a=-up.x/up.y;b=-up.z/up.y
    if(c.steps){const e=.05;a+=(stepsAt(c,p.x+e,p.v)-stepsAt(c,p.x-e,p.v))/(2*e);b-=(stepsAt(c,p.x,p.v+e)-stepsAt(c,p.x,p.v-e))/(2*e)}
    y=groundAt(c,p.x,p.v)+.05
   }
   // Where everybody rides the green is gone, whatever the soil below is called.
   if(p.surface==='sand'||p.surface==='strand'){how.setY(n,Math.min(p.edge,.024));real.setX(n,hole[8]*1.25)}
   tilt.setXYZW(n,y,a,b,p.surface==='turf'&&land&&land.near(p.x,p.v)<3.3?1:kinds[p.surface]??0)
   for(const q of list){q.addUpdateRange(n*4,4);q.needsUpdate=true}
   return last
  },
  // A slot that a later hole had taken gets its older one back.
  drop(k){const n=k%capacity;if(k>=capacity&&ride)this.write(k-capacity,ride,seen);else real.setX(n,0)},
  fresh(){}
 })
 let ride:Ground|undefined,seen=0
 return {mesh,follow(ground:Ground,tick:number){
  ride=ground;seen=clock.value=tick;sunAt.value.copy(sun.position).sub(sun.target.position).normalize()
  if(own.follow(ground,tick))g.instanceCount=Math.min(capacity,own.shown)
 },clear(){own.clear();g.instanceCount=0}}
}
