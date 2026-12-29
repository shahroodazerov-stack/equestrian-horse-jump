// The public, photographers and officials. Each person is a card with
// pictures of a dressed figure from several sides, lit by the scene. Two
// neighbouring views blend as the camera travels past. The atlases are
// made in tools/assets/people/crowd.py.
import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'
import {floorOf,inside} from '../content/small'
import {prams} from './people/crowd-pram'
import {baredOf,girthGL,trousersGL,trousersOf} from './people/crowd-bodies'
import {crowdLight,crowdLit,openness,shadeOf,shadowOf,ringLight,toneOf} from './people/crowd-light'
import {spotFor,spotOf} from './light/places'
import {floods} from './light/floods'
import {figures,hasFigure,loadFigures,pairOf} from './people/crowd-figures'
import {feel,gather,sitsUp} from './people/crowd-mood'
import {fieldPeople,offTheTrack} from './people/crowd-field'
import {galleryPeople} from './people/crowd-gallery'
import {fieldThings} from './people/crowd-things'
import {posted} from './people/crowd-posts'
import {tools} from './people/crowd-tools'
import type {Does} from './people/crowd-tasks'
import {onTheirFeet,solids} from './people/crowd-ground'
import {heightOn} from './wild-relief'
import {answerOf,cardRise,frontRow,headsHeld,headsNear,lastsFor,risen,standsUp,staysUp,stayUp} from './people/crowd-acting'
import {near} from './people/crowd-near'
import {neckAt,necks} from './people/crowd-necks'
import {fidgetGL,fidgets} from './people/crowd-restless'
import {alike,myLike,restCode,restGL,seatFirst} from './people/crowd-rest'
import {seatHigh} from './people/on-grass'
import {picture} from './view/textures'
import {atTheOwnersRail,atWork,kit,promoted} from './people/crowd-jobs'
import {meanCloth,weave} from './people/crowd-cloth'
import {dressOf,hemmed,hotLegs,indoors,placeOf} from './people/crowd-wardrobe'
import {maneOf,paleHeads} from './people/crowd-heads'
import {waiterOf} from './people/crowd-loge'
import {isAtWork,ringsideOf} from './people/crowd-ringside'
import {ringCrew,type Round} from './people/crowd-crew'
import {backs} from './show/foreground'
import {inTheWay} from './people/crowd-way-in'
import {crewColour,crewShirt,crewWho,inLane,inWay,passing,pressPlaces,starsAt,uniform,uniformed} from './people/crowd-lane'
import {isStar} from './people/cast'
import {rain,rainGL,rainOn,showerOf} from './people/crowd-rain'
import {hats} from './people/crowd-hats'
import {loosen,manes} from './people/crowd-manes'
import type {ScanName,Wear} from './people/crowd-scans'
import {closed,skyKind} from './light/skies'
import {linen} from './people/crowd-linen'
import {recast} from './people/crowd-faces'
import {seatPublic} from './people/crowd-public'
import {castPosed,posedPeople} from './people/posed'
import {crush,emptySeats,invite,pairFrom,type Guest} from './people/crowd-parties'
import {comers,leftOnSeats} from './people/crowd-ways'

export type Person={x:number,y:number,z:number,yaw:number,size:number,phase:number,shade:number,
 // Seated or standing, and an optional fixed member of the cast.
 stand?:boolean,who?:number,follow?:number,
 // Clothes in other colours, for a fixed member who plays many people.
 dyed?:boolean,
 // A guest of the boxes, who has dressed for it, or whoever serves there.
 role?:Role,watches?:Watcher,
 // Sits on the ground (web/people/on-grass.ts), and how far that falls on a metre before the feet.
 lawn?:number,
 // Somebody who was scanned from life (web/people/crowd-scans.ts), by name: what they do, wear and carry, the colour
 // of the shirt and of the trousers, and those of a cap. Without a colour the clothes are their own.
 scan?:ScanName,does?:Does,job?:string,wears?:Wear[],hat?:[number,number],top?:number,legs?:number}
// The veterans are the old soldiers of the Royal Hospital in Chelsea, in scarlet.
export type Role='loge'|'waiter'|'crew'|'lens'|'staff'|'tv'|'veteran'
// Whoever has come to the board of a ring without a seat: with both arms on it, or behind them and looking between two heads.
export type Watcher='leans'|'peers'
// Everyone placed while a venue is being built.
export const roster:Person[]=[]
// Put someone in the frame of an object that may itself be nested.
export function attend(o:T.Object3D,at:T.Vector3,yaw:number,more:Partial<Person>={}){
 o.updateWorldMatrix(true,false)
 const p=at.clone().applyMatrix4(o.matrixWorld),f=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)).transformDirection(o.matrixWorld)
 roster.push({x:p.x,y:p.y,z:p.z,yaw:Math.atan2(f.x,f.z),size:1,phase:0,shade:1,...more})
}
// Where the head parts from the shoulders in every picture.
let parting:T.DataTexture|undefined
function neckTable(){
 if(parting)return parting
 const raw=atob(necks),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),whole=new Int16Array(bytes.buffer),n=whole.length/3,data=new Float32Array(64*Math.ceil(n/64)*4)
 for(let i=0;i<n;i++)for(let k=0;k<3;k++)data[i*4+k]=whole[i*3+k]/8192
 parting=new T.DataTexture(data,64,data.length/256,T.RGBAFormat,T.FloatType);parting.needsUpdate=true
 return parting
}
type Sheet={colour:T.Texture,relief:T.Texture}
type Kind='seated'|'standing'|'rail'
const sheets=new Map<Kind|'upright',Sheet>()
let pending:Promise<void>|undefined,sitting:Promise<void>|undefined
// Everybody: `standing` alone is enough where nobody sits and nobody leans on a rail.
export const loadCrowd=()=>Promise.all([loadStanding(),loadSeated()]).then(()=>{})
const cards_=(kinds:readonly (Kind|'upright')[])=>kinds.map(async kind=>{
 // The cards of the seats were drawn for guests in front of the lens. Those are figures now, and the others are half
 // as tall. Below sixty points for a metre a card has no face any more, so Performance gets as much as that too.
 const [colour,relief]=await Promise.all([picture('crowd/'+kind,{srgb:true,anisotropy:4,...(kind==='seated'?{side:4096,least:4096}:{least:2048})}),picture('crowd/'+kind+'-relief',{anisotropy:4,least:kind==='seated'?2048:0})])
 sheets.set(kind,{colour,relief})
})
export const loadStanding=()=>pending??=Promise.all([...cards_(['standing','upright']),loadFigures()]).then(()=>{},e=>{pending=undefined;throw e})
export const loadSeated=()=>sitting??=Promise.all(cards_(['seated','rail'])).then(()=>{},e=>{sitting=undefined;throw e})
export const standees=()=>sheets.get('standing')?.colour
// Members of the cast with a part to play.
export const cast={seated:28,flags:[28,29,30],guests:16,country:[0,1,3,4,5,7,8,10,12,13,1,3],wave:[16,17],cheer:[18,19,20],lens:[21,22,23],steward:[24,25,26],crew:[27,28],official:[29,30,31]}
// A picture of someone on their feet covers more metres in the same cell.
const shapes={
 seated:{cell:[128/4096,176/8192],columns:32,metres:[128/118,176/118],foot:0,push:.24,tall:[128/81,176/81]},
 standing:{cell:[128/2048,256/4096],columns:16,metres:[128/131,256/131],foot:.02,push:.05,tall:[0,0]},
 rail:{cell:[128/2048,256/4096],columns:16,metres:[128/131,256/131],foot:.02,push:.05,tall:[0,0]}
}
// Whoever stands claps from pictures of their own, half as large: hands apart, together, and up. First come
// those at the rail, then the guests who stand (`applause` in crowd.py).
const onFeet={cell:[64/2048,88/2048],columns:32,metres:[64/40.5,88/40.5],of:{standing:(who:string)=>`(${who}<15.5?${who}+32.:-1.)`,rail:(who:string)=>who}}
// Waving arms and two people in one cell were pictured from further away.
const scaleOf=(p:Guest)=>p.size*(p.sheet==='standing'&&p.who!>=16&&p.who!<21||p.sheet==='rail'&&p.who!>=pairFrom?131/112:1)
const calm=()=>({fidgets:{value:fidgets()},ride:{value:new T.Vector4(0,0,0,99)},waves:{value:new T.Vector4()},mood:{value:new T.Vector4()},gasp:{value:new T.Vector4(0,0,-1,0)},groan:{value:new T.Vector4(0,0,-1,0)},relief:{value:new T.Vector4(0,0,-1,0)},stir:{value:new T.Vector4(0,0,-1,0)},clap:{value:new T.Vector4(0,0,-1,0)},fall:{value:new T.Vector4(0,0,-1,0)},wide:{value:1},ola:{value:-1},ebbing:{value:1},turns:{value:0},bared:{value:0},raised:{value:0},cooled:{value:0},browns:{value:0},goes:{value:new T.Vector3(0,0,-1)},given:{value:new T.Vector4()},cares:{value:new T.Vector4(.2,.78,gather,0)},board:{value:new T.Vector4()},seatGlow:{value:new T.Vector3()},ringGlow:{value:new T.Vector3()},beamed:{value:1},ringed:{value:1},opened:{value:0},bounced:{value:0},lidded:{value:0},nearTo:{value:new T.Vector4(0,1e9,0,1)},nearEdge:{value:new T.Vector2(0,1)},grain:{value:0}})
export type Live=ReturnType<typeof calm>
const common=(kind:Kind)=>`
 attribute vec4 place;  // where, and which way they face
 attribute vec4 trait;  // figure, phase, height (less than nothing for the mirror image), attention
 attribute vec4 lit;    // venue light, sky above, neighbours, lean to one side
 #define CELL vec2(${shapes[kind].cell})
 vec2 cellOf(float k){return vec2(mod(k,${shapes[kind].columns}.),floor(k/${shapes[kind].columns}.))*CELL;}`
