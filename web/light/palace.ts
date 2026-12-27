// The hall in Paris from three in the afternoon to the prize-giving at eight. The same
// panes, lamps and iron stand there at every hour. One row of `looks` says what light they
// have, and changing the row changes the light of the finished place: nothing is built
// again and no shader is made, because every light is there from the start and only gives
// more or less.
//
// day      the sun comes through the roof on the right and in front, the sky through all of it
// grey     Friday. The same from a closed sky
// dusk     half past six: the lamps on the trusses are lit, the sky behind the iron still blue
// night    Saturday evening: the same lamps under black glass
// honour   the prize-giving: the house lights are down and two follow spots stand on the winner
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {cross,gallery,nave,rig,ring} from '../arena/palais-form'
import {diffuseProbe,equirect} from '../photo-sky'
import {fieldAt,highFrom,softRadius,spotAt} from '../sun-shadow'
import {duskHaze,palaceHaze,spotHaze} from './air'
import {shade} from './contact'
import {moodOfLook} from './moods'
import {underRoof} from './nooks'
import {honourHour} from './conditions'
import {blueFrom,duskFrom,lampTurn,sandAt,spotFor} from './places'
import {closed,skyKind} from './skies'

type P3=[number,number,number]
const {PI,cos,sin,max,exp,hypot,min}=Math
// They hang from the trusses of web/arena/palais-form.ts, along both long sides and across.
const spots=rig.flatMap(([a,b])=>{const n=a[0]===b[0]?5:3;return Array.from({length:n},(_,i):P3=>{const t=.05+.9*i/(n-1);return [a[0]+(b[0]-a[0])*t,a[1]-.7,a[2]+(b[2]-a[2])*t]})})
const fx=gallery.half[0]-3.6,floods=[[1,1,15.6],[1,-1,15.1],[-1,1,15.1],[-1,-1,15.6]].map(([s,e,y]):P3=>[s*fx,y,nave.z+e*(cross.pier-2.7)])
export const palaceLampsAt={spots,floods}

export type Look='day'|'grey'|'dusk'|'night'|'honour'
export const lookOf=(c:Course):Look=>{const h=c.conditions?.hour??15;return h>=duskFrom?'night':h>=blueFrom?'dusk':closed(skyKind(c))?'grey':'day'}
export const underPanes=(c:Course)=>c.mode!==1&&c.mode!==2&&!c.land&&!c.home&&stops[c.circuit?.site??0].scene==='glass'

