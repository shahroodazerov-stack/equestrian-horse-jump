// The way out of the riding hall of Baji Koen: horses are ridden in there before they go to the ring, and come out through a door as wide
// as a tractor. Behind it a short way under the foyer with rubber on the floor, then the hall: brown sand, boards of timber as high as a
// knee in the saddle, white walls with a band of light sheet, dark girders under the roof. Every round begins here.
import {group} from '../mesh'
import {lamp} from '../bulbs'
import {Body,type P3} from './body'
import type {Yard} from './tokyo-houses'
import {lit,type Lamp} from './real/rooms'
import {paint,settle} from './surfaces'

const {sin,cos,floor,round,PI}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// In the frame of the hall: x runs along its front to the left of the rider, z out to the ring. The lane of the riders lies on x 30.
const X=30,W=2.75,H=4.15
export function door({low,root}:Yard,l:number,r:number,dark:boolean){
 // Beside the hall, not in it: what is settled twice loses its colours.
 const b=new Body(),room=group(root.parent!);room.position.copy(root.position);room.rotation.copy(root.rotation)
 const x0=X-W,x1=X+W,steel=()=>paint('steel',0x2b2d31),plaster=()=>paint('render',0xb7b1a5),board=()=>paint('timber',0x8b6b49),mat=paint('fibre',0x2d2c2c),sand=paint('render',0x92795a),lid=()=>paint('render',0x37342f),galv=()=>paint('zinc',0xa3a7a8),lights=group(root)
 // The brick round it stands in tokyo-under.ts. A frame of steel, and the leaf of ribbed sheet on its rail, slid to one side.
 for(const x of [x0,x1])b.slab(steel(),x,H/2,-.1,.16,H,.44,'b');b.slab(steel(),X,H+.06,-.1,x1-x0+.16,.18,.44,'')
 b.bar(galv(),[x0-5.7,H+.34,.24],[x1+.3,H+.34,.24],.10,.14)
 {const a=x0-5.45,c=x0-.05,n=low?1:18;b.slab(paint('sheet',0x50545c),(a+c)/2,H/2+.06,.2,c-a,H+.1,.07,'');if(!low)for(let i=0;i<=n;i++)b.slab(paint('sheet',0x5b6068),a+(c-a)*i/n,H/2+.06,.25,.05,H+.1,.04,'tbk');for(const y of [.12,H*.52,H])b.slab(steel(),(a+c)/2,y,.26,c-a,.12,.05,'k');for(const x of [a+.6,c-.6])b.slab(steel(),x,H+.24,.24,.18,.3,.09,'');b.slab(galv(),c-.35,1.3,.31,.05,.5,.05,'')}
 // Light walls with boards below: the way under the foyer.
 const Z=-9,side=(x:number,face:number,z0:number,z1:number,y0:number,y1:number,m:ReturnType<typeof paint>)=>face>0?b.quad(m,[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]):b.quad(m,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]),P0=x0-1.1,P1=x1+1.1
 for(const [x,f] of [[P0,1],[P1,-1]] as const){
  side(x,f,Z,-.28,1.5,5.1,plaster());b.slab(board(),x+f*.05,.76,(Z-.28)/2,.1,1.5,-Z-.28,'b');b.slab(steel(),x+f*.08,1.54,(Z-.28)/2,.16,.07,-Z-.28,'')
  if(!low)for(let z=-1.4;z>Z;z-=1.9)b.slab(paint('timber',0x755839),x+f*.115,.76,z,.03,1.46,.10,'b')}
 for(const [a,c] of [[P0,x0],[x1,P1]] as const)b.quad(plaster(),[c,0,-.29],[a,0,-.29],[a,5.1,-.29],[c,5.1,-.29])
 b.quad(plaster(),[x1,H,-.29],[x0,H,-.29],[x0,5.1,-.29],[x1,5.1,-.29]);b.quad(lid(),[P0,5.1,Z],[P1,5.1,Z],[P1,5.1,-.28],[P0,5.1,-.28],[1,0,0])
 b.quad(paint('concrete',0x827d74),[P0,.055,.3],[P1,.055,.3],[P1,.055,Z],[P0,.055,Z],[1,0,0]);for(let i=0;i<(low?1:7);i++){const n=low?1:7,a=.2+(Z-.2)*i/n,c=.2+(Z-.2)*(i+1)/n,k=.9+.25*hash(i,3);b.hue=[k,k,k];b.quad(mat,[X-1.9,.075,a],[X+1.9,.075,a],[X+1.9,.075,c+.02],[X-1.9,.075,c+.02],[1,0,0])}b.hue=undefined
 for(let i=0;i<3;i++){b.slab(steel(),X,4.98,-1.8-2.8*i,1.7,.09,.22,'');lamp(lights,X,4.92,-1.8-2.8*i,1.5,.03,.12)}
 b.pipe(galv(),[[P0+.3,4.8,-.4],[P0+.3,4.8,Z]],.06,low?4:7);b.pipe(paint('steel',0x9b3a30),[[P1-.35,4.72,-.4],[P1-.35,4.72,Z]],.045,low?4:7)
 // ---- the hall itself. Its roof comes down from thirteen metres to eight.
 const L=l+.35,R=r-.35,B=-68.5,top=(z:number)=>12.9+(z+9)*.094
 b.quad(sand,[L,.07,Z],[R,.07,Z],[R,.07,B],[L,.07,B],[1,0,0])
 // Where the horses go the sand is dark and damp, a wide oval and a line across.
 if(!low)for(let i=0;i<34;i++){const a=i/34*2*PI,c=(i+1)/34*2*PI,m=(L+R)/2,q=(B+Z)/2,P=(t:number,k:number):P3=>[m+(R-L-7)/2*k*cos(t),.085,q+(Z-B-7)/2*k*sin(t)];b.hue=[.80,.78,.76];b.quad(sand,P(a,1.06),P(c,1.06),P(c,.93),P(a,.93))}b.hue=undefined
 const rim=(a:P3,c:P3,h=1.6)=>{const n=low?1:round(Math.hypot(c[0]-a[0],c[2]-a[2])/3);for(let i=0;i<n;i++){const u=(t:number,y:number):P3=>[a[0]+(c[0]-a[0])*t,y,a[2]+(c[2]-a[2])*t],k=.86+.26*hash(i,a[0]+c[2]);b.hue=[k,k,k];b.quad(board(),u(i/n,0),u((i+1)/n,0),u((i+1)/n,h),u(i/n,h))}b.hue=undefined;b.bar(paint('timber',0x6d5236),[a[0],h,a[2]],[c[0],h,c[2]],.16,.08)}
 // Back, left, right, and to both sides of the way in: what is seen of them faces the sand.
 rim([L,0,B+.25],[R,0,B+.25]);rim([L+.25,0,Z],[L+.25,0,B]);rim([R-.25,0,B],[R-.25,0,Z])
 b.quad(plaster(),[L,1.6,B],[R,1.6,B],[R,top(B),B],[L,top(B),B]);for(const [x,f] of [[L,1],[R,-1]] as const){const A:[P3,P3,P3,P3]=f>0?[[x,1.6,Z],[x,1.6,B],[x,top(B),B],[x,top(Z),Z]]:[[x,1.6,B],[x,1.6,Z],[x,top(Z),Z],[x,top(B),B]];b.quad(plaster(),...A)}
 // The band of light sheet in the back wall, bay by bay, with posts between.
 const bright=paint('fibre',0xe9eeec);for(let i=0;i<12;i++){const x=L+(R-L)*(i+.5)/12,w=(R-L)/12-.5,k=.92+.14*hash(i,7);b.hue=[k,k,k];b.quad(bright,[x-w/2,3.3,B+.04],[x+w/2,3.3,B+.04],[x+w/2,6.1,B+.04],[x-w/2,6.1,B+.04]);b.hue=undefined;if(!low)b.slab(galv(),x,4.7,B+.06,w,.06,.05,'k')}
 b.quad(paint('render',0x6f6a62),[L,top(B),B],[R,top(B),B],[R,top(Z),Z],[L,top(Z),Z],[1,0,0])
 // Girders of tube across it, lamps like buckets in rows between them.
 for(let i=0;i<9;i++){const z=Z-3-i*6.9,y=top(z)-.15;b.bar(paint('steel',0x8f9496),[L,y,z],[R,y,z],.2,.22);b.bar(paint('steel',0x8f9496),[L,y-1.5,z],[R,y-1.5,z],.16,.16);if(!low)for(let k=0;k<20;k++){const a=L+(R-L)*k/20,c=L+(R-L)*(k+1)/20;b.bar(paint('steel',0x8f9496),[a,k%2?y:y-1.5,z],[c,k%2?y-1.5:y,z],.08,.08,false)}
  if(i<8)for(let k=0;k<6;k++){const x=L+(R-L)*(k+.5)/6;b.turn(paint('fibre',0x54585b),x,z-3.4,[[.10,y-1.05],[.30,y-1.5]],low?5:9);lamp(lights,x,y-1.5,z-3.4,.42,.04,.42)}}
 // What stands about in it: two fences for the last jumps, a mounting block, a barrow, chairs for whoever watches.
 const pole=(x:number,y:number,z:number,n:number,c:number)=>{for(let i=0;i<n;i++)b.pipe(paint('timber',i%2?0xe8e5dc:c),[[x-1.75+3.5*i/n,y,z],[x-1.75+3.5*(i+1)/n,y,z]],.05,low?4:7)}
 const stand=(x:number,z:number,c:number,h:number)=>{const m=paint('timber',c);b.bar(m,[x,0,z],[x,h,z],.1,.1);for(const [dx,dz] of [[.4,0],[-.4,0],[0,.4],[0,-.4]])b.bar(m,[x,.05,z],[x+dx,.05,z+dz],.08,.08)}
 for(const [z,c,hs] of [[-24,0xb5342b,[.35,.72,1.1]],[-40,0x2a5590,[.4,.8,1.2]],[-41.3,0x2a5590,[1.24]]] as const){for(const e of [-1,1])stand(21.5+e*1.9,z,0xeae7df,1.65);for(const [i,h] of hs.entries())pole(21.5,h,z,5+i%2,c)}
 b.slab(paint('timber',0x9a7a55),P1+1.3,.22,Z-1.5,.9,.44,1.2,'b');b.slab(paint('timber',0x9a7a55),P1+1.3,.6,Z-1.8,.9,.34,.6,'b')
 if(!low)for(let i=0;i<7;i++){const x=P1+3+.62*i,z=Z-1.1-.1*hash(i,2),m=paint('fibre',0xdfe0dc);b.slab(m,x,.45,z,.44,.04,.42);b.slab(m,x,.68,z+.21,.44,.42,.03);for(const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])b.pipe(galv(),[[x+u,0,z+v],[x+u,.45,z+v]],.013,3)}
 room.name='Inside of the riding hall';b.into(room);settle(room,{cell:90})
 // The lamps that hang in it, a few for many: the way under the foyer, then the sand.
 const k=dark?.55:.95,all:Lamp[]=[-1.8,-4.6,-7.4].map(z=>({at:[X,2.7,z] as P3,k}));for(const z of [-17,-35,-55])for(const x of [29,5,-20])all.push({at:[x,6.2,z],k:k*1.5});lit(room,all,[1,.95,.85],{box:[-60,83,60,175],left:.04,soft:6})
}