// What each person does now. One picture for each: watch, clap, clap, take it
// badly, stand and cheer. Nobody starts on the same beat.
const acting=`
 uniform vec4 ride,mood,gasp,groan,relief,stir,clap,fall,given,board,waves;uniform vec4 cares;uniform float wide,ola,ebbing,turns,browns,bared,raised,cooled;float hands_=0.;uniform vec3 goes; // where all look, time, and since when somebody comes in; hush, breath, roar, polite; where, how long ago, how much; who claps and gets up for a welcome or a prize, since the winner has a name, and the claps since all clap as one; the board; what is at stake, how many clap for a rail, how long it takes until all are up, and how long before the name it begins; which way he rides on the lap of honour, and since when they sit again
 float since(vec4 e,float slow){return e.z-.10-distance(e.xy,place.xz)*.005-slow*fract(trait.y*3.3);}
 float close_(vec4 e,float reach){vec2 d=(e.xy-place.xz)/reach;return e.w*exp(-dot(d,d));}
 // They notice one after the other who comes in, and answer him on the lap of honour: see notices, hails, raises and seatedAgain in crowd-acting.ts.
 float notices(){return smoothstep(0.,.55,ride.w-.15-1.1*fract(trait.y*6.91)-.006*distance(ride.xz,place.xz));}
 // At a rope in the country the whole person turns after the horse: swings in crowd-acting.ts.
 float swings(float seen,float gap){return turns*clamp(seen,-1.5,1.5)*(1.-smoothstep(2.1,2.9,abs(seen)))*(.42+.40*fract(trait.y*3.37))*smoothstep(70.,28.,gap)*notices();}
 float hails(){
  vec2 way=place.xz-waves.xy;float far=length(way),ahead=dot(way,goes.xy),aside=abs(way.x*goes.y-way.y*goes.x),q=fract(trait.y*2.93),r=fract(trait.y*8.3),t=waves.z-.15-.35*q;
  float passes=step(r,.88)*smoothstep(0.,4.,14.-5.*q-ahead)*smoothstep(0.,4.,ahead+6.+5.*q)*smoothstep(0.,8.,30.-8.*q-aside);
  return waves.w*max(.5*passes,step(0.,t)*smoothstep(0.,7.,14.+32.*t-far)*smoothstep(0.,.9,4.-.5*q-waves.z)*smoothstep(0.,8.,84.-44.*r-far)*smoothstep(0.,5.,ahead+12.+6.*q));
 }
 float raises(float hail){return fract(trait.y*6.3)<.3?smoothstep(0.,.5,hail):smoothstep(.5,1.,hail);}
 float seatedAgain(){return goes.z<0.||fract(trait.y*5.31)<${stayUp.toFixed(2)}?1.:1.-smoothstep(0.,.9,goes.z-.3-1.7*fract(trait.y*2.93));}
 // Who has the hands together on their feet, from the picture of somebody like them (alike in crowd-rest.ts).
 float likeOf(float who){return ${Object.entries(alike).map(([a,b])=>`who==${a}.?${b}.:`).join('')}who;}
 // They get up for the winner, and raise their arms at the name: getsUp and hurrah in crowd-acting.ts.
 float getsUp(float b){return step(b,given.y)*smoothstep(0.,1.1,given.z+cares.w-cares.z*sqrt(b));}
 float hurrah(){float u=given.z-.15-.7*fract(trait.y*2.93);return given.y>0.&&given.x>.01?smoothstep(0.,.35,u)*(1.-smoothstep(0.,.6,u-1.1-1.5*fract(trait.y*7.13))):0.;}
 float act(float front,out float up,out float rise){
  float a=fract(trait.y*7.13),b=fract(trait.y*5.31),c=fract(trait.y*2.93),beat=1.+step(.5,given.w>1.+2.*c?fract(given.w-.35+.09*(b-.5)):fract(ride.y*(2.7+1.3*b)+trait.y)),pose=0.,keeps=1.;up=rise=0.;
  // One half of the pictures on their feet has the arms up and the other the hands together. Those with
  // the arms up show it when there is something to raise them for, and then have the hands of their like.
  // 5 is 4 with the arms up, and hands_ 1 when it is the other half with the hands together.
  bool odd=mod(trait.x,2.)>.5,both=odd||likeOf(trait.x)!=trait.x;hands_=0.;
  if(given.x>0.){if(given.x>a+.035&&notices()>.5)pose=beat;float hail=waves.w>0.?hails()*keeps:0.,stays=getsUp(b)*seatedAgain(),arms=max(raises(hail),hurrah()*stays),own=both?max(stays,smoothstep(0.,.5,hail)):arms;
   if(own>.01){pose=arms>.3?5.:4.;hands_=odd?0.:5.-pose;up=own*(1.+.02*step(1.,given.w)*abs(sin(3.14159*given.w))+.07*arms*step(c,.5)*abs(sin(ride.y*(5.2+1.2*a)+trait.y)));}}
  // The wave on the lap of honour: see inTheWave in crowd-mood.ts.
  if(ola>=0.){float d=fract(ola-atan(place.z,place.x)*.15915494+.016*(c-.5)),w=smoothstep(0.,.024,d)*(1.-smoothstep(.052,.086,d));if(w>.02){pose=5.;hands_=0.;up=max(up,w);}}
  float t=since(relief,.4);if(t>0.&&t<.7+.9*b&&a<.30*close_(relief,17.))pose=beat;
  if(stir.w>0.){t=since(stir,.35)-.15;if(t>.08&&t<1.0+1.3*b&&a+.035<stir.w&&ebbing>.36)pose=beat;
   // Those beside it spring up: springs and sprung in crowd-acting.ts.
   if(b<min(.7,2.2*close_(stir,22.))){float v=keeps*smoothstep(0.,.77,ebbing)*smoothstep(0.,.65,t-.05-.30*c)*(1.-smoothstep(0.,.75,t-1.30-.80*c));if(v>.01){pose=5.;hands_=0.;up=v*(1.+.05*abs(sin(t*6.)));}}} // a fence that counts has stayed up, and w is how many clap for it
  t=clap.z-.30-distance(clap.xy,place.xz)*.022-.8*c;if(clap.z>0.&&t>0.&&t<1.5+2.2*b&&a<.86*min(1.,1.6*close_(clap,26.)))pose=beat;
  float lag=clamp(.5+(place.x-.7*place.z)/150.,0.,1.);
  t=since(gasp,.18);if(t>0.&&t<.5+.8*b&&c<.36*close_(gasp,24.*wide))pose=3.;
  t=since(groan,.26);if(t>0.&&t<.9+1.6*b&&c<${headsHeld.toFixed(2)}*groan.w+${headsNear.toFixed(2)}*(1.+front)*close_(groan,46.))pose=3.;
  t=mood.w-.45-.7*c-1.1*lag;if(mood.w>0.&&t>0.&&t<2.6+2.2*b&&a<cares.y)pose=beat;
  // Some get up late and some stay up: lateBy and lingers in crowd-acting.ts.
  float slow=fract(trait.y*8.3)<.13?1.3+2.6*fract(trait.y*6.37):0.,stay=fract(trait.y*4.57)<.02+.14*cares.x?4.5+5.5*fract(trait.y*9.73):0.,sits=both?${staysUp(0).toFixed(2)}+${(staysUp(1)-staysUp(0)).toFixed(2)}*cares.x+5.2*c-3.4*clamp(.5*(place.y-1.)/7.+.5*(length(place.xz)-26.)/42.,0.,1.):2.2+2.4*fract(trait.y*4.1);
  t=mood.z-.12-1.0*c*c-.45*lag;if(mood.z>0.&&t>0.&&t<max(sits+stay,${lastsFor(0).toFixed(2)}+${(lastsFor(1)-lastsFor(0)).toFixed(2)}*cares.x+3.*b)){pose=a<.93?beat:0.;if(b<${risen(0).toFixed(2)}+${(risen(1)-risen(0)).toFixed(2)}*cares.x&&t<sits+stay&&t>slow){pose=4.;hands_=both&&!odd?step(1.8+2.6*fract(trait.y*4.1),t-slow):0.;up=smoothstep(0.,.60,t-slow)*(1.+.045*abs(sin(t*(6.+2.*a)))*step(c,.5));}}
  // The rider has fallen: hands to the head, then applause when they sit up. See crowd-acting.ts.
  t=since(fall,.22);if(fall.w>0.&&t>0.){
   float after=fall.z-${sitsUp.toFixed(2)}-.12-.45*fract(trait.y*3.3),on=after-.12-.55*c;pose=after<.28&&c<.30+.38*close_(fall,60.)?3.:0.;if(a<.92&&on>.08&&on<4.4+2.*b)pose=beat;
   rise=step(b,${standsUp.toFixed(2)})*smoothstep(.45,1.3,t)*(1.-smoothstep(2.4+1.7*c,3.6+1.7*c,after));
   // Who has a picture on their feet with the hands together: far up in the stand that is what one sees.
   if(front<.01&&both&&rise>.01){pose=4.;hands_=odd?0.:1.;up=rise*(1.+.04*abs(sin(t*(5.+2.*a)))*step(.1,on));rise=0.;}}
  return pose;
 }`
