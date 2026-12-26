// How light the ground of a ring is in the finished picture, worked out from its paint,
// the light of the place and the film, without drawing anything.
//   npx tsx tools/light/ground-tone.ts
// The film is that of web/broadcast.ts, in the same order: iris, fill, knee, AgX, the curve of
// the place, the foot of the shade. What a meter reads depends on the picture, so the iris is worked out for a
// plain one from behind the pair: half of it ground, the rest a stand and things of middle grey.
import {stops,visit,tracks} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {rigFor} from '../../web/photo-sky'
import {aim,knee,look} from '../../web/broadcast'
import {harrow} from '../../web/harrow'
import {moodFor} from '../../web/light/moods'
import {between,lawnFor} from '../../web/light/lawn'
import {sandAt} from '../../web/light/places'
import {illumination} from '../../web/venue/illumination'

const {log2,max,min,exp}=Math,bright=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2]
const times=(m:number[][],v:number[])=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const rec2020=[[.6274,.3293,.0433],[.0691,.9195,.0113],[.0164,.0880,.8956]],inset=[[.856627,.095121,.048252],[.137319,.761242,.101439],[.111898,.076799,.811302]]
const outset=[[1.127101,-.110607,-.016494],[-.141330,1.157824,-.016494],[-.141330,-.110607,1.251936]],rec709=[[1.6605,-.5876,-.0728],[-.1246,1.1329,-.0083],[-.0182,-.1006,1.1187]]
const encode=(v:number)=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055
// Light that reaches the film, 1 is white paper in the plain picture. Comes out as Lab lightness.
export function lightness(c:number[],c_:Course){
 const m=moodFor(c_)!,open=m.open
 c=c.map((v,i)=>v*m.balance[i]*open)
 const e=log2(max(bright(c),1e-6)/.18)+2.6;c=c.map(v=>v*2**(m.fill*exp(-e*e*(e<0?.34:.17))))
 const over=max(log2(max(bright(c),1e-6)/.18)-knee[0],0);c=c.map(v=>v*2**(-knee[1]*over*over/(over+.5)))
 let f=times(inset,times(rec2020,c)).map(v=>min(1,max(0,(log2(max(v,1e-10))+12.47393)/16.5))).map(x=>{const a=x*x,b=a*a;return max(0,15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232)**(look.contrast*m.contrast)})
 const l=bright(f);f=times(rec709,times(outset,f.map(v=>l+(v-l)*look.colour*m.colour)).map(v=>max(0,v)**2.2)).map(v=>encode(min(1,max(0,v))))
 const s=(x:number)=>x*x*(3-2*x),k0=max(bright(f),1e-4),cut=(x:number)=>max(x+(s(x)-x)*m.punch[0]-m.punch[1],0)/((m.white??1)-m.punch[1]),k=cut(k0)
 const o=f.map(v=>v*k/k0*.75+.25*cut(v)),foot=c.map(v=>encode(min(1,max(0,v*2**-(m.toe??1.7))))),out=o.map((v,i)=>(v**5+foot[i]**5)**.2)
 const y=bright(out.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4))
 return y>.008856?116*Math.cbrt(y)-16:903.3*y
}
// The mean of the painted sand: what comes in from the paint, the photograph of the grains, a
// third of the ring damp, and the hollows between the crumbs.
export const mean=.86*.90*.93
export function sandOf(c:Course){
 const rake=harrow(c.circuit!.site),by=sandAt(c)
 return [rake.red+2,rake.green+4,rake.blue+7].map((v,i)=>(v/255)**2.2*mean*by[i])
}
export function toneOf(c:Course,ground=sandOf(c)){
 const rig=rigFor(c),axis=illumination(c).sun.clone().normalize(),level=rig.sun*axis.y
 // A lawn has its own share of the sun, web/light/lawn.ts. Here it is seen from the side.
 const lawn=lawnFor(c),by=lawn?lawn.toward.map((v,i)=>lawn.away[i]+(v-lawn.away[i])*between(0)):[1,1,1],rest_=rig.sky*(lawn?.shade??1)
 const sun=ground.map((v,i)=>v*(level*rig.tint[i]*by[i]+rest_)/Math.PI),shade=ground.map(v=>v*rest_/Math.PI)
 // The rest of the picture is about a sixth as light as white paper in the sun.
 const rest=.17*(level+rig.sky)/Math.PI,sum=.5*Math.log(min(.9,bright(sun)*rig.exposure))+.5*Math.log(min(.9,rest*rig.exposure))
 const [middle,least]=moodFor(c)!.aim??aim;let iris=middle/exp(sum);iris=min(2.4,max(least,iris**(iris>1?.72:.5)))
 const seen=(v:number[])=>lightness(v.map(q=>q*rig.exposure*iris),c)
 return {albedo:bright(ground),stops:log2((level+rig.sky)/rig.sky),iris,sun:seen(sun),shade:seen(shade),white:seen([.8,.8,.8].map((v,i)=>v*(level*rig.tint[i]+rig.sky)/Math.PI))}
}
export const ringOf=(place:string,sand=true)=>{const site=stops.findIndex(s=>(s.place??s.scene)===place);return visit(tracks[0],site,0,sand)}
if(process.argv[1]?.endsWith('ground-tone.ts'))for(const [site,s] of stops.entries()){
 const c=visit(tracks[0],site,0,true);if(c.night)continue
 const t=toneOf(c);console.log(s.city.padEnd(16),'albedo',t.albedo.toFixed(2),'sun over shade',t.stops.toFixed(1),'stops, iris',t.iris.toFixed(2),'L sun',t.sun.toFixed(0),'shade',t.shade.toFixed(0),'white',t.white.toFixed(0))
}
