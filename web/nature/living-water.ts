// The water that answers, for the shaders. The physics keeps a square of 12.8 m around
// the horse (web/physics/water.ts). Two small sheets carry it to the card:
// liveMap: height over still water, foam, slope along x and along z of the page.
// liveMarks: mud stirred up from the bottom, water that is falling back, wet ground,
// froth that it leaves where it fell.
// Both repeat every 12.8 m, so a place always has the same texel. Mud, rain and wet
// ground are worked out from the records of every splash, so a seek changes nothing.
import * as T from 'three'
import {cell,cells,type Splash,type Water} from '../physics/water'
const n=cells,m=n-1,side=n*cell,{abs,exp,floor,max,min,sqrt}=Math
const data=new Float32Array(4*n*n),marks=new Uint8Array(4*n*n)
const sheet=(a:Float32Array|Uint8Array,type:T.TextureDataType,name:string)=>{
 const t=new T.DataTexture(a as Float32Array<ArrayBuffer>,n,n,T.RGBAFormat,type);t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t
}
const liveMap=sheet(data,T.FloatType,'Living water'),liveMarks=sheet(marks,T.UnsignedByteType,'Marks in the water')
// Half as many bits on the card, and every card can blend between them.
liveMap.internalFormat='RGBA16F'
// liveAt: middle of the square (x and z of the page), half of its side, 1 while it is there.
export const living={liveMap:{value:liveMap},liveMarks:{value:liveMarks},liveAt:{value:new T.Vector4(0,0,side/2-.06,0)}}
// The river under the square: height at its middle, its fall along x and z.
export const liveLevel={value:new T.Vector3()},liveFlow={value:new T.Vector2(1,0)}
export const liveShader=`
 #ifndef LIVE_
 #define LIVE_
 uniform sampler2D liveMap,liveMarks;uniform vec4 liveAt;
 // How much the square has to say here. Its last metre fades out.
 float liveIn(vec2 q){vec2 d=abs(q-liveAt.xy);return liveAt.w*smoothstep(0.,1.,liveAt.z-max(d.x,d.y));}
 vec4 liveOf(vec2 q){float k=liveIn(q);return k>0.?texture2D(liveMap,vec2(q.x,-q.y)*${(1/side).toFixed(7)})*k:vec4(0.);}
 vec4 marksOf(vec2 q){float k=liveIn(q);return k>0.?texture2D(liveMarks,vec2(q.x,-q.y)*${(1/side).toFixed(7)})*k:vec4(0.);}
 #endif
`
// Where the water ends, the cells on land take the height of the water beside them, so
// that a wave runs up the bank instead of stopping at a wall.
const reach=5,height=new Float32Array(n*n),source=new Int32Array(n*n);let shore:number[]=[],shoreKey=''
function banks(rest:Float32Array,i0:number,j0:number){
 const key=i0+' '+j0;if(key===shoreKey)return;shoreKey=key;shore=[]
 for(let k=0;k<n*n;k++)source[k]=rest[k]>0?k:-1
 let edge:number[]=[]
 for(let ring=0;ring<reach;ring++){
  edge=[]
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i;if(source[k]>=0)continue
   const wi=(i-i0)&m,wj=(j-j0)&m
   const a=wi>0?source[j*n+((i-1)&m)]:-1,b=wi<m?source[j*n+((i+1)&m)]:-1,c=wj>0?source[((j-1)&m)*n+i]:-1,d=wj<m?source[((j+1)&m)*n+i]:-1,s=max(a,b,c,d)
   if(s>=0)edge.push(k,s)
  }
  if(!edge.length)break
  for(let e=0;e<edge.length;e+=2)source[edge[e]]=edge[e+1]
  shore.push(...edge)
 }
}
// A soft round spot in one colour of the marks, larger values win slowly.
function spot(channel:number,x:number,v:number,r:number,k:number,i0:number,j0:number){
 const a=max(i0,floor((x-r)/cell)),b=min(i0+m,floor((x+r)/cell)),c=max(j0,floor((v-r)/cell)),d=min(j0+m,floor((v+r)/cell)),q=1/(r*r)
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
  const dx=(i+.5)*cell-x,dv=(j+.5)*cell-v,f=1-(dx*dx+dv*dv)*q;if(f<=0)continue
  const at=4*((j&m)*n+(i&m))+channel;marks[at]+=(255-marks[at])*min(1,k*f*f*(1.5-.5*f))
 }
}
const far=(q:Splash,i0:number,j0:number)=>q.x<i0*cell-1.5||q.v<j0*cell-1.5||q.x>i0*cell+side+1.5||q.v>j0*cell+side+1.5
let blank=true
function remember(all:Splash[],tick:number,i0:number,j0:number){
 let any=false
 for(let k=all.length-1;k>=0;k--){
  const q=all[k],a=(tick-q.tick)/120;if(a<0)continue;if(a>24)break;if(far(q,i0,j0))continue
  if(!any){any=true;marks.fill(0)}
  // A hoof that came down or tore itself loose has opened the bottom.
  if(q.litres>.9&&a<11)spot(0,q.x+q.vx*.03*min(a,1.5),q.v+q.vv*.03*min(a,1.5),.17+.30*sqrt(a),min(.95,.55*q.litres**.5)*min(1,a*9)*exp(-a/3.6),i0,j0)
  const falls=q.up/4.9,b=min(a,falls+.25)
  if(a<falls+.6)spot(1,q.x+q.vx*.45*b,q.v+q.vv*.45*b,.22+.30*q.up*b,min(1,.30+.22*q.litres)*min(1,a*5)*(1-max(0,(a-falls)/.6)),i0,j0)
  // It takes air along. The bubbles come up and stay for some seconds.
  if(a>falls*.35&&a<7)spot(3,q.x+q.vx*.30,q.v+q.vv*.30,.25+.055*q.up*min(2.2,.6+q.litres*.5)+.05*a,min(.9,.14+.27*q.litres)*min(1,(a-falls*.35)*5)*exp(-a/1.9),i0,j0)
  if(q.litres>.9&&a>.2)spot(2,q.x+q.vx*.2,q.v+q.vv*.2,.45+.16*q.up,.5*(1-a/24),i0,j0)
 }
 if(!any&&blank)return
 if(!any)marks.fill(0)
 blank=!any;liveMarks.needsUpdate=true
}
let from:Water|undefined,last=NaN,quiet=true
export const uploads={count:0}
// One picture is about to be drawn: bring the sheets to this moment.
export function lay(water:Water|undefined,tick:number,low:boolean){
 const {liveAt}=living,high=water?.high,foam=water?.foam,rest=water?.rest
 if(!high||!foam||!rest){liveAt.value.w=0;from=undefined;return false}
 if(water===from&&tick===last)return liveAt.value.w>0
 const {i:i0,j:j0}=water!.square
 if(water!==from)shoreKey=''
 from=water;last=tick
 liveAt.value.x=(i0+n/2)*cell;liveAt.value.y=-(j0+n/2)*cell;liveAt.value.w=1
 let top=0;for(let k=0;k<n*n;k+=3)top=max(top,abs(high[k]),foam[k]*.1)
 const still=top<4e-4
 if(!still||!quiet){
  banks(rest,i0&m,j0&m)
  height.set(high);for(let e=0;e<shore.length;e+=2)height[shore[e]]=height[shore[e+1]]*.97
  const h=height,s=1/(2*cell)
  for(let j=0;j<n;j++){
   const up=((j+1)&m)*n,down=((j-1)&m)*n,row=j*n
   for(let i=0;i<n;i++){
    const k=row+i,a=4*k;data[a]=h[k];data[a+1]=foam[source[k]<0?k:source[k]];data[a+2]=(h[row+((i+1)&m)]-h[row+((i-1)&m)])*s;data[a+3]=-(h[up+i]-h[down+i])*s
   }
  }
  liveMap.needsUpdate=true;uploads.count++
 }
 quiet=still
 if(!low)remember(water!.splashes,tick,i0,j0)
 return true
}
export const rested=()=>{last=NaN;from=undefined;living.liveAt.value.w=0}