type Row={
 air?:number                       // which part of web/light/air.ts spreads the light of the lamps
 key?:number,second?:number        // strength of the two lights that throw shadows, in the units of the sun
 lamps:number                      // how bright the faces of the lamps are. 0 is off
 lampsShade?:number                // how much of a lamp its shadow takes away
 // Two dozen lamps hang over the ring and two lights stand for them. The others light the sand as
 // well, and from there chin, belly and the underside of a peak: times the light off the ground.
 // And under a horse in the air most of them are hidden: the share of the light that is theirs.
 throws?:number,over?:number
 // The broad shine that all of them together make on a face, times what the picture of the hall gives.
 gleam?:number
 hall?:{roof:P3,crowd:number,sand:number,salon:number,lamps:number}   // what the coat sees around it
 white?:number                     // what unlit paint is multiplied with
 unlit:Record<string,number>       // and how bright the things are that burn by themselves
 // The panes. The light that falls on them from outside, sun and sky, and what the sky
 // behind them looks like: overhead, at the horizon, and where the sun has gone down.
 pane:{sun:number,sky:P3,zenith:P3,horizon:P3,west:P3,see:number,lamps:number,sand:number}
}
const none:P3=[0,0,0]
export const looks:Record<Look,Row>={
 day:{lamps:0,unlit:{'White cloth':1,'Show lamps':1,'Light in the salons':.5,'Dial of the great clock':1},
  pane:{sun:.8,sky:[3.0,3.2,3.45],zenith:[.23,.40,.80],horizon:[.62,.74,.92],west:none,see:.42,lamps:0,sand:0}},
 grey:{lamps:0,unlit:{'White cloth':1,'Show lamps':1,'Light in the salons':.5,'Dial of the great clock':1},
  pane:{sun:.35,sky:[2.0,2.12,2.24],zenith:[.52,.58,.66],horizon:[.80,.84,.88],west:none,see:.5,lamps:0,sand:0}},
 dusk:{air:duskHaze,key:3.4,second:.80,lamps:1,lampsShade:.92,throws:1.6,over:.5,gleam:5,hall:{roof:[.036,.054,.092],crowd:1.1,sand:.9,salon:1,lamps:.9},
  unlit:{'White cloth':.10,'Show lamps':3.2,'Light in the salons':.85,'Dial of the great clock':.75},
  pane:{sun:0,sky:[.045,.080,.170],zenith:[.024,.062,.205],horizon:[.080,.150,.320],west:[.58,.62,.68],see:.84,lamps:.32,sand:.5}},
 night:{air:palaceHaze,key:2.9,second:.90,lamps:1,lampsShade:.80,throws:1.6,over:.5,gleam:5,hall:{roof:[.022,.024,.025],crowd:1,sand:1,salon:1,lamps:1},
  unlit:{'White cloth':.06,'Show lamps':3.2,'Light in the salons':.8,'Dial of the great clock':.75},
  pane:{sun:0,sky:none,zenith:none,horizon:none,west:none,see:0,lamps:1,sand:1}},
 // Some lamps stay on at a tenth, so that nobody rides into a fence: the ring outside the spots is a dark brown-grey (lightness 25)
 // and not black (12), and one sees the fences in it.
 honour:{air:spotHaze,key:2.6,second:2.3,lamps:.18,lampsShade:1,hall:{roof:[.05,.051,.055],crowd:1.6,sand:1.1,salon:1.2,lamps:.5},white:.30,
  unlit:{'White cloth':.05,'Show lamps':.35,'Light in the salons':1.1,'Dial of the great clock':1.7},
  pane:{sun:0,sky:none,zenith:[.0012,.0016,.0032],horizon:[.002,.0025,.004],west:none,see:1,lamps:.35,sand:.25}}
}

// What horse and rider see around them: sand, people in half light, the lit salons
// behind the gallery, the glass, and the lamps.
export function hallAtNight(eye:P3=[0,1.6,0],look:Look='night'){
 const l=looks[look].hall??looks.night.hall!
 const w=256,h=128,out=new Float32Array(4*w*h),sand=[.40,.385,.36].map(v=>v*l.sand),crowd=[.055,.05,.047].map(v=>v*l.crowd),salon=[.17,.115,.06].map(v=>v*l.salon),roof=l.roof
 const lamps=[...spots.map(p=>[p,l.lamps] as const),...floods.map(p=>[p,1.5*l.lamps] as const)].map(([p,k])=>{const d=p.map((v,i)=>v-eye[i]),n=hypot(...d);return {d:d.map(v=>v/n),k:k*(30/n)**2}})
 for(let j=0;j<h;j++){const el=((j+.5)/h-.5)*PI,y=sin(el),r=cos(el);for(let i=0;i<w;i++){
  const a=((i+.5)/w-.5)*2*PI,x=r*cos(a),z=r*sin(a),k=4*(j*w+i),t=min(gallery.half[0]/max(1e-4,Math.abs(x)),gallery.half[1]/max(1e-4,Math.abs(z))),up=eye[1]+t*y,c=y<0&&t*r>0&&eye[1]/-y<ring.x+4?sand:up<9?crowd:up<16?salon:roof
  let glow=0;if(y>0)for(const q of lamps){const e=q.d[0]*x+q.d[1]*y+q.d[2]*z;if(e>.99)glow+=q.k*5*exp((e-1)*900)}
  for(let n=0;n<3;n++)out[k+n]=c[n]+glow*[1,.985,.95][n];out[k+3]=1
 }}
 return equirect(out,w,h,'The hall at night')
}

