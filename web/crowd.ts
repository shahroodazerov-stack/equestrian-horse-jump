// The public, photographers and officials. Each person is a card with
// pictures of a dressed figure from several sides, lit by the scene. Two
// neighbouring views blend as the camera travels past. The atlases are
// made in tools/assets/people/crowd.py.
import * as T from 'three'
import type {Course} from '../content/courses'

export type Person={x:number,y:number,z:number,yaw:number,size:number,phase:number,shade:number,
 // Seated or standing, and an optional fixed member of the cast.
 stand?:boolean,who?:number,follow?:number,
 // Clothes in other colours, for a fixed member who plays many people.
 dyed?:boolean}
// Everyone placed while a venue is being built.
export const roster:Person[]=[]
// Put someone in the frame of an object that may itself be nested.
export function attend(o:T.Object3D,at:T.Vector3,yaw:number,more:Partial<Person>={}){
 o.updateWorldMatrix(true,false)
 const p=at.clone().applyMatrix4(o.matrixWorld),f=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)).transformDirection(o.matrixWorld)
 roster.push({x:p.x,y:p.y,z:p.z,yaw:Math.atan2(f.x,f.z),size:1,phase:0,shade:1,...more})
}
type Sheet={colour:T.Texture,relief:T.Texture}
const sheets=new Map<'seated'|'standing',Sheet>()
let pending:Promise<void>|undefined
const picture=async(url:string,srgb:boolean)=>{
 const img=new Image();img.src=url;await img.decode()
 const t=new T.Texture(img);t.anisotropy=4;t.needsUpdate=true;if(srgb)t.colorSpace=T.SRGBColorSpace
 return t
}
export function loadCrowd(){
 return pending??=Promise.all((['seated','standing'] as const).map(async kind=>{
  const [colour,relief]=await Promise.all([picture(`./crowd/${kind}.webp`,true),picture(`./crowd/${kind}-relief.webp`,false)])
  sheets.set(kind,{colour,relief})
 })).then(()=>{})
}
export const standees=()=>sheets.get('standing')?.colour
// Members of the cast with a part to play.
export const cast={seated:36,flags:[36,37,38,39],guests:16,country:[0,1,2,3,4,5,9,10,11,12,13,14],wave:[16,17],cheer:[18,19,20],lens:[21,22,23],steward:[24,25,26],crew:[27,28],official:[29,30,31]}
const shapes={
 seated:{cell:[146/4096,204/4096],metres:[146/134,204/134],foot:.025,push:.24},
 standing:{cell:[128/2048,256/4096],metres:[128/131,256/131],foot:.02,push:.05}
}
export type Live={competitor:{value:T.Vector4},applause:{value:number},fall:{value:T.Vector4},joy:{value:T.Vector4}}
const common=`
 attribute vec4 place;attribute vec4 trait;attribute vec3 cloth;
 uniform vec4 competitor;uniform float applause;uniform vec4 fall,joy;
 varying vec4 frame;varying vec3 wash;varying vec3 across,ahead;varying float swap;
 // Hands go up for a fence jumped clear, soonest and most of all beside it.
 float delight(vec3 at,float phase){
  float d=distance(joy.xy,vec2(at.x,-at.z)),t=joy.z-.10-d*.006-.45*fract(phase*3.7);
  return step(fract(phase*7.13),.92*exp(-d*d/2600.)+.10)*step(0.,t)*step(t,1.25+1.1*fract(phase*5.3));
 }
 // After a clear round the stands leap up, and a wave runs once round the ring.
 float leap(vec3 at,float phase){
  float t=applause-.35-.7*fract(phase*1.9);if(joy.w<.5||t<=0.)return 0.;
  float hop=step(fract(phase*4.7),.55)*abs(sin(t*(7.+2.*fract(phase*2.3))))*.17*(1.-smoothstep(2.2,4.4,t));
  float turn=fract(atan(at.z,at.x)/6.2831853+.25),lap=(applause-3.4)/4.2;float w=(lap-turn)*9.;
  return hop+.30*step(0.,w)*step(w,1.)*sin(3.14159*clamp(w,0.,1.));
 }
 float reaction(float age,float metres,float phase){
  float t=age-.124-metres*.0073-.154*(.5+.5*sin(phase*4.));
  if(t<=0.||t>=1.76)return 0.;
  float k=clamp((1.76-t)/1.3,0.,1.);
  return (.62+.38*cos(7.*phase))/(1.+(metres/37.)*(metres/37.))*clamp(t/.19,0.,1.)*k*k;
 }`