// In the rain. Those under a cape or an umbrella keep their seats, and one hand is not enough to clap.
const actsWet=(what:string)=>acting.replace('c=fract(trait.y*2.93),',`c=fract(trait.y*2.93),dull_=0.,`).replace('keeps=1.;up=rise=0.;',`keeps=1.;up=rise=0.;if(${what}>.5){b=.98;keeps=0.;if(${what}<1.5&&${what}>.9)a=c=.99;}`)
const wetHead=`attribute vec4 gear;varying vec2 wet_;\n${rainGL}\n`
const wetVertex=`
    float worn=gear.x<.9?0.:gear.x<1.5?opening(gear.y):gear.x<3.5?.8*donned(gear.y):gear.x<4.5?.45*donned(gear.y):0.,held=gear.w<0.?0.:opening(gear.w);
    wet_=vec2(shower.w*(gear.w<0.?1.-gear.z:1.)*(1.-max(worn,held)),max(held,gear.x>.9&&gear.x<1.5?worn:0.));if(gear.x>4.5&&opening(gear.y)>.5)pose_=3.;`
function cards(kind:Kind,list:Guest[],live:Live,low:boolean,throws=true,shower?:{value:T.Vector4}){
 const sheet=sheets.get(kind)!,shape=shapes[kind],seated=kind==='seated',n=list.length,legs=hemmed(kind)
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
 g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2])
 const place=new Float32Array(n*4),trait=new Float32Array(n*4),cloth=new Float32Array(n*4),lit=new Float32Array(n*4),tone=new T.Color(),box=new T.Box3(),at=new T.Vector3()
 list.forEach((p,i)=>{
  const who=p.who??0,v=toneOf(p.phase)
  place.set([p.x,p.y,p.z,p.yaw],i*4);trait.set([who,p.phase,(p.mirror?-1:1)*scaleOf(p),(p.follow??1)+(p.lawn!==undefined&&!p.stand?4:0)],i*4)
  tone.setHex(meanCloth(p));cloth.set([tone.r*v[0],tone.g*v[1],tone.b*v[2],(p.near?1:0)+(p.behind?2:0)+restCode(p)],i*4);lit.set([p.shade,p.sky,p.packed,p.tilt],i*4);box.expandByPoint(at.set(p.x,p.y,p.z))
 })
 for(const [name,data,size] of [['place',place,4],['trait',trait,4],['cloth',cloth,4],['lit',lit,4]] as const)g.setAttribute(name,new T.InstancedBufferAttribute(data,size))
 if(shower)g.setAttribute('gear',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.gear||(p.under?.6:0),p.wait??0,p.dry?1:0,p.under?p.under.wait!:-1])),4))
 g.instanceCount=n
 box.expandByScalar(2.2);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=low?new T.MeshLambertMaterial({color:0xffffff}):new T.MeshStandardMaterial({color:0xffffff,roughness:.86})
 m.side=T.DoubleSide
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,live,{people:{value:sheet.colour},relief_:{value:sheet.relief},neckTable:{value:neckTable()},...seated?{}:{clapping:{value:sheets.get('upright')!.colour},clapping_:{value:sheets.get('upright')!.relief}}})
  shader.vertexShader=common(kind)+'float pose_;'+acting+restGL+fidgetGL+'attribute vec4 cloth;const float legs_['+legs.length+']=float['+legs.length+']('+legs.map(v=>v.toFixed(1)).join()+');uniform sampler2D neckTable;uniform vec4 nearTo;uniform vec2 nearEdge;varying float gone,crew_,claps_,mane_;varying vec2 on_;varying vec4 body_,head_,shift_;varying vec3 wash,across,ahead;varying vec4 swap;varying vec3 nape;varying vec4 around;float up_,rise_,arms_;\nvec3 neckOf(float k){int i=int(k+.5)+'+neckAt[kind]+';return texelFetch(neckTable,ivec2(i%64,i/64),0).xyz;}\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`
    vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x);
    vec3 eye=cameraPosition-place.xyz;eye.y=0.;eye=normalize(eye);
    vec2 horse=ride.xz-place.xz;float gap=length(horse),flip=sign(trait.z);
    // Heads and shoulders come round after the horse, all of them in the approach.
    float seen=atan(dot(horse,right.xz),dot(horse,facing.xz));
    ${seated?'':'float swing_=swings(seen,gap);seen-=swing_;facing=vec3(sin(place.w-swing_),0.,cos(place.w-swing_));right=vec3(-facing.z,0.,facing.x);'}
    // The time comes up on the board. Whoever has it in sight looks there, each at a moment of their own.
    if(board.w>0.){vec2 wall=board.xy-place.xz;float there=atan(dot(wall,right.xz),dot(wall,facing.xz)),q=fract(trait.y*8.71),timed_=step(q,.80)*smoothstep(0.,.5,board.z-.45-1.06*q)*(1.-smoothstep(0.,.6,board.z-2.8-1.1*fract(trait.y*5.77)));seen=mix(seen,there,timed_*step(abs(there),1.9)*step(6.,length(wall)));}
    float keen=mix(.30+.55*fract(trait.y*4.7),.94+.12*fract(trait.y*4.7),mood.x);
    float hand_=mod(cloth.w,4.),back_=step(1.5,hand_);pose_=act(${seated?`${frontRow.toFixed(2)}*(1.-back_)`:'0.'},up_,rise_);rise_*=back_;arms_=step(4.5,pose_)*min(1.,up_);${seated?'pose_=min(pose_,4.);if(trait.x>27.5&&trait.x<30.5)pose_=0.;float rest_k=cloth.w>3.5?restAt(cloth.w,trait.y):0.;'+myLike:''}float first=${seated?seatFirst('rest_k'):'trait.x*8.'};
    // The shoulders give way a little and the head does the rest. Where a hand or
    // a veil joins the two, the whole person turns.
    vec3 n0=neckOf(first);float whole=step(1.5,n0.y),grass_=step(3.,trait.w),reach=(trait.w-4.*grass_)*keen*smoothstep(150.,35.,gap)${seated?'*(rest_k>2.5&&pose_<.5?.22:1.)':''};reach*=notices();
    // Nobody sits still for a minute and a half: see crowd-restless.ts.
    vec4 own_=fidget(${seated?'1.':'0.'},easy(${kind==='rail'?'.45':'.85'}),flip);
    float aim=clamp(seen,-1.3,1.3),turned=aim*mix(.24,${seated?'.66':'.80'},whole)*reach+own_.z,view=atan(dot(eye,right),dot(eye,facing));
    float rest_=-n0.z*flip,gaze=turned+clamp(mix(rest_,aim-turned,min(1.,reach))+own_.w,-1.02,1.02);
    float a=(mod(view-turned+3.14159265,6.2831853)-3.14159265)*flip,h=(mod(view-gaze+3.14159265,6.2831853)-3.14159265)*flip-n0.z;
    across=normalize(cross(vec3(0.,1.,0.),eye));
    // The pictures were taken from straight in front. Whoever looks down from the top of a stand sees caps, crowns of hats and shoulders, and
    // the high sun lies on them: the slopes in the picture lean back by the angle at which it is seen.
    ahead=normalize(eye+vec3(0.,clamp((cameraPosition.y-place.y-1.)/max(1.,distance(cameraPosition.xz,place.xz)),0.,.85),0.));
    ${seated?`float turn=clamp(a/.50615+2.,0.,4.),i0=min(3.,floor(turn)),i1=i0+1.,w=turn-i0,turnH=clamp(h/.50615+2.,0.,4.),j0=min(3.,floor(turnH)),j1=j0+1.,wH=turnH-j0;`
     :`float turn=mod(a/.785398+8.,8.),i0=floor(turn),i1=mod(i0+1.,8.),w=turn-i0,turnH=mod(h/.785398+8.,8.),j0=floor(turnH),j1=mod(j0+1.,8.),wH=turnH-j0;`}
    w=smoothstep(.22,.78,w);wH=smoothstep(.22,.78,wH);
    swap=vec4(w,flip,lit.x*(1.+raised*smoothstep(.02,.20,ahead.y)),wH);body_=vec4(cellOf(first+i0),cellOf(first+i1));head_=vec4(cellOf(first+j0),cellOf(first+j1));
    claps_=0.;${kind==='seated'?'':`
    // The arms go up for a few seconds, then the hands find each other. Whoever leans on the rail keeps
    // the elbows there for a welcome. There are no pictures of this from behind.
    float who_=${onFeet.of[kind]('trait.x')},does_=pose_>4.5?3.:pose_>3.5?given.y>0.||mood.z>1.6+2.4*fract(trait.y*4.1)?1.+step(.5,fract(ride.y*(2.7+1.3*fract(trait.y*5.31))+trait.y)):3.:pose_>2.5?0.:pose_;
    // At the hymn no hand moves.
    if(given.x>0.&&given.x<.01)does_=0.;
    ${kind==='rail'?'if(given.x>0.&&given.z<=0.&&(trait.x<5.5||trait.x>27.5&&abs(trait.x-30.)>.5))does_=0.;':''}
    if(who_>=0.&&does_>.5&&abs(a)<1.75){
     claps_=1.;float turn_=clamp(a/.50615+2.,0.,4.);i0=min(3.,floor(turn_));i1=i0+1.;w=smoothstep(.22,.78,turn_-i0);swap.x=swap.w=w;
     float k_=who_*15.+(does_-1.)*5.;body_=head_=vec4(vec2(mod(k_+i0,${onFeet.columns}.),floor((k_+i0)/${onFeet.columns}.)),vec2(mod(k_+i1,${onFeet.columns}.),floor((k_+i1)/${onFeet.columns}.)))*vec4(${[...onFeet.cell,...onFeet.cell].join()});
    }`}
    vec2 stem=mix(neckOf(first+i0).xy,neckOf(first+i1).xy,w),s0=neckOf(first+j0).xy-stem,s1=neckOf(first+j1).xy-stem;
    shift_=vec4(s0.x,-s0.y,s1.x,-s1.y);nape=vec3(stem,max(whole,claps_));
    wash=cloth.rgb;
    // Whoever is near enough to be a figure leaves the card, by as much as the figure is there.
    gone=clamp((nearEdge.x-distance(place.xyz+vec3(0.,.8,0.),nearTo.xyz)*nearTo.w)/nearEdge.y,0.,1.);
    if(gone<1.)gone=gone<=0.?0.:clamp((gone-.96*fract(trait.y*6.17))/.04,0.,1.);gone*=hand_-2.*back_;
    vec3 objectNormal=eye;`)
   .replace('#include <begin_vertex>',`
    float still=1.-mood.y,breath=sin(ride.y*(1.1+.5*fract(trait.y*2.))+trait.y*7.)*mix(.25,1.,still),size=abs(trait.z),stands=${seated?'step(3.5,pose_)':'0.'};
    vec2 metres=mix(vec2(${shape.metres.map(v=>v.toFixed(4))}),vec2(${shape.tall.map(v=>v.toFixed(4))}),stands);
    ${seated?'':`if(claps_>.5){metres=vec2(${onFeet.metres.map(v=>v.toFixed(4))});size*=${kind==='rail'?`(trait.x>${pairFrom-.5}?112./131.:1.)`:'1.'};}`}
    float upper=smoothstep(.42,1.,position.y),high_=position.y*metres.y-${shape.foot.toFixed(3)};
    float bad=step(2.5,pose_)*step(pose_,3.5),jolt=close_(gasp,30.*wide)*step(0.,since(gasp,.2))*smoothstep(1.6,.1,since(gasp,.2)),bow=.05*mood.x+.07*mood.y+.16*jolt+.05*bad;
    ${seated?'':'high_+=.05*abs(sin(ride.y*(5.+2.*fract(trait.y*2.3))+trait.y*5.))*step(fract(trait.y*4.7),.5)*step(.3,mood.z)*(1.-smoothstep(4.,6.,mood.z));'}
    vec3 transformed=place.xyz+vec3(0.,grass_*stands*${seatHigh.toFixed(2)}*size,0.)+eye*${shape.push.toFixed(3)}+facing*(stands*.16+upper*bow+own_.x*max(0.,high_))+right*((lit.w+own_.y)*max(0.,high_))+across*(position.x*metres.x*size*${girthGL('trait.y')}+upper*(.006*breath+.05*arms_*sin(ride.y*4.+trait.y*9.)))
     +vec3(0.,high_*size+upper*(.004*breath-.035*bad+.02*mood.y)-stands*(1.-min(1.,up_))*.42+max(0.,up_-1.)${seated?`+${cardRise.toFixed(2)}*rise_`:''},0.);
    crew_=${kind==='standing'?`step(${cast.crew[0]-.5},trait.x)*step(trait.x,${cast.crew[1]+.5})`:'0.'};if(crew_<.5${kind==='standing'?`&&trait.x<${cast.lens[0]-.5}`:''}){int who=int(trait.x+.5);float tone=who<${legs.length}?legs_[who]:0.,bare=${baredOf('trait.y','bared','tone')};crew_=bare>0.?-bare:-${trousersOf('trait.y')};}${seated?'claps_=stands;':''}mane_=${maneOf('trait.y')};around=vec4(lit.y,lit.z,high_,distance(cameraPosition,place.xyz));
    vec2 on=vec2(flip<0.?1.-uv.x:uv.x,1.-uv.y);on_=on;`)
   .replace('#include <project_vertex>','#include <project_vertex>\nif(gone>=1.)gl_Position=vec4(2.,2.,2.,1.);')
  shader.fragmentShader=`#define CELL vec2(${shape.cell})