// One material for the glass at every hour. By day a washed pane lets the sky through and
// spreads the rest: it is bright where the sun stands behind it, and pale blue where only
// the sky does. That is what gives the vault its shape. After dark it is a poor mirror: a
// little of the sand and a hard point for a lamp here and there.
const smears=[...spots.filter((_,i)=>i%2===0),...floods]
// Where the sun went down: beside the tower, which stands south-west of the hall.
const westward:P3=[.84,0,-.54]
function panes(){
 const m=new T.ShaderMaterial({name:'Palace panes',side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{
   lamps:{value:smears.map(p=>new T.Vector3(...p))},key:{value:new T.Vector3(0,1,0)},sun:{value:new T.Vector3()},sky:{value:new T.Vector3()},zenith:{value:new T.Vector3()},horizon:{value:new T.Vector3()},west:{value:new T.Vector3()},westward:{value:new T.Vector3(...westward)},way:{value:new T.Vector4()}},
  vertexShader:'attribute vec3 color;varying vec2 sheet_;varying vec3 there_,tone_;void main(){sheet_=uv;tone_=color;there_=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(there_,1.);}',
  fragmentShader:`varying vec2 sheet_;varying vec3 there_,tone_;uniform vec3 key,sun,sky,zenith,horizon,west,westward,lamps[${smears.length}];uniform vec4 way;
   float hg(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float ng(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hg(i),hg(i+vec2(1.,0.)),f.x),mix(hg(i+vec2(0.,1.)),hg(i+1.),f.x),f.y);}
   float line_(float x,float w){float d=abs(fract(x)-.5),p=fwidth(x);return (1.-smoothstep(w,w+p,.5-d))*2.*w/(2.*w+p);}
   // way: how much of the sky is seen straight through, the lamps in the mirror, the sand in
   // it, and whether the photographed sky behind shows or the one painted here.
   void main(){
    vec3 eye=normalize(there_-cameraPosition),n=normalize(cross(dFdx(there_),dFdy(there_)));if(dot(n,eye)<0.)n=-n;
    vec2 q=vec2(sheet_.x/2.184,sheet_.y/.70),cell=floor(q),f=fract(q);float own=hg(cell);
    float side=min(f.x,1.-f.x)*2.184,foot=min(f.y,1.-f.y)*.70,detail=1.-smoothstep(.12,.5,max(fwidth(q.x),fwidth(q.y)));
    // Dust settles against the lower bar and at both sides of a pane. It is washed twice a year.
    float dirt=(1.-smoothstep(.0,.20,min(side,foot)))*detail*.50+.55*smoothstep(.38,.85,ng(sheet_*.31)*.6+ng(sheet_*1.7)*.4);
    float see=way.x*(.90+.16*own)*(1.-.35*dirt);see=mix(see,min(1.,see*1.5),step(.965,hg(cell+17.)));
    float c=max(0.,dot(eye,key));
    // What falls on the outside comes in spread, most of it straight on.
    vec3 milk=(sun*(.22*max(0.,dot(n,key))+.030*c*c*c+.26*pow(c,10.)+.9*pow(c,60.))+sky*(.42+.58*max(0.,n.y))*.115)*tone_*(1.+.14*(own-.5))*(1.-.24*dirt);
    // After sunset the sky is painted here: blue overhead, paler down where the sun went.
    float up=max(0.,eye.y),w=.5+.5*dot(normalize(eye.xz+1e-5),westward.xz);
    vec3 air=mix(horizon,zenith,smoothstep(0.,.72,up))+west*(pow(w,3.)*exp(-up*4.2)+.10*w*exp(-up*1.6));
    vec3 light=milk+air*see*way.w;
    if(way.y>0.){
     // No pane sits quite straight in its putty.
     vec3 m=normalize(-n+.05*(vec3(own,hg(cell+3.7),hg(cell+7.1))-.5)),r=reflect(eye,m);
     float mirror=1.7*(.043+.957*pow(1.-max(0.,-dot(eye,m)),5.)),near_=0.;vec3 seen=vec3(.004);
     if(r.y<-.02){vec2 at=there_.xz+r.xz*(there_.y/-r.y)-vec2(0.,${nave.z.toFixed(2)});float o=length(max(abs(at)-vec2(${(ring.x-1.5).toFixed(2)},${((ring.near-ring.far)/2-1.5).toFixed(2)}),0.));seen=mix(vec3(.30,.285,.265),vec3(.035,.032,.03),smoothstep(0.,5.,o))*way.z;}
     // A pane is flat, so a lamp stands in it as the small hard point it is, in the one pane
     // that happens to lean the right way, and in most of them not at all. Smaller than a dot
     // of the picture it only gets weaker.
     float away=length(there_-cameraPosition),dot_=length(vec2(length(dFdx(eye)),length(dFdy(eye))))*.6;
     for(int i=0;i<${smears.length};i++){vec3 d=lamps[i]-there_;float l=length(d);d/=l;float size=.27/(away+l),wide=max(size,dot_),off=length(r-d)*l/(away+l)/wide;seen+=vec3(1.,.98,.94)*15.*way.y*(size*size)/(wide*wide)*(1.-smoothstep(.75,1.35,off));near_+=max(0.,dot(d,m))/(l*l);}
     light+=seen*mirror+vec3(.9,.95,.95)*(.0035*(1.-way.w)+.55*way.y*near_*(.05+.05*hg(cell+1.3)));
    }
    float bars=max(.9*line_(q.x,.016),.85*line_(q.y,.050)),through=(1.-way.w)*see;
    // Against the light the bars are black.
    light=mix(light,sky*.018+vec3(.0035)*way.z,bars);through*=1.-bars;
    gl_FragColor=vec4(light/max(.02,1.-through),1.-through);
    #include <colorspace_fragment>
   }`})
 m.forceSinglePass=true;m.userData.emitter=true
 return m
}
// Iron and cloth above the lamps. They hang under it, so it throws no shade.
const overhead=/^(Vault iron|Scrolled iron|White cloth|Show lamps|Iron stair)$/
const trussed=(o:T.Object3D)=>o instanceof T.Mesh&&o.name==='Stair iron'&&(o.geometry.computeBoundingBox(),o.geometry.boundingBox!.max.z>ring.far+10)
// What hangs above the lid throws its shade in the distant map alone, which knows how wide the
// edge of it is. In the close map of the horse it had an edge as sharp as that of a rail: the
// loudspeakers under the ribs lay on the sand as a dark leaf with corners. They are one body with
// things that stand on the floor, so each point asks how high it is, and the map how wide it is.
const lid=9
const lidded=()=>{
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.name='Shade under the lid'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 lid_;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 w_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    w_=instanceMatrix*w_;
   #endif
   lid_=vec2((modelMatrix*w_).y,step(.03,projectionMatrix[0][0]));}`)
  s.fragmentShader='varying vec2 lid_;\n'+s.fragmentShader.replace('#include <map_fragment>',`if(lid_.y>.5&&lid_.x>${lid.toFixed(1)})discard;\n#include <map_fragment>`)
 }
 m.customProgramCacheKey=()=>'palace-lid'
 return m
}
// Linen under the glass. With what `ribs` leaves of any shade up there, two fifths of the sun
// come through the weave, and more at the border, where it hangs in folds and the light comes
// round it: the shade begins over a metre and a half and never as a line. Points are left out of the map in an even pattern that the wide filter of
// the distant map takes in at one look. `uv` runs along the length and across it, 0 to 1.
const linen=()=>{
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});m.name='Shade of the linen'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 weave_;\n'+s.vertexShader.replace('#include <project_vertex>','weave_=uv;\n#include <project_vertex>')
  s.fragmentShader='varying vec2 weave_;\n'+s.fragmentShader.replace('#include <map_fragment>',`{
   vec2 in_=min(weave_,1.-weave_)*vec2(22.,7.);float shut=.88*smoothstep(.0,1.6,min(in_.x,in_.y));
   vec2 g=mod(floor(gl_FragCoord.xy),4.),h=mod(g,2.),k=floor(g*.5);
   if((4.*mod(2.*h.x+3.*h.y,4.)+mod(2.*k.x+3.*k.y,4.)+.5)/16.>shut)discard;
  }\n#include <map_fragment>`)
 }
 m.customProgramCacheKey=()=>'palace-linen'
 return m
}
// How many metres the edge of a shadow grows for each metre between the thing and the sand,
// for the row on the right and the one on the left: two lamps of a row stand close enough
// together to leave a dark middle under the belly, and the row across the ring is further off.
const lampShade=[.06,.11]
// How much of the sun a rib takes away on a clear day, and how many metres its shade is soft to each side. Old glass scatters
// most of the sun, and that goes round the ribs. In the films of the show nobody sees the roof drawn on the sand: at .80
// and a hand wide the ring was a net of dark stripes, and sand between them brown. A fifth of it, as wide as a rib is high, is
// a breath that moves over him when he canters through.
const ribs=.20,ribSoft=1.0
// The one field of sun, which lies across the ring over the middle fences: where its middle is, and the share of the
// sun that the rest of the ring has. Between a photograph of the show (walls of glass, no shadow at all) and
// one of the course walk in the morning, where sun lies on the sand.
const clearing={x:4,z:2,outside:.55}
// The seats look at a half of the vault and the ring at all of it, and in every film of the show the public lies two stops
// under the sand. The share of the light from around that they have.
const seats=.58
// Degrees to the right of straight ahead and degrees of height, as in places.ts.
// The second row stands across from the first and a little behind, so that there is light on
// the quarters of a horse that one follows, whichever way he goes. At 104 it only grazed them,
// and at night he was a dark shape on light sand.
const palaceSecond:P2=[-134,46]
type P2=[number,number]
// The follow spots: where the two men sit, in the hall. The winner stands before the great
// stair and looks down the ring. The first sits on the short truss at the far end, 32 degrees
// beside his face and 22 high, so that the peak leaves the eyes in the light. The second sits
// on the girder under the end light, right of the clock, and draws the outline over the other
// shoulder. They stay where they are. On the lap each has one horse, and the one towards whom
// the player rides off has his.
// Two sit in front, one at each end of the truss over the gate half, and the one whom the winner has more
// nearly before his nose has the lamp. From the side it comes in below the peak and stands on the bare
// eyes. From ahead the peak lays its shade over them, as it does on every rider in the sun.
export const operators={front:[rig[5][0][0],rig[5][0][1]-1,rig[5][0][2]] as P3,right:[rig[5][1][0],rig[5][1][1]-1,rig[5][1][2]] as P3,back:[18,20.6,-gallery.d[0]+1.4] as P3,beam:2.3,lap:2.8}
// How strong the two lamps are on the lap, in the units of the row: he has one of them now, not two.
// At 3.8 and 4.2 a white saddle cloth burned out and a navy jacket was the blue of a workman's.
const lapLight={key:2.9,second:3.1}
const sunAxis=(c:Course)=>lampTurn(...(spotFor({...c,conditions:undefined})?.sun??[50,46])).normalize()
const named=new WeakMap<T.Scene,(look?:Look,fresh?:boolean)=>void>()
// Eight o'clock, whatever hour the last ride had: the prize-giving calls this when it begins,
// behind a cut, and what it gives back turns the hall to the hour of the ride again, so that
// its replay has the light it was ridden in. Nothing happens in any other place.
export function honourLight(sc:T.Scene){named.get(sc)?.('honour');return ()=>named.get(sc)?.()}
// For the picture tools: the row was changed, show it.
export const again=(sc:T.Scene)=>named.get(sc)?.(undefined,true)

