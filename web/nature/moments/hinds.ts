// The Highlands: red deer on the moor behind the fifteenth fence. Hinds, their calves and two stags graze to his right
// in the low sun. As he lands their heads come up, the old hind goes first, and the whole herd springs over the dry
// dyke and over the way before him, up the rise on his left, and stands against the sky to look back. The stag goes last.
import * as T from 'three'
import {rand} from '../../mesh'
import type {Relief} from '../../wild-relief'
import {wayOf} from '../progress'
import {along,ease,packed,ran,step,strikes,type Deer,type Pack} from './deer'
import type {Plan} from './cue'

export const hindCount=(low:boolean)=>low?9:21
const begun=1800,dyke=5.9,wallEnd=1880
const mix=(a:number,b:number,u:number)=>a+(b-a)*u
const herds=new WeakMap<Relief,Map<boolean,Deer[]>>()
// Always the same herd. Each takes the place in the stream where it is farthest from all that came before it.
export function hindsOf(r:Relief,low:boolean):Deer[]{
 let known=herds.get(r);if(!known)herds.set(r,known=new Map());const made=known.get(low);if(made)return made
 const way=wayOf(r),N=hindCount(low),q=rand(2063),all:Deer[]=[],p:[number,number,number]=[0,0,0],at=(m:number,o:number)=>{way.point(m,o,p);return new T.Vector3(p[0],0,p[1])}
 const first=1796,span=170,every=1.6,n=Math.ceil(span/every),tracks:Float32Array[]=[],spot:[number,number,number]=[0,0,0]
 for(let i=0;i<N;i++){
  const stag=i===N-1?2:i===N-2?1:0,a=stag===2?1:i/(N-1)*.94,calf=!stag&&i>2&&i%5===3;let best:Deer|undefined,score=-1,track=tracks[0]
  // Three stand by the dyke with their heads up until he is twenty metres away, and go over it before his eyes.
  const late=i===N-4||i===N-6||i===N-8
  for(let k=0;k<14;k++){
   const l=q()*2-1,e=q()*2-1,w=q()*2-1,j=2.4*(q()-.5),ring=1.55*Math.sqrt(i+.6),turn=i*2.39996+.5*e
   // The old hind stands foremost, the stag by himself a little higher up the way.
   const C=1858+24*a+j,path=[stag===2?at(1901,17.5):at(1862+30*a+3.2*l,17.5+4.6*w),at(C+1.6+1.5*l,11.2+.6*e),at(C-.4,dyke),at(C-1.2+1.0*l,0),at(C+4+1.5*e,-11),at(mix(C+17,1902,.35)+2.5*w,-23+2.5*l),at(1917+ring*Math.cos(turn)*1.5,-36.5+ring*Math.sin(turn)*1.05)]
   const line=new T.CatmullRomCurve3(path,false,'centripetal');line.arcLengthDivisions=320;const long=line.getLength(),m=Math.floor(long/step),X=new Float32Array(m+1),V=new Float32Array(m+1),P=new T.Vector3();for(let j=0;j<=m;j++){line.getPointAt(j/m,P);X[j]=P.x;V[j]=P.z}
   const L=line.getLengths(320),of=(k:number)=>L[Math.round(k/6*320)]*m*step/long,seed=stag?.98+.008*stag:.95*q()
   const o:Deer={X,V,long:m*step,over:of(3),rail:of(2),when:C-mix(35,19.5,ease(a/.85))+(late?3.4:0),quick:mix(1.46,1.30,ease(a/.6)),leaps:[],strikes:[],size:stag?[0,1.30,1.47][stag]:calf?.92:1.14+.10*seed,buck:Number(stag>0),seed,late:q(),face:(q()<.5?-1:1)*(.3+.9*q()),shy:0}
   // Whoever comes to the dyke springs over it, higher than need be. Beyond its end they fly over the trodden way instead.
   if(C-.4<wallEnd+1)o.leaps.push({s:o.rail,long:7.0+.8*seed,high:(1.24+.20*q())*(stag?1.05:1)});else if(q()<.7)o.leaps.push({s:o.over,long:6,high:.42})
   if(q()<.5)o.leaps.push({s:o.over+13+8*q(),long:6,high:.42})
   const own=new Float32Array(2*n);let near=9
   for(let j=0;j<n;j++){along(o,ran(o,first+j*every)[0],spot);own[2*j]=spot[0];own[2*j+1]=spot[1];for(const t of tracks)near=Math.min(near,Math.hypot(t[2*j]-spot[0],t[2*j+1]-spot[1]))}
   if(near>score){score=near;best=o;track=own}
  }
  best!.strikes=strikes(best!);all.push(best!);tracks.push(track)
 }
 known.set(low,all);return all
}
// The last of the summer coat: fox red, darker along the back, buff under the belly and round the tail. The stag has his
// winter mane already, dark and wet from the peat he lay in.
const fur=`{float k_=fract(seed*7.77);fur=mix(vec3(.225,.092,.036),vec3(.150,.066,.031),k_)*(.80+.40*noise(at.xy*6.))*mix(1.12,.70,smoothstep(.94,1.13,at.y));
 fur=mix(fur,vec3(.34,.25,.155),smoothstep(.84,.74,at.y)*smoothstep(.40,.22,abs(at.x))*step(part,.5)*.7);
 // The mane, only on the two whose luck is above .97: they carry the antlers.
 if(seed>.97)fur=mix(fur,vec3(.070,.040,.025),smoothstep(.30,.56,at.x)*smoothstep(1.52,1.20,at.y)*.85);
 if(part>.5&&part<1.5)fur=mix(fur,vec3(.165,.105,.066),.55);
 {float w=smoothstep(-.56,-.65,at.x+.04*(noise(at.zy*19.)-.5))*smoothstep(.77,.86,at.y)*step(part,.5);fur=mix(fur,vec3(.50,.36,.21),w*.85);}if(part>6.5&&part<7.5)fur=under>.5?vec3(.52,.40,.25):vec3(.20,.095,.042);
 if(part>1.5&&part<2.5)fur=vec3(.028);if(part>2.5&&part<3.5)fur=vec3(.155,.085,.046);
 if(part>3.5&&part<4.5)fur=at.y<.1?vec3(.028):mix(vec3(.080,.050,.030),vec3(.34,.27,.18),smoothstep(1.90,2.35,at.y))*(.75+.5*noise(at.xy*19.));}`
const pack:Pack={name:'Red deer of the moor',all:hindsOf,begun,from:1700,to:2020,told:[1800,1960],alert:1806,forms:(b,low)=>low?[b.size[1]]:[b.size[0],b.size[1]],coat:['red deer',fur],breath:.5}
export const hinds:Plan={
 claim(r,keep){const p:[number,number,number]=[0,0,0];for(const o of hindsOf(r,false).filter((_,i)=>i%4===0))for(let s=0;s<o.long;s+=8){along(o,s,p);if(!keep.some(k=>k.r>=4&&Math.hypot(k.x-p[0],k.v-p[1])<2.5))keep.push({x:p[0],v:p[1],r:5})}},
 raise:packed(pack)
}