uniform sampler2D people,relief_,clapping,clapping_;uniform float grain,cooled;varying vec2 on_;varying vec4 body_,head_,shift_;varying vec3 wash,across,ahead;varying vec4 swap;varying vec3 nape;varying float gone,crew_,claps_,mane_;vec3 form;
${crowdLight}${paleHeads}${crewShirt}${trousersGL}
`+shader.fragmentShader
   .replace('#include <map_fragment>',`
    if(gone>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy+grain,vec2(.06711056,.00583715))))<gone)discard;
    // Above the nape the picture comes from where the head is looking.
    bool head=nape.z<.5&&1.-on_.y>nape.y+.10*abs(on_.x-nape.x);
    vec2 p0=clamp(head?on_+shift_.xy:on_,.004,.996),p1=clamp(head?on_+shift_.zw:on_,.004,.996),cell=${seated?'CELL':`claps_>.5?vec2(${onFeet.cell.join()}):CELL`},dx=dFdx(on_)*cell,dy=dFdy(on_)*cell;dx.y=-dx.y;dy.y=-dy.y;
    vec2 u0=(head?head_.xy:body_.xy)+p0*cell,u1=(head?head_.zw:body_.zw)+p1*cell;u0.y=1.-u0.y;u1.y=1.-u1.y;float w_=head?swap.w:swap.x;
 ${seated?'   vec4 c0=textureGrad(people,u0,dx,dy),c1=textureGrad(people,u1,dx,dy);':'   vec4 c0,c1;if(claps_>.5){c0=textureGrad(clapping,u0,dx,dy);c1=textureGrad(clapping,u1,dx,dy);}else{c0=textureGrad(people,u0,dx,dy);c1=textureGrad(people,u1,dx,dy);}'}
    // Far away, or drawn small, a texel holds a shoulder and the air beside it. Without this the public of a stand across the
    // ring thinned out until only the seats were left.
    vec2 big_=vec2(textureSize(people,0)),bx_=dx*big_,by_=dy*big_;float solid=mix(c0.a,c1.a,w_)*(1.+${low?'.42':'.20'}*clamp(.5*log2(max(max(dot(bx_,bx_),dot(by_,by_)),1e-6))-.5,0.,4.));
    float edge=clamp((solid-.5)/max(fwidth(solid),.08)+.5,0.,1.);if(edge<.5)discard;
    float t0=(1.-w_)*(c0.a+1e-3),t1=w_*(c1.a+1e-3);float share=t1/(t0+t1);
    vec3 r_=${seated?'':'claps_>.5?mix(textureGrad(clapping_,u0,dx,dy).rga,textureGrad(clapping_,u1,dx,dy).rga,share):'}mix(textureGrad(relief_,u0,dx,dy).rga,textureGrad(relief_,u1,dx,dy).rga,share);r_.z=smoothstep(.54,.80,r_.z);
    form=vec3(r_.xy*2.-1.,0.);form.z=sqrt(max(.05,1.-dot(form.xy,form.xy)));form.x*=swap.y;
    vec3 both=mix(c0.rgb,c1.rgb,share);${kind==='standing'?'if(crew_>.5)both=crewShirt(both,wash);':''}
    both=mix(both,trousers_(both,-crew_,${seated?'mix(-.868+1.355*around.z,-.884+1.68*around.z,claps_)':'-.884+1.68*around.z'}),(1.-r_.z)*(1.-smoothstep(${seated?'mix(.50,.84,claps_),mix(.60,.94,claps_)':'.84,.94'},around.z)));
    if(head)both=paleHeads(both,r_.z,mane_);
    vec3 body=both*mix(vec3(.88),wash,r_.z)*swap.z*mix(.66,1.,smoothstep(.5,.97,solid));
    ${low?'// Without the soft light of the higher settings a white robe would shine.\n    body*=1.-.16*smoothstep(.45,.80,min(body.r,min(body.g,body.b)));':''}
    // From across the ring a dozen people share a few dots. What a camera still tells apart there are the faces, warm
    // on dark wool, so skin grows a little stronger with the distance. Cloth does not: that made confetti of a stand.
    diffuseColor.rgb=max(vec3(.004),mix(vec3(dot(body,vec3(.2126,.7152,.0722))),body,1.+mix(.16,-.04,r_.z)*smoothstep(16.,60.,around.w)));`)
   .replace('#include <normal_fragment_maps>',`
    normal=normalize((viewMatrix*vec4(normalize(across*form.x+cross(ahead,across)*form.y+ahead*form.z),0.)).xyz);`)
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+crowdLit+'\n    reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.88,.98,1.30),cooled*r_.z);')
  if(!shower)return
  // Hair and shoulders are dark with water and shine a little. Under an umbrella there is less sky.
  shader.uniforms.shower=shower
  shader.vertexShader=wetHead+shader.vertexShader.replace(acting,()=>actsWet('gear.x')).replace('rise_*=back_;',()=>'rise_*=back_;'+wetVertex)
  shader.fragmentShader='varying vec2 wet_;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`{float w_=wet_.x*(.38+.62*clamp(form.y*1.5+.25,0.,1.))*smoothstep(.10,.95,around.z);diffuseColor.rgb*=1.-.50*w_;diffuseColor.rgb*=1.-.34*wet_.y;${low?'':'roughnessFactor=mix(roughnessFactor,.46,.75*w_);'}}\n#include <normal_fragment_maps>`)
 }
 m.customProgramCacheKey=()=>'crowd2-'+kind+low+(shower?'-rain':'')
 const mesh=new T.Mesh(g,m);mesh.name=seated?'Seated public':kind==='rail'?'Public at the rail':'Standing public';mesh.userData.patrons=n;mesh.frustumCulled=true
 // The arena's fixed shadow falls on them, and theirs on whoever is behind.
 mesh.receiveShadow=true
 if(throws)mesh.customDepthMaterial=shadowOf(common(kind)+`varying vec2 cut;
  vec3 thrown(){
   vec3 sun=normalize(vec3(viewMatrix[0][2],1e-4,viewMatrix[2][2]));sun.y=0.;sun=normalize(sun);vec3 facing=vec3(sin(place.w),0.,cos(place.w)),right=vec3(-facing.z,0.,facing.x);
   float flip=sign(trait.z),size=abs(trait.z),a=atan(dot(sun,right),dot(sun,facing))*flip;
   ${seated?'float k=(trait.x<27.5?trait.x*25.:trait.x<30.5?700.+(trait.x-28.)*5.:1156.+(trait.x-31.)*30.)+floor(clamp(a/.50615+2.5,0.,4.99));':'float k=trait.x*8.+mod(floor(a/.785398+8.5),8.);'}
   cut=cellOf(k)+vec2(flip<0.?1.-uv.x:uv.x,1.-uv.y)*CELL;
   // With the light behind them the card itself stands a hand nearer to the lens than its owner. The picture that throws stands behind it even then:
   // it stood just before it, and every face below the brow was in its own shadow.
   return place.xyz-sun*${Math.max(.26,shape.push+.09).toFixed(2)}+cross(vec3(0.,1.,0.),sun)*(position.x*${shape.metres[0].toFixed(4)}*size)+vec3(0.,(position.y*${shape.metres[1].toFixed(4)}-${shape.foot.toFixed(3)})*size,0.);
  }\n`,sheet.colour,kind)
 // The cards already hold world coordinates.
 mesh.matrixAutoUpdate=false
 return mesh
}
// The picture seen from the sun, laid along the ground.
function shadows(list:Guest[],sun:T.Vector3,strength:number,kind:Kind){
 const sheet=sheets.get(kind)!,shape=shapes.standing
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,1,3,2])
 g.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.x,p.y,p.z,p.yaw])),4))
 g.setAttribute('who',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.who??0,scaleOf(p)])),2))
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
// Feet darken the ground they stand on, whatever the sun does.
function footing(list:Guest[]){
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));g.setIndex([0,2,1,1,2,3])
 g.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.x,p.y,p.z,(p.sheet==='rail'&&p.who!>=pairFrom?.62:.36)*p.size])),4));g.setAttribute('turn',new T.InstancedBufferAttribute(new Float32Array(list.map(p=>p.yaw)),1));g.instanceCount=list.length
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`attribute vec4 place;attribute float turn;varying vec2 on;
   void main(){on=position.xz;float c=cos(turn),s=sin(turn);vec2 q=vec2(position.x*place.w,position.z*.27);gl_Position=projectionMatrix*viewMatrix*vec4(place.xyz+vec3(q.x*c+q.y*s,.014,-q.x*s+q.y*c),1.);}`,
  fragmentShader:'varying vec2 on;void main(){float d=max(0.,1.-dot(on,on));gl_FragColor=vec4(.012,.013,.018,.56*d*d);}'})
 m.userData.emitter=true
 const mesh=new T.Mesh(g,m);mesh.name='Public footing';mesh.frustumCulled=false;mesh.renderOrder=1
 return mesh
}
// A few people who leave their place. Write to `place` and mark it for upload.
export function walkers(sc:T.Object3D,list:Person[],low:boolean,cloth?:number){
 const mesh=cards('standing',list.map(p=>({...p,sheet:'standing' as const,cloth:cloth??0xcfccc3,mirror:false,tilt:0,packed:0,sky:1})),calm(),low,false)
 mesh.name='Ring crew';mesh.frustumCulled=false;sc.add(mesh)
 return mesh.geometry.getAttribute('place') as T.InstancedBufferAttribute
}
// What there is to cheer for: the last fence jumped clear and how long ago,
// and whether everything is still standing. Reads the ride, never feeds back.
export function applaud(course:Course){
 let next=-1,at=-Infinity,fence=-1
 return (s:Float32Array)=>{
  let clear=true;for(let i=0;i<course.g.length;i++)if(s[64+i])clear=false
  if(s[0]<at){fence=-1;at=-Infinity}
  if(s[24]!==next){if(s[24]===next+1&&next>=0&&!s[64+next]){fence=next;at=s[0]}next=s[24]}
  if(fence>=0&&s[64+fence])fence=-1
  return {fence,age:(s[0]-at)/120,clear}
 }
}
export function crowd(sc:T.Scene,people:Person[],course:Course|undefined,low:boolean,sun?:T.Vector3,strength=.62){
 // Whoever works on the grass is a figure at any distance and has no card.
 const jobs:Guest[]=[]
 if(course){
  // Nobody else stands where somebody of the story has a place at the rail.
  const stars=starsAt(course);if(stars.length)people=people.filter(p=>!inLane(p,floorOf(course))||p.y>1||stars.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>1.25))
  // In a ring as it really is the public stands at the rail itself. It has left room for the lenses.
  const f=floorOf(course),site=course.circuit?.site;if(f.outline&&site!==undefined){const lens=pressPlaces(site,f);people=people.filter(p=>p.y>1||cast.lens.includes(p.who??-1)||!inLane(p,f)||lens.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>.66))}
  // Nobody stands in the lane when the gate opens.
  people=people.filter(p=>p.y>1||!inWay(p,f))
  // Nor where a cart or a tent of the show stands behind the boards.
  const past=(sc.userData.ringThings as {beyond?:{x:number,z:number,r:number}[]}|undefined)?.beyond;if(past?.length)people=people.filter(p=>p.y>1||past.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>o.r+.25))
  jobs.push(...atWork(course,(sc.userData.ringThings as {things:{x:number,z:number,r:number}[]}|undefined)?.things));if(!low)people=people.filter(p=>{const q=promoted(p,floorOf(course));if(q)jobs.push({...p,sheet:'standing',cloth:0xcfccc3,mirror:false,tilt:0,packed:0,sky:1,...q});return !q})
 }
 // Those who were scanned are figures at any distance too, on a chair as well as on their feet.
 jobs.push(...people.filter(p=>p.scan).map(p=>({...p,sheet:p.stand?'standing' as const:'seated' as const,cloth:p.top??0xcfccc3,alt:p.legs,mirror:false,tilt:0,packed:0,sky:1})));people=people.filter(p=>!p.scan)
 // Whoever waits at the tables of the boxes. Nobody sits on their tray.
 jobs.push(...people.filter(p=>p.role==='waiter').map(waiterOf));people=people.filter(p=>p.role!=='waiter')
 // And whoever works round the ring (web/people/crowd-ringside.ts).
 jobs.push(...people.filter(isAtWork).map((p,i)=>ringsideOf(p,course?.circuit?.site,i)));people=people.filter(p=>!isAtWork(p))
 // The ring crew, who go in when the round is over. Where nobody could be loaded, web/answer.ts sends cards.
 const round:Round={over:-1,down:()=>false,pair:0};if(!low&&hasFigure({figure:'standing'+crewWho[0]} as Guest)){const about=(sc.userData.ringThings as {things:{x:number,z:number,r:number}[]}|undefined)?.things;jobs.push(...ringCrew(course,round,about),...posted(course,jobs,about),...inTheWay(course,round,about).filter(hasFigure),...backs(course).filter(hasFigure))}
 if(uniformed(course?.circuit?.site))for(const [i,j] of jobs.entries())if(j.job==='hand'&&j.figure?.startsWith('standing'))Object.assign(j,uniform(course?.circuit?.site,i))
 // In the ring at home Hanneke stands on the sand in person, wherever she could be loaded.
 if(!low&&course?.home&&hasFigure({job:'hanneke'} as Guest))for(const j of jobs)if(j.job==='trainer')Object.assign(j,{job:'hanneke',figure:'hanneke',who:0,phase:.61,cloth:0xcfccc3})
 // Nobody stands in the lake, in a hedge or inside a stone, whoever put them there.
 const land=course?.mode===2&&course.land?sc.getObjectByName('Countryside'):undefined,solid=land&&solids(course!,land);if(course?.mode===2)people=onTheirFeet(course,people,solid,offTheTrack(course))
 const placed=new Set(people.filter(p=>p.stand&&p.who!==undefined).map(p=>p.x+','+p.z)),shower=showerOf(course),asked=invite(people,course,shower?shower.during?.45:.95:0);let list=[...asked,...passing(course,shower?.during?.3:1).filter((_,i,l)=>!course||!floorOf(course).outline||l.slice(i-i%2,i-i%2+2).every(q=>asked.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>.66))),...galleryPeople(course,asked,low)];const field=course?.mode===2?fieldPeople(course,list,low,solid):undefined;if(field){list.push(...field.people);if(!low)jobs.push(...field.walkers.filter(hasFigure));if(field.things.length)sc.add(fieldThings(field.things,(x,z)=>heightOn(course!,x,-z)))}
 // Whoever comes late, fetches something to drink or takes a child by the hand, and what lies on the empty seats. With them go those who
 // walk past behind the ring (web/arena/real/passing.ts).
 const come=comers(people.filter(p=>!p.stand),list,course);list=come.list;const goers=low?[]:[...come.walkers,...sc.userData.strolls as Guest[]|undefined??[]].filter(hasFigure)
 const about_=kit(jobs,course,shower?[]:leftOnSeats(emptySeats.get(asked)??[],list,course));if(about_)sc.add(about_)
 const live=calm(),fixed=!!sc.getObjectByName('Distant shadow'),seat=stops[course?.circuit?.site??0].seat,tint=new T.Color(seat)
 // For the photographer of the career, who does not want them before his lens.
 const afoot=[...jobs,...list].filter(p=>p.y<.4&&p.y>-5),within=(p:Person)=>inside(floorOf(course),p.x,p.z)>-1
 sc.userData.onGrass=afoot.filter(within).map(({x,z})=>({x,z}))
 // And who stands round the way in, for a lens that is there.
 sc.userData.atGate=afoot.filter(p=>p.z>55&&!within(p)&&(p as {job?:string}).job!=='tomek').map(({x,z})=>({x,z}))
 // Nobody stands about in front of those who have to see the ring. Whoever an arena has put
 // there by name belongs to its picture and stays.
 for(const j of jobs)if(j.job==='groom'||j.job==='vet'||isStar(j.job)){const s=Math.sin(j.yaw),c=Math.cos(j.yaw);list=list.filter(p=>{const dx=p.x-j.x,dz=p.z-j.z,ahead=dx*s+dz*c;return p.sheet==='seated'||placed.has(p.x+','+p.z)||cast.steward.includes(p.who!)&&p.sheet==='standing'||Math.hypot(dx,dz)>1.25&&!(ahead>0&&ahead<3.4&&Math.abs(dx*c-dz*s)<1.35)})}
 const owner=hasFigure({job:'philippa'} as Guest)?atTheOwnersRail(course,list,(sc.userData.ringThings as {things:{x:number,z:number,r:number}[]}|undefined)?.things):undefined;if(owner){jobs.push(owner.her);list=owner.list}
 // The people of the story have no card: they come as themselves or not at all.
 const stars=jobs.filter(j=>isStar(j.job)&&hasFigure(j)),others=jobs.splice(0).filter(j=>!isStar(j.job));if(low||others.length&&!hasFigure(others[0]))list.push(...others);else jobs.push(...others)
 jobs.push(...goers,...stars)
 crush(list);const above=openness(sc,[...list,...stars],!!shower,false,!indoors(course))
 // On a rug on a bank there is grass between two people and not a neighbour's sleeve, and bare knees and shirts have the whole sky:
 // in six photographs of St. Gallen the middle of them is as bright as 96 to 125, among packed neighbours it was 50.
 const loose=placeOf(course).loose;if(loose!==undefined)for(const p of list)if(p.sky>.75){p.packed*=loose;p.shade*=1+1.8*(1-loose)}
 // Whoever works in the ring is somebody real in the rain too (crowd-faces.ts). The hood of a drawn figure lay on them like a grey stocking.
 const crewed=!low&&!!course?.circuit&&!course.home&&(course.mode===0||course.mode===3)&&(!jobs.length||jobs.some(j=>!isStar(j.job)&&hasFigure(j)))
 if(shower){list=rainOn(list,shower,above.over);crush(list)
  for(const p of jobs){p.dry=above.over(p);if(isStar(p.job)||p.sits!==undefined)continue;p.wait=p.phase*.13%1;if(!p.dry&&!crewed){p.gear=4;p.cloth=p.figure==='job0'?0x2b3d5c:p.figure==='job2'?p.cloth:0x23282f;p.dye=p.cloth}}}
 if(!low)weave([...list,...jobs],dressOf(course))
 // On their feet and close to the ring stand those who were scanned as they stood (web/people/posed.ts).
 const stood=low||shower?undefined:castPosed(course,list,jobs,cast.lens,cast.steward);if(stood){list=stood.list;jobs.splice(0,jobs.length,...stood.jobs)}
 // Where the horses come past close by real people take over from the drawn ones.
 if(!low&&!shower)list=recast(course,list,jobs,hasFigure)
 if(!low)seatPublic(course,list,goers,hasFigure,pairOf,jobs)
 if(!low)loosen(list,course)
 // Light bounced off the floodlit ring reaches faces the masts miss.
 if(course?.night)for(const p of list)p.shade*=stops[course.circuit?.site??0].scene==='crescent'?1.25:.92
 // In a hall the lamps hang over the ring, and the broadcast sets its lens for the rider: the public behind him is darker than he is.
 const dimmed=!indoors(course)?1:stops[course?.circuit?.site??0].scene==='glass'?.74:.88,open=course?.circuit&&!indoors(course)&&course.mode!==2,here=open?spotFor(course):undefined,home=open?spotOf(course.circuit!.site):undefined
 // That is a gain for the shade under a roof beside the sun. Under a closed sky the lens is open already, and the public was the lightest thing on the ground.
 // Whoever looks towards the sun has it on the shirt, whoever sits with it behind has only the sky: a place may give a measure for each.
 const lights=here?.crowd??home?.crowd??1,shut=course&&!indoors(course)&&!course.night&&closed(skyKind(course)),grey=(v:number)=>.84*(1+.25*Math.max(0,v-1))*Math.min(1,v),own=typeof lights==='object'?lights:[lights,lights] as const,[,,raised=0,blue=0,roofed]=own,[shady,sunny]=shut?[grey(own[0]),grey(own[0])]:own,way=((here?.sun??home?.sun)?.[0]??0)*Math.PI/180
 for(const p of [...list,...stood?.standing.map(s=>s.guest)??[]]){const to=Math.sin(p.yaw)*Math.sin(way)-Math.cos(p.yaw)*Math.cos(way);const open_=shady+(sunny-shady)*T.MathUtils.smoothstep(to,-.35,.88);p.shade*=dimmed*(roofed===undefined?open_:roofed+(open_-roofed)*T.MathUtils.smoothstep(p.sky,.25,.6))}
 // Under open masts whoever stands in their light is no brighter than the sand (web/light/floods.ts).
 const folk=course?.night&&course.circuit?floods[stops[course.circuit.site].place??'']?.folk:undefined;if(folk)for(const p of new Set([...list,...jobs,...stood?.standing.map(s=>s.guest)??[]]))p.shade*=1-(1-folk)*p.sky
 for(const s of stood?.standing??[])s.shade=s.guest.shade*shadeOf(s.phase);
 for(const p of [...list,...jobs]){p.shade*=shadeOf(p.phase);p.near=!low&&hasFigure(p)}
 const seen:{stage?:{value:T.DataTexture}}={},wet=shower&&rain(sc,[...list,...jobs],shower,course,low,live,actsWet('hold.w'),neckTable,seen)
 live.bared.value=hotLegs(course);live.raised.value=raised;live.cooled.value=blue;live.seatGlow.value.set(tint.r,tint.g,tint.b);live.ringGlow.value.copy(ringLight(!!stops[course?.circuit?.site??0].sand,!!sun,!!course?.night));live.beamed.value=fixed?0:1;live.ringed.value=course?.mode===2?0:1;live.browns.value=course?.mode===2?.30:.30+.38*(placeOf(course).smart??0);live.turns.value=course?.mode===2&&!shower?1:0;live.bounced.value=sun&&!shut&&!shower&&!course?.night?here?.back??0:0;live.lidded.value=sun&&!shower&&!course?.night?1-(placeOf(course).lid??1):0;live.opened.value=(1-live.lidded.value)*(indoors(course)?placeOf(course).front??.45:shower?.62:sun&&!course?.night?stops[course?.circuit?.site??0].scene==='cable'&&course?.mode!==2?.40:placeOf(course).front??.55:1)*(low?.65:1)
 for(const kind of ['seated','standing','rail'] as const){
  const some=list.filter(p=>p.sheet===kind);if(!some.length)continue
  const mesh=cards(kind,some,live,low,true,wet?.shower);mesh.userData.above=above;sc.add(mesh)
  // Where no fixed shadow map covers the ground, lay the picture there.
  if(kind!=='seated'&&!fixed&&sun&&sun.y>.04&&strength>0)sc.add(shadows(some.filter(p=>p.shade>.7),sun,strength,kind))
 }
 const upright=[...list,...stars,...jobs.filter(p=>p.scan&&!p.walk),...stood?.standing.map(s=>({...s.guest,x:s.x,z:s.z,yaw:s.yaw,sheet:'standing' as const}))??[]].filter(p=>p.sheet!=='seated');if(upright.length&&!low)sc.add(footing(upright))
 if(!low){const parked=prams(list);if(parked)sc.add(parked)}
 const soul=feel(course),worn:{seat(lines:number,who:(row:number)=>number):void}[]=wet?[wet]:[],close=figures(sc,list,live,low?0:near.most,wet,jobs,indoors(course),worn)
 if(close)seen.stage=close.stage
 if(stood?.standing.length){const them=posedPeople(course!,stood.standing,live);if(them)sc.add(them)}
 const holding=close&&tools(jobs,close.toolOf);if(holding)sc.add(holding.mesh)
 const hatted=low?undefined:hats(sc,[...list,...jobs],course,low,live,acting,neckTable,seen);if(hatted)worn.push(hatted)
 const flowing=low?undefined:manes(sc,[...list,...jobs],course,low,live,acting,neckTable,seen);if(flowing)worn.push(flowing)
 const farewell=linen(sc,[...list,...jobs],course,low,live,acting,seen);if(farewell)worn.push(farewell)
 // `guests` are those who really came.
 return Object.assign((s:Float32Array,touchdown=Infinity)=>{
  const m=soul.read(s,touchdown),done=!!course&&s[19]<0&&s[24]===course.g.length-1&&Number.isFinite(touchdown);round.over=done?touchdown-1.4:-1;round.down=i=>!!s[64+i];farewell?.wave(m.time);close?.feel(s,m);holding?.move();wet?.read(s)
  round.pair=-s[2];live.ride.value.set(m.eyes[0],s[0]/120,m.eyes[1],Math.min(99,m.sees));live.waves.value.set(m.waves.x,m.waves.z,Math.min(99,m.waves.age),m.waves.power);live.wide.value=m.gasp.reach;live.ola.value=m.ola;live.goes.value.set(m.waves.dx,m.waves.dz,m.sits)
  live.mood.value.set(m.hush,m.breath,m.roar,m.polite);live.given.value.set(m.claps,m.stands,m.rose,m.time);live.cares.value.set(m.stake,m.share,m.spread,m.lead);live.board.value.set(m.board.x,m.board.z,m.board.age,m.board.power)
  live.stir.value.set(m.stir.x,m.stir.z,m.stir.age,answerOf(m));live.ebbing.value=m.stir.left
  for(const k of ['gasp','groan','relief','clap','fall'] as const)live[k].value.set(m[k].x,m[k].z,m[k].age,m[k].power)
 },{guests:list})
}