export function palace(sc:T.Scene,c:Course,sun:T.DirectionalLight,rich=false){
 if(!underPanes(c))return
 const first=lookOf(c),bin:{dispose():void}[]=[],glass=panes(),u=glass.uniforms,evening=!!looks[first].air
 bin.push(glass);sc.getObjectByName('Vault glazing')?.traverse(o=>{if(o instanceof T.Mesh)o.material=glass})
 // Beside the dome the roof has gaps, and after dark nothing may shine in there.
 const skies:T.Object3D[]=[];sc.traverse(o=>{if(/^(Photographed sky|Cloud layer|Iron tower)$/.test(o instanceof T.Mesh&&(o.material as T.Material).name||o.name))skies.push(o)})
 // The windows of the houses in the hall mirror the photographed sky, which stays what it was at noon. After dark they have as
 // much of it as there is behind the panes of the roof: in the prize-giving one of them showed clouds in the sun.
 const mirrors:{u:Record<string,T.IUniform>,was:Record<string,number>}[]=[],met=new Set<T.Material>()
 sc.traverse(o=>{for(const m of [(o as T.Mesh).material??[]].flat() as T.ShaderMaterial[])if(!met.has(m)&&(m.name==='Glass'||m.name==='Photographed sky')&&m.uniforms?.gain){met.add(m);mirrors.push({u:m.uniforms,was:{gain:m.uniforms.gain.value,...(m.name==='Glass'?{outside:m.uniforms.outside.value,disc:m.uniforms.disc.value}:{})}})}})
 const far=sc.getObjectByName('Distant shadow') as T.DirectionalLight|undefined,probe=sc.getObjectByName('Diffuse surround') as T.LightProbe|undefined
 if(evening)sc.traverse(o=>{if(overhead.test(o.name)||trussed(o))o.traverse(q=>{q.userData.noShadow=true})})
 // Cloth hangs over some bays, and the sand under it lies in the shade.
 else{
  const cloth=sc.getObjectByName('White cloth');if(cloth){cloth.userData.noShadow=false;cloth.userData.castFar=true;bin.push(cloth.customDepthMaterial=linen())}
  // What hangs thirty metres up throws its shadow in the distant map, which knows how wide the
  // edge of it is. In the close one the edge was as sharp as that of a rail.
  sc.traverse(o=>{if(/^(Vault iron|White cloth|Show lamps)$/.test(o.name))o.traverse(q=>{q.castShadow=false})})
 }
 // At every hour: the lamps hang lower than the loudspeakers do.
 const box=new T.Box3(),under=lidded();bin.push(under)
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow||o.userData.noShadow||o.customDepthMaterial)return
  box.setFromObject(o);if(box.min.y>lid)o.castShadow=false;else if(box.max.y>lid)o.customDepthMaterial=under
 })

 // The second row of lamps, and by day a light that gives nothing. It is there at every
 // hour, or all shaders of the place would have to be made again for the prize-giving.
 const second=new T.DirectionalLight(new T.Color(.99,1,1.01),0);second.name='Lamps on the left';sc.add(second,second.target)
 if(rich){second.castShadow=true;second.shadow.mapSize.setScalar(1536);Object.assign(second.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:98});second.shadow.normalBias=.012;second.shadow.bias=-.00019}
 const from=lampTurn(...palaceSecond),toWinner=new T.Vector3(),toFront=new T.Vector3(),toBack=new T.Vector3()

 const g=new T.CylinderGeometry(.30,.24,.42,16),shell=new T.MeshStandardMaterial({color:0x15171a,roughness:.6,metalness:.4}),face=new T.SphereGeometry(.27,14,8,0,PI*2,PI/2,PI/2).scale(1,.35,1).translate(0,-.21,0)
 const glow=new T.MeshBasicMaterial({color:0});glow.userData.emitter=true
 bin.push(g,shell,face,glow)
 const heads=[new T.InstancedMesh(g,shell,spots.length),new T.InstancedMesh(face,glow,spots.length)]
 for(const [k,m] of heads.entries()){
  // Each is turned in, towards the middle of its half of the ring.
  const q=new T.Quaternion(),to=new T.Vector3(),down=new T.Vector3(0,-1,0)
  spots.forEach((s,i)=>{to.set(s[0]*.45-s[0],-s[1],s[2]*.8-s[2]).normalize();m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(...s),q.setFromUnitVectors(down,to),new T.Vector3(1,1,1)))})
  m.name=k?'Lamp faces':'Lamp housings';m.userData.noShadow=true;m.frustumCulled=false;sc.add(m);bin.push(m)
 }

 // What the place had when it was built, for the way back.
 const floor=(sc.getObjectByName('Competition surface') as T.Mesh|undefined)?.material as T.MeshStandardMaterial|undefined,info=sc.userData
 const own={sun:sun.intensity,tone:sun.color.clone(),sh:probe?.sh.clone(),world:sc.environment,fog:sc.fog,back:sc.background,exposure:info.exposure,ambient:info.ambient,bias:far?.shadow.bias??0,offset:far?.shadow.normalBias??0,white:info.white as number??1,mood:info.mood,sand:floor?.color.clone()}
 const rooms=new Map<Look,T.DataTexture>(),room=(l:Look)=>{let t=rooms.get(l);if(!t){t=hallAtNight(undefined,l);rooms.set(l,t);bin.push(t)}return t}
 const white=(l:Look)=>looks[l].white??own.white
 const farRadius=far?.shadow.radius??1,axis=sunAxis(c)
 let now:Look|undefined,shown=0,lap:'front'|'back'|undefined,man=operators.front
 const unlit=new Map<T.Color,{name:string,by:number}>()
 // Paint that is not lit, and things that burn by themselves.
 const plain=()=>sc.traverse(o=>{const m=(o as T.Mesh).material as T.Material|undefined;if((m instanceof T.MeshBasicMaterial||m instanceof T.SpriteMaterial)&&!m.userData.emitter&&!m.userData.kept&&!unlit.has(m.color))unlit.set(m.color,{name:o.name,by:1})})
 const bright=(name:string,l:Look)=>looks[l].unlit[name]??1
 // Before the first picture web/daylit.ts still brings the exposure of the place into them.
 function to(l:Look){
  const r=looks[l],start=now===undefined,at=r.air?room(l):undefined
  plain();for(const [colour,q] of unlit){const by=bright(q.name,l)*white(l)/own.white;colour.multiplyScalar(by/q.by);q.by=by}
  now=l;info.hour=l==='honour'?honourHour:c.conditions?.hour??15
  // The prize-giving on a Saturday comes after a ride at eight: the clock goes on, never back.
  const clock=l==='honour'?max(honourHour,(c.conditions?.hour??15)+.7):info.hour as number;if(clock!==shown){shown=clock;sc.getObjectByName('Dial of the great clock')?.userData.show?.(clock)}
  for(const o of skies)o.visible=!r.air
  const left=r.air?l==='dusk'?.10:.004:1;for(const {u,was} of mirrors)for(const [k,v] of Object.entries(was))u[k].value=v*left
  heads[1].visible=r.lamps>0;glow.color.setRGB(17,16.7,15.8).multiplyScalar(r.lamps)
  sc.background=r.air?new T.Color(...r.pane.zenith).multiplyScalar(.8):own.back
  sun.intensity=r.key??own.sun;sun.color.copy(r.air&&!evening?new T.Color(1,.995,.98):own.tone);second.intensity=(r.key??0)*(r.second??0)
  if(probe&&own.sh)probe.sh.copy(at?diffuseProbe(at,1).sh:own.sh)
  if(at){sc.environment=at;info.hall=at}else{sc.environment=own.world;delete info.hall}
  info.ambient=at?.11*(r.hall?.sand??1):own.ambient;info.exposure=own.exposure;info.white=white(l);info.mood=l===first?own.mood:moodOfLook(l)
  sc.fog=r.air?new T.FogExp2(0x07080a,r.air):own.fog
  underRoof(r.air?0:undefined,r.air?1:seats);info.throws=r.throws??1;info.gleam=r.gleam??1;shade.overLamps.value=r.over??0;lap=undefined
  if(far){far.shadow.bias=own.bias;far.shadow.normalBias=own.offset}
  if(floor&&own.sand)l===first?floor.color.copy(own.sand):floor.color.setRGB(...sandAt(c))
  const takes=r.lampsShade??1
  if(r.air){
   // Ten lamps hang on each side, over a hundred metres, and whoever stands in the way of
   // one still has the others. So a shadow has no edge. A spot is one lamp, and has one.
   for(const [i,q] of [sun,second].entries()){q.shadow.radius=softRadius(l==='honour'?.035:lampShade[i],q.shadow.camera);q.shadow.intensity=takes}
   if(far){far.shadow.intensity=l==='honour'?0:.70;far.shadow.radius=highFrom+9;if(l==='honour')spotAt(far,0,0,operators.beam);else{far.intensity=0;far.color.setRGB(1,1,1)}}
  }else if(l==='grey'){
   // On a grey day the light still comes from above and a little from the side where the sun
   // stands behind the cloud, so a horse has a wide soft shadow, and the iron a breath of one.
   sun.intensity=1.25;sun.color.setRGB(1,1,.995);sun.shadow.radius=softRadius(.5,sun.shadow.camera);sun.shadow.intensity=.92;if(far){far.shadow.intensity=.20;far.intensity=0;far.color.setRGB(1,1,1)}
  }else{// So wide a lamp leaves no edge under a horse, only at the foot of what stands.
   sun.shadow.radius=softRadius(.10,sun.shadow.camera);sun.shadow.intensity=1;if(far){far.shadow.intensity=ribs;fieldAt(far,clearing.x,clearing.z,clearing.outside)}}
  if(!r.air&&far){const c=far.shadow.camera;far.shadow.radius=farRadius<highFrom?farRadius:highFrom+ribSoft*far.shadow.mapSize.x/(c.right-c.left)}
  second.shadow.autoUpdate=!!r.air;second.shadow.needsUpdate=true
  const p=r.pane
  u.key.value.copy(axis);u.sun.value.set(own.tone.r,own.tone.g,own.tone.b).multiplyScalar(own.sun*p.sun*(r.air?0:1));u.sky.value.set(...p.sky);u.zenith.value.set(...p.zenith);u.horizon.value.set(...p.horizon);u.west.value.set(...p.west);u.way.value.set(p.see,p.lamps,p.sand,r.air?1:0)
  // The pictures of the ground and of the walls that light the coat are taken again.
  if(!start)info.relit=(info.relit??0)+1
 }
 to(first)
 // Its blurred copies are made behind the loading screen, see web/view/warm.ts.
 info.nextEnvironment=room('honour')
 named.set(sc,(l,fresh)=>{l??=fresh?now!:first;if(l!==now||fresh){if(fresh){rooms.get(l)?.dispose();rooms.delete(l)}to(l)}})
 // The pair with the first place. The others came in for this and carry their number.
 let root:T.Object3D|undefined,guest:T.SkinnedMesh|undefined,seek=-1
 // The pair of the player on the lap of honour, and whether the second lamp has it.
 const toYou=new T.Vector3()
 const winner=(out:T.Vector3)=>{
  if(sc.children.length!==seek||root?.parent!==sc){seek=sc.children.length;root=sc.children.find(o=>o.name==='Placed 1');guest=root?.getObjectByName('Thalia') as T.SkinnedMesh|undefined}
  const bone=guest?.skeleton?.bones.find(b=>b.name==='Spine')
  if(bone)out.setFromMatrixPosition(bone.matrixWorld)
 }
 return {update:(s:Float32Array)=>{
  if(!looks[now!].air)return
  if(now!=='honour'){second.target.position.set(s[1]+5*sin(s[3]),0,-s[2]-5*cos(s[3]));second.position.copy(second.target.position).add(from);return}
  toWinner.set(s[1],1.2,-s[2]);toYou.copy(toWinner);winner(toWinner)
  const nose=(v:T.Vector3)=>(v.x*sin(s[3])-v.z*cos(s[3]))/hypot(v.x,v.z)
  if(!lap)man=nose(toFront.set(...operators.right).sub(toWinner))>nose(toBack.set(...operators.front).sub(toWinner))?operators.right:operators.front
  toFront.set(...man).sub(toYou);toBack.set(...operators.back).sub(toYou)
  // They stand still for the names and canter from the first picture of the lap on. The lamp
  // that he has in his face as he sets off is his until the end: they swap no lamps in between.
  if(!lap&&s[4]>1.5){lap=nose(toBack)>nose(toFront)?'back':'front';sun.intensity=lapLight.key;second.intensity=lapLight.second}
  const first=lap==='front'?toYou:toWinner,other=lap==='back'?toYou:toWinner
  toFront.set(...man).sub(first);toBack.set(...operators.back).sub(other)
  for(const [light,way,at] of [[sun,toFront,first],[second,toBack,other]] as const){light.target.position.set(at.x,0,at.z);light.position.copy(light.target.position).addScaledVector(way,44/way.length());light.target.updateMatrixWorld()}
  if(far)spotAt(far,first.x,first.z,lap?operators.lap:operators.beam,[other.x,other.z],!!lap)
 },dispose(){named.delete(sc);shade.overLamps.value=0;sc.remove(second,second.target,...heads);for(const o of bin)o.dispose();second.shadow.dispose()}}
}