function cards(kind:'seated'|'standing',list:Person[],live:Live,low:boolean){
 const sheet=sheets.get(kind)!,shape=shapes[kind],seated=kind==='seated'
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
 g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2])
 const place=new Float32Array(list.length*4),trait=new Float32Array(list.length*4),cloth=new Float32Array(list.length*3)
 const n=seated?cast.seated:cast.guests,tone=new T.Color(),box=new T.Box3(),at=new T.Vector3()
 let last=-1
 list.forEach((p,i)=>{
  let who=p.who??Math.floor(((p.phase*17.37)%1+1)%1*n)
  // No one sits beside their double.
  if(p.who===undefined&&who===last)who=(who+7)%n
  last=who
  place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([who,p.phase,p.size*(!seated&&who>=16&&who<21?131/112:1),p.follow??1],i*4)
  const h=(p.phase*5.31)%1,v=.80+.42*((p.phase*9.73)%1)
  tone.setRGB(1,1,1);if((p.who===undefined||p.dyed)&&h>.42)tone.setHSL((h*7.7)%1,.42,.62).multiplyScalar(1.35)
  cloth.set([tone.r*v,tone.g*v,tone.b*v].map(c=>c),i*3)
  g.userData.shade??=new Float32Array(list.length);g.userData.shade[i]=p.shade
  box.expandByPoint(at.set(p.x,p.y,p.z))
 })
 g.setAttribute('place',new T.InstancedBufferAttribute(place,4))
 g.setAttribute('trait',new T.InstancedBufferAttribute(trait,4))
 g.setAttribute('cloth',new T.InstancedBufferAttribute(cloth,3))
 g.setAttribute('shade',new T.InstancedBufferAttribute(g.userData.shade??new Float32Array(0),1));delete g.userData.shade
 g.instanceCount=list.length
 box.expandByScalar(2.2);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=low?new T.MeshLambertMaterial({color:0xffffff}):new T.MeshStandardMaterial({color:0xffffff,roughness:.82})
 m.side=T.DoubleSide
 const views=seated?`
   float turn=clamp((a/.50615+2.),0.,4.);float i0=min(3.,floor(turn)),i1=i0+1.,w=turn-i0;
   float who=trait.x,first=who<35.5?who*15.:540.+(who-36.)*5.;
   // Two pictures of a clap alternate while the round is being applauded.
   float keen=step(fract(trait.y*3.17),.86)*smoothstep(0.,.5,applause-.2-1.1*fract(trait.y*1.7))*(1.-smoothstep(5.,9.,applause-3.*fract(trait.y)));
   keen=max(keen,delight(place.xyz,trait.y));
   if(keen>.5&&who<35.5)first+=5.+5.*step(.5,fract(competitor.y*(3.1+1.2*fract(trait.y*2.3))+trait.y));
   vec2 cells=vec2(28.,20.);`:`
   float turn=mod(a/.785398+8.,8.);float i0=floor(turn),i1=mod(i0+1.,8.),w=turn-i0;
   float first=trait.x*8.;vec2 cells=vec2(16.,16.);`
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{competitor:live.competitor,applause:live.applause,fall:live.fall,joy:live.joy,people:{value:sheet.colour},relief:{value:sheet.relief}})
  shader.vertexShader='attribute float shade;varying float lit;varying vec4 cellAt;'+common+'\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`
    vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x);
    vec3 eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);
    vec2 horse=competitor.xz-place.xz;float gap=length(horse);
    // Heads and shoulders come round after the horse.
    float seen=atan(dot(horse,right.xz),dot(horse,facing.xz));
    float follow=clamp(seen,-1.2,1.2)*${seated?'.30':'.75'}*trait.w*(.55+.45*sin(trait.y*5.))*smoothstep(110.,25.,gap)+.05*sin(competitor.y*.7+trait.y*9.);
    float a=atan(dot(eye,right),dot(eye,facing))-follow;a=mod(a+3.14159265,6.2831853)-3.14159265;
    across=normalize(cross(vec3(0.,1.,0.),eye));ahead=eye;
    ${views}
    float even=smoothstep(.22,.78,w);swap=even;
    float k0=first+i0,k1=first+i1;vec2 cell=vec2(${shape.cell});
    cellAt=vec4(vec2(mod(k0,cells.x),floor(k0/cells.x))*cell,vec2(mod(k1,cells.x),floor(k1/cells.x))*cell);
    wash=cloth;lit=shade;
    vec3 objectNormal=eye;`)
   .replace('#include <begin_vertex>',`
    vec2 card=vec2(position.x,position.y);
    float lean=reaction(fall.z,distance(fall.xy,vec2(place.x,-place.z)),trait.y)*fall.w;
    float breath=sin(competitor.y*(1.1+.5*fract(trait.y*2.))+trait.y*7.);
    float up_=leap(place.xyz,trait.y)+.07*delight(place.xyz,trait.y)*abs(sin(competitor.y*9.+trait.y*5.));
    ${seated?`// Six in ten are on their feet for a clear round, a few at a time.
    {float t_=applause-.25-1.3*fract(trait.y*2.9);up_+=step(.5,joy.w)*step(fract(trait.y*5.7),.62)*.36*smoothstep(0.,.38,t_)*(1.-smoothstep(6.2,7.2,t_));}`:''}
    float upper=smoothstep(${seated?'.42,1.':'.50,1.'},card.y);
    vec3 transformed=place.xyz+eye*${shape.push.toFixed(3)}+across*(card.x*${shape.metres[0].toFixed(4)}*trait.z+upper*.006*breath)
     +vec3(0.,(card.y*${shape.metres[1].toFixed(4)}-${shape.foot})*trait.z+upper*.004*breath+up_,0.)+facing*(upper*.15*lean)-vec3(0.,upper*.035*lean,0.);
    frame=vec4(cellAt.xy+vec2(uv.x,1.-uv.y)*cell,cellAt.zw+vec2(uv.x,1.-uv.y)*cell);`)
  shader.fragmentShader='uniform sampler2D people,relief;varying float lit;varying vec4 frame;varying vec3 wash;varying vec3 across,ahead;varying float swap;vec3 form;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    vec4 c0=texture2D(people,vec2(frame.x,1.-frame.y)),c1=texture2D(people,vec2(frame.z,1.-frame.w));
    float solid=mix(c0.a,c1.a,swap);
    float edge=clamp((solid-.5)/max(fwidth(solid),.08)+.5,0.,1.);if(edge<.5)discard;
    float t0=(1.-swap)*(c0.a+1e-3),t1=swap*(c1.a+1e-3);float share=t1/(t0+t1);
    vec3 r_=mix(texture2D(relief,vec2(frame.x,1.-frame.y)).rgb,texture2D(relief,vec2(frame.z,1.-frame.w)).rgb,share);
    form=vec3(r_.xy*2.-1.,0.);form.z=sqrt(max(.05,1.-dot(form.xy,form.xy)));
    diffuseColor.rgb=mix(c0.rgb,c1.rgb,share)*mix(vec3(1.),wash,r_.z)*lit;`)
   .replace('#include <normal_fragment_maps>',`
    normal=normalize((viewMatrix*vec4(normalize(across*form.x+vec3(0.,form.y,0.)+ahead*form.z),0.)).xyz);`)
  if(low)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_fragment>','#include <lights_lambert_fragment>')
 }
 m.customProgramCacheKey=()=>'crowd-'+kind+low
 const mesh=new T.Mesh(g,m);mesh.name=seated?'Seated public':'Standing public';mesh.userData.patrons=list.length;mesh.frustumCulled=true
 // The cards already hold world coordinates.
 mesh.matrixAutoUpdate=false
 return mesh
}
// The picture seen from the sun, laid along the ground.
function shadows(list:Person[],sun:T.Vector3,strength:number){
 const sheet=sheets.get('standing')!,shape=shapes.standing
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.x,p.y,p.z,p.yaw])),4))
 g.setAttribute('who',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.who??Math.floor(((p.phase*17.37)%1+1)%1*cast.guests),p.size])),2))
 g.instanceCount=list.length
 const flat=Math.hypot(sun.x,sun.z)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,
  uniforms:{people:{value:sheet.colour},axis:{value:new T.Vector3(sun.x/flat,Math.min(5,flat/Math.max(.05,sun.y)),sun.z/flat)},strength:{value:strength}},
  vertexShader:`attribute vec4 place;attribute vec2 who;uniform vec3 axis;varying vec2 at;varying float far;
   void main(){vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x),s=vec3(axis.x,0.,axis.z);
    float turn=mod(floor(atan(dot(s,right),dot(s,facing))/.785398+8.5),8.),k=who.x*8.+turn;
    at=(vec2(mod(k,16.),floor(k/16.))+vec2(uv.x,1.-uv.y))*vec2(${shape.cell});far=position.y;
    vec3 x=normalize(cross(vec3(0.,1.,0.),s));
    vec3 p=place.xyz+x*position.x*${shape.metres[0].toFixed(4)}*who.y-s*(position.y*${shape.metres[1].toFixed(4)}*axis.y-.05)*who.y+vec3(0.,.012,0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D people;uniform float strength;varying vec2 at;varying float far;
   void main(){float a=texture2D(people,vec2(at.x,1.-at.y),1.+2.*far).a;gl_FragColor=vec4(.012,.014,.02,strength*a*(1.-.35*far));}`})
 m.userData.emitter=true
 const mesh=new T.Mesh(g,m);mesh.name='Public shadows';mesh.frustumCulled=false;mesh.renderOrder=1
 return mesh
}
// A few people who leave their place. Write to `place` and mark it for upload.
export function walkers(sc:T.Object3D,list:Person[],low:boolean){
 const mesh=cards('standing',list,{competitor:{value:new T.Vector4()},applause:{value:0},fall:{value:new T.Vector4(0,0,-1,0)},joy:{value:new T.Vector4(0,0,-1,0)}},low)
 mesh.name='Ring crew';mesh.frustumCulled=false;sc.add(mesh)
 return mesh.geometry.getAttribute('place') as T.InstancedBufferAttribute
}
// What there is to cheer for: the last fence jumped clear and how long ago,
// and whether everything is still standing. Reads the ride, never feeds back.
export function applaud(course:Course){
 let next=-1,at=-Infinity,fence=-1
 return (s:Float32Array)=>{
  const clear=!Array.from(s.subarray(64,64+course.g.length)).some(Boolean)
  if(s[0]<at){fence=-1;at=-Infinity}
  if(s[24]!==next){if(s[24]===next+1&&next>=0&&!s[64+next]){fence=next;at=s[0]}next=s[24]}
  if(fence>=0&&s[64+fence])fence=-1
  return {fence,age:(s[0]-at)/120,clear}
 }
}
export function crowd(sc:T.Scene,people:Person[],course:Course|undefined,low:boolean,sun?:T.Vector3,strength=.62){
 // Light bounced off the floodlit ring reaches faces the masts miss.
 if(course?.night)for(const p of people)p.shade*=1.5
 const live:Live={competitor:{value:new T.Vector4()},applause:{value:0},fall:{value:new T.Vector4(0,0,-1,0)},joy:{value:new T.Vector4(0,0,-1,0)}}
 const seated=people.filter(p=>!p.stand),standing=people.filter(p=>p.stand)
 if(seated.length)sc.add(cards('seated',seated,live,low))
 if(standing.length){
  sc.add(cards('standing',standing,live,low))
  if(sun&&sun.y>.04&&strength>0)sc.add(shadows(standing.filter(p=>p.shade>.7),sun,strength))
 }
 const watch=course&&course.mode!==1?applaud(course):undefined
 return (s:Float32Array,touchdown=Infinity)=>{
  if(watch){const {fence,age,clear}=watch(s);if(fence<0)live.joy.value.set(0,0,-1,clear?1:0);else live.joy.value.set(course!.g[fence].p[0],course!.g[fence].p[1],age,clear?1:0)}
  live.competitor.value.set(s[1],s[0]/120,-s[2],0)
  if(!course)return
  live.applause.value=(course.mode===0||course.mode===3)&&s[19]<0&&s[24]===course.g.length-1&&Number.isFinite(touchdown)?touchdown:0
  let age=Infinity,rail=-1
  if(course.mode!==1)for(let i=0;i<course.g.length;i++){
   const tick=Math.abs(s[64+i]),d=(s[0]-tick)/120
   if(tick&&d>=0&&d<age&&d<3.25){rail=i;age=d}
  }
  if(rail<0)live.fall.value.set(0,0,-1,0)
  else live.fall.value.set(course.g[rail].p[0],course.g[rail].p[1],age,1)
 }
}
