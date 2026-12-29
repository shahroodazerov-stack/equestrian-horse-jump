// What those who work at a ring hold: the rake one leans on, the camera with the long lens, the television camera on its legs and on the shoulder, the
// radio. Where a thing lies in the hands is worked out with the hands (crowd-tasks.ts), so each is built once and laid there at every picture. One draw.
// Forward along the thing, up, and to the right, in metres.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type {Guest} from './crowd-parties'
import type {Tool} from './crowd-tasks'
const {PI,sin,cos,hypot,floor}=Math
type V=readonly [number,number,number]
const black=0x15161a,coal=0x202227,rubber=0x0d0e10,steel=0xa9adb1,cream=0xd2cfc4,ash=0xa88152,glass=0x1b2536
export const kinds=['rake','rake2','short','long','legs','camera','shoulder','radio'] as const
type Kind=typeof kinds[number]
function shapes():Record<Kind,T.BufferGeometry>{
 let parts:T.BufferGeometry[]=[];const tone=new T.Color(),X=new T.Vector3(0,1,0)
 const add=(g:T.BufferGeometry,colour:number)=>{tone.setHex(colour);const h=g.index?g:mergeOne(g),n=h.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([tone.r,tone.g,tone.b],i*3);h.deleteAttribute('uv');h.setAttribute('color',new T.BufferAttribute(a,3));parts.push(h)}
 // Without shared corners a shape still needs a list of them beside the others.
 const mergeOne=(g:T.BufferGeometry)=>{const n=g.attributes.position.count;g.setIndex([...Array(n).keys()]);return g}
 const box=(colour:number,at:V,size:V,round=.006,turn=0)=>{const g=round?new RoundedBoxGeometry(...size,2,Math.min(round,Math.min(...size)*.45)):new T.BoxGeometry(...size);if(turn)g.rotateZ(turn);g.translate(...at);add(g,colour)}
 const rod=(colour:number,a:V,b:V,r:number,r2=r,n=10)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(X,d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);add(g,colour)}
 // Turned on a lathe along the lens: distance and radius, one after the other.
 const turned=(colour:number,line:readonly (readonly [number,number])[],y=0,z=0,n=22)=>{const g=new T.LatheGeometry(line.map(([x,r])=>new T.Vector2(r,x)),n);g.rotateZ(-PI/2);g.translate(0,y,z);add(g,colour)}
 const done=()=>{const g=mergeGeometries(parts)!;for(const p of parts)p.dispose();parts=[];return g}
 const rake=(handle:number,wide:number,teeth:number,head:number)=>{
  // `along` is the handle, the head lies across it at its lower end, the teeth down.
  rod(handle,[0,.02,0],[0,1.52,0],.0150,.0135,10);rod(rubber,[0,1.40,0],[0,1.53,0],.0165,.0155,10);rod(steel,[0,-.02,0],[0,.16,0],.0185,.0170,10)
  for(const s of [-1,1])rod(steel,[0,.13,0],[0,-.012,s*wide*.30],.0055,.0055,6)
  box(head,[0,-.022,0],[.018,.030,wide],.004);for(let i=0;i<teeth;i++){const z=((i+.5)/teeth-.5)*(wide-.03);rod(head,[.004,-.03,z],[.020,-.088,z],.0045,.0028,5)}
  return done()
 }
 const body=()=>{
  // A big single-lens body: the grip on the right with a second one below for upright pictures, the hump of the finder, the hood of the eyepiece.
  box(black,[0,-.004,0],[.062,.098,.142],.014);box(black,[.014,-.006,.062],[.070,.096,.030],.014);box(coal,[-.004,-.070,.004],[.056,.036,.146],.012)
  box(black,[-.002,.050,-.006],[.066,.036,.058],.012);box(rubber,[-.040,.048,-.006],[.020,.028,.040],.008);box(glass,[-.0335,-.004,-.006],[.003,.052,.078],0);box(coal,[.002,.046,.052],[.030,.014,.034],.004);rod(steel,[.010,.052,.060],[.010,.060,.060],.008,.008,10)
  // The strap hangs down in a bow.
  for(let i=0;i<9;i++){const p=(k:number):V=>{const u=k/9;return [-.02-.05*sin(PI*u),.022-.20*sin(PI*u)**.8,-.072+.150*u]};const a=p(i),b=p(i+1);rod(coal,a,b,.0065,.0065,4)}
 }
 const short=()=>{body();turned(black,[[.026,0],[.026,.036],[.050,.037],[.054,.041],[.108,.041],[.110,.0445],[.168,.0445],[.170,.041],[.210,.041],[.212,.043],[.236,.043]]);turned(rubber,[[.232,.0455],[.236,.049],[.312,.054],[.313,.051],[.240,.044]]);turned(glass,[[.244,0],[.240,.036]]);for(const x of [.126,.140,.154])turned(rubber,[[x,.0455],[x+.007,.0455]]);return done()}
 const long=()=>{body();turned(cream,[[.026,0],[.026,.037],[.060,.040],[.064,.050],[.150,.052],[.158,.060],[.200,.062],[.262,.073]]);turned(rubber,[[.092,.0515],[.092,.0545],[.140,.0545],[.140,.0515]]);turned(rubber,[[.204,.0635],[.204,.066],[.248,.0745],[.248,.071]]);turned(coal,[[.260,.0745],[.264,.079],[.392,.085],[.393,.081],[.270,.072]]);turned(glass,[[.276,0],[.270,.066]])
  box(cream,[.112,-.066,0],[.050,.030,.022],.005);box(cream,[.116,-.086,0],[.098,.014,.030],.005);return done()}
 // A television camera: the finder at the eye, below it the body and the big box of the lens with its hood, and two bars at the back to turn it by.
 const camera=()=>{
  const d=-.175
  box(coal,[-.03,d,0],[.34,.215,.150],.016);for(const x of [-.13,.06])box(black,[x,d+.118,0],[.028,.040,.030],.008);box(black,[-.03,d+.142,0],[.24,.024,.034],.010);box(black,[-.215,d-.012,0],[.070,.160,.112],.010);box(0x34373d,[-.03,d,.077],[.22,.120,.006],.002);box(0x34373d,[-.03,d,-.077],[.22,.120,.006],.002)
  for(const [x,y] of [[-.10,.02],[-.06,.02],[-.02,.02],[-.10,-.025],[-.06,-.025]])box(0x5a5e66,[x,d+y,-.081],[.018,.010,.004],0)
  box(coal,[.300,d-.004,0],[.330,.215,.205],.018);box(black,[.300,d+.030,.1045],[.190,.090,.006],.002);box(black,[.300,d+.030,-.1045],[.190,.090,.006],.002);box(rubber,[.500,d-.004,0],[.090,.235,.245],.006);box(glass,[.546,d-.004,0],[.003,.190,.200],0)
  box(coal,[-.105,.018,-.008],[.120,.120,.165],.012);box(rubber,[-.195,.018,-.008],[.085,.128,.175],.010);box(0x27405a,[-.238,.018,-.008],[.003,.090,.135],0)
  // The head of the tripod turns with it, and so do the two bars.
  const h=d-.155
  box(black,[.02,h,0],[.200,.090,.130],.018);box(steel,[.02,h+.040,0],[.24,.014,.090],.004);rod(coal,[.02,h,.066],[.02,h,.088],.036,.033,16)
  for(const s of [-1,1]){rod(coal,[-.02,h,s*.080],[-.04,h-.05,s*.150],.010);rod(coal,[-.03,h-.045,s*.146],[-.30,h-.245,s*.180],.010);rod(rubber,[-.10,h-.096,s*.158],[-.32,h-.260,s*.184],.016,.015)}
  return done()
 }
 const legs=()=>{
  // One metre high and stretched to where the camera is.
  rod(black,[0,.985,0],[0,1,0],.075,.070,18);box(coal,[0,.955,0],[.10,.06,.10],.014)
  for(let i=0;i<3;i++){const a=i*2*PI/3+.5,at=(r:number,y:number,o=0):V=>[cos(a)*r-sin(a)*o,y,sin(a)*r+cos(a)*o]
   for(const o of [-.022,.022]){rod(black,at(.055,.945,o),at(.27,.46,o),.0115,.0115,8);rod(steel,at(.17,.69,o*.6),at(.37,.22,o*.6),.0095,.0095,8)}
   rod(steel,at(.28,.43),at(.47,.004),.0095,.0095,8);box(rubber,at(.27,.455),[.05,.05,.05],.01);box(rubber,at(.37,.222),[.045,.045,.045],.01);rod(rubber,at(.47,.0),at(.475,.03),.026,.018,10);rod(coal,at(.40,.16),at(.03,.17),.0065,.0065,6)}
  return done()
 }
 const shoulder=()=>{
  box(coal,[-.02,.022,0],[.30,.175,.108],.014);box(rubber,[-.02,-.085,0],[.20,.045,.095],.016);box(black,[-.215,.020,0],[.095,.165,.110],.012);box(0x3a3d42,[-.275,.020,0],[.030,.130,.090],.008)
  for(const x of [-.10,.09])box(black,[x,.130,0],[.026,.060,.026],.008);box(black,[-.005,.160,0],[.240,.028,.030],.012);box(0x34373d,[-.02,.03,-.056],[.21,.110,.005],.002)
  // The lens with the drive at its side and the strap for the hand.
  turned(black,[[.13,0],[.13,.050],[.165,.052],[.168,.057],[.265,.057],[.268,.053],[.315,.055],[.318,.062],[.350,.064]]);for(const x of [.196,.216,.236,.288])turned(rubber,[[x,.0585],[x+.010,.0585]]);box(rubber,[.392,0,0],[.080,.112,.135],.008);box(glass,[.433,0,0],[.003,.090,.112],0);box(coal,[.220,-.006,.076],[.150,.085,.040],.014);box(rubber,[.220,-.006,.104],[.110,.060,.014],.006)
  // The finder before the eye, on its arm to the left, and the microphone in fur on the right.
  rod(coal,[.065,.112,.02],[.065,.112,-.13],.010);box(coal,[.065,.095,-.150],[.120,.058,.056],.012);rod(rubber,[.005,.092,-.150],[-.048,.088,-.150],.030,.036,14);rod(0x8f8c86,[.06,.118,.075],[.30,.112,.082],.034,.034,14);rod(0x8f8c86,[.30,.112,.082],[.325,.111,.083],.034,.012,14)
  return done()
 }
 // `along` is the aerial, `up` its face.
 const radio=()=>{box(black,[0,0,0],[.034,.118,.056],.008);box(rubber,[.0175,.010,0],[.003,.040,.040],.001);box(0x2c5b73,[.0185,.040,0],[.002,.014,.034],0);rod(rubber,[0,.055,.016],[0,.185,.016],.0062,.0045,8);rod(coal,[0,.055,-.012],[0,.071,-.012],.0075,.0075,10);return done()}
 return {rake:rake(ash,.76,16,steel),rake2:rake(steel,.62,13,0x31564a),short:short(),long:long(),legs:legs(),camera:camera(),shoulder:shoulder(),radio:radio()}
}
// Which of them somebody holds. A thing that lies across the hands stands on its own along the first axis.
const heldBy=(g:Guest):Kind|undefined=>{const q=g.phase*6.17%1;switch(g.does){case 'leans':case 'rakes':return q<.6?'rake':'rake2';case 'snaps':return q<.45?'long':'short';case 'low':return q<.75?'long':'short';case 'tripod':return 'camera';case 'shoulder':return 'shoulder';case 'radio':return 'radio'}}
export function tools(crew:readonly Guest[],of:(g:Guest,to:Tool)=>boolean){
 const hold=crew.map(g=>({g,kind:heldBy(g)})).filter((h):h is {g:Guest,kind:Kind}=>!!h.kind);if(!hold.length)return
 const all=shapes(),used=kinds.filter(k=>hold.some(h=>h.kind===k||k==='legs'&&h.kind==='camera')),count=hold.length+hold.filter(h=>h.kind==='camera').length
 const mesh=new T.BatchedMesh(count,used.reduce((n,k)=>n+all[k].attributes.position.count,0),used.reduce((n,k)=>n+all[k].index!.count,0),new T.MeshStandardMaterial({vertexColors:true,roughness:.52}))
 const id=Object.fromEntries(used.map(k=>[k,mesh.addGeometry(all[k])])) as Record<Kind,number>;for(const k of kinds)all[k].dispose()
 const rows=hold.map(h=>({...h,row:mesh.addInstance(id[h.kind]),stand:h.kind==='camera'?mesh.addInstance(id.legs):-1}))
 mesh.name='What they hold';mesh.castShadow=mesh.receiveShadow=mesh.userData.ownShade=true;mesh.frustumCulled=false
 // The shadow of a rake is a line of sand that is a little darker. From twenty-six metres nobody misses it, and a camera on its legs has eight thousand triangles.
 const cast=mesh.onBeforeShadow,back=mesh.onAfterShadow,away:number[]=[]
 mesh.onBeforeShadow=(...q)=>{const e=q[2].matrixWorld.elements,k=(q[2] as T.PerspectiveCamera).fov?Math.tan((q[2] as T.PerspectiveCamera).fov*Math.PI/360)/.364:1;away.length=0
  for(const {g,row,stand} of rows)if(Math.hypot(g.x-e[12],g.y-e[13],g.z-e[14])*k>26)for(const i of [row,stand])if(i>=0&&mesh.getVisibleAt(i)){mesh.setVisibleAt(i,false);away.push(i)}
  cast.apply(mesh,q)}
 mesh.onAfterShadow=(...q)=>{for(const i of away)mesh.setVisibleAt(i,true);back.apply(mesh,q)}
 const to:Tool={at:[0,0,0],along:[1,0,0],up:[0,1,0]},m=new T.Matrix4(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3()
 return {mesh,move(){
  for(const {g,kind,row,stand} of rows){
   const there=of(g,to);mesh.setVisibleAt(row,there);if(stand>=0)mesh.setVisibleAt(stand,there);if(!there)continue
   const pole=kind==='rake'||kind==='rake2'||kind==='radio'
   // Along the thing, and its upper side as nearly as it goes.
   if(pole){y.fromArray(to.along).normalize();const a=kind==='radio'?x.fromArray(to.up):z.fromArray(to.up);a.addScaledVector(y,-a.dot(y)).normalize();if(kind==='radio')z.crossVectors(x,y);else x.crossVectors(y,z)}
   else{x.fromArray(to.along).normalize();y.fromArray(to.up);y.addScaledVector(x,-y.dot(x)).normalize();z.crossVectors(x,y)}
   m.makeBasis(x,y,z).setPosition(...to.at);mesh.setMatrixAt(row,m)
   if(stand>=0){const h=to.at[1]-.37-g.y,a=g.phase*9;m.makeRotationY(a).scale(x.set(1,h,1)).setPosition(to.at[0],g.y,to.at[2]);mesh.setMatrixAt(stand,m)}
  }
 }}
}
