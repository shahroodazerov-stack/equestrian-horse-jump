// Where a round in Shanghai begins: the hall under the gate end from which the horses go up to the sand. Bare concrete with round columns,
// pads of navy canvas on them as high as a horse's shoulder, a path of brown rubber stones, pipes and a duct under the ceiling, tubes of light,
// and at its end the wide door of the hall where they are ridden in. No photograph shows it from inside; seen from the ring it was open sky.
import {group} from '../mesh'
import {lamp} from '../bulbs'
import {Body,type P3} from './body'
import {lit,type Lamp} from './real/rooms'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {sin,floor,round,min,PI}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// The gate lies on x -19, the way in under the seats ends at z 75.6.
const X=-19,L=-31,R=-9,A=75.55,B=108,H=4.7
export function way(s:Stage){
 const {low}=s,b=new Body(),root=group(s.root),lights=group(s.root),wall=()=>paint('concrete',0x9b9d9e),band=()=>paint('render',0x2a3350),lid=()=>paint('concrete',0x77797a),zinc=()=>paint('zinc',0xa9adae),steel=()=>paint('steel',0x33363b),navy=()=>paint('canvas',0x1d2c57);root.name='Hall behind the gate'
 // Walls in lengths of four metres as they were cast, a dark band along their foot.
 const run=(p:P3,q:P3,y0:number,y1:number,m:()=>ReturnType<typeof paint>)=>{const l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=low?1:Math.max(1,round(l/4)),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[2]+(q[2]-p[2])*t];for(let i=0;i<n;i++){const k=.90+.16*hash(i,p[0]+q[2]);b.hue=[k,k,k];b.quad(m(),at(i/n,y0),at((i+1)/n,y0),at((i+1)/n,y1),at(i/n,y1))}b.hue=undefined}
 const side=(p:P3,q:P3)=>{run(p,q,1.25,H,wall);run(p,q,0,1.25,band)}
 side([L,0,B],[L,0,A]);side([R,0,A],[R,0,B]);side([L,0,A],[-28.9,0,A]);side([-12.1,0,A],[R,0,A]);run([-28.9,0,A],[-12.1,0,A],3.75,H,wall)
 const d0=X-2.8,d1=X+2.8,h=3.9;side([R,0,B],[d1,0,B]);side([d0,0,B],[L,0,B]);run([d1,0,B],[d0,0,B],h,H,wall)
 // The way under the seats, from the hall to the gate, gets the same walls, a ceiling and light of its own.
 {const high=(z:number)=>1.76+(z-59.8)/15.8*2.6,n=low?1:4,z0=60.1,z1=A;for(const f of [1,-1])for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,c=z0+(z1-z0)*(i+1)/n,x=f>0?-28.96:-12.04,[p,q]=f>0?[c,a]:[a,c],k=.90+.16*hash(i,f);b.hue=[k,k,k];b.quad(band(),[x,.03,p],[x,.03,q],[x,1.25,q],[x,1.25,p]);b.quad(wall(),[x,1.25,p],[x,1.25,q],[x,min(3.75,high(q)),q],[x,min(3.75,high(p)),p])}b.hue=undefined
  b.quad(lid(),[-29,3.735,64.7],[-12,3.735,64.7],[-12,3.735,A],[-29,3.735,A],[1,0,0]);for(let i=0;i<n;i++){const a=60+(A-1-60)*i/n,c=60+(A-1-60)*(i+1)/n,k=.88+.14*hash(i,21);b.hue=[k,k,k];b.quad(paint('render',0x7f8183),[-29,.04,c],[-12,.04,c],[-12,.04,a],[-29,.04,a],[1,0,0])}b.hue=undefined
  for(const x of [-25.6,-21.6,-16.4,-13.4])for(const z of [67.2,71.6]){b.slab(steel(),x,3.66,z,.16,.07,1.55,'');lamp(lights,x,3.61,z,.10,.03,1.45)}}
 // Between the way in and the end of the seats beside it a wall under the beam, and the floor goes on to it.
 run([-9.4,0,64.8],[-12.04,0,64.8],1.25,5.7,wall);run([-9.4,0,64.8],[-12.04,0,64.8],0,1.25,band);b.quad(paint('render',0x7f8183),[-12,.036,64.9],[-9.4,.036,64.9],[-9.4,.036,60.02],[-12,.036,60.02],[1,0,0])
 // The slab over it with its beams, and a roof on top for whoever looks down from the last row.
 b.quad(lid(),[L,H,A],[R,H,A],[R,H,B],[L,H,B],[1,0,0]);b.quad(paint('concrete',0x8d8f8f),[L-.3,H+.3,B+.3],[R+.3,H+.3,B+.3],[R+.3,H+.3,A],[L-.3,H+.3,A],[1,0,0])
 for(const [p,q] of [[[L-.3,0,A],[L-.3,0,B+.3]],[[L-.3,0,B+.3],[R+.3,0,B+.3]],[[R+.3,0,B+.3],[R+.3,0,A]]] as [P3,P3][])run(p,q,0,H+.3,wall)
 for(let i=0;i<5;i++){const z=79.6+7*i;b.slab(lid(),(L+R)/2,H-.24,z,R-L,.48,.5,'t');for(const x of [-25.2,-12.8]){b.turn(wall(),x,z,[[.35,0],[.35,H-.3]],low?8:18);b.turn(navy(),x,z,[[.43,.06],[.44,1.9],[.40,2.02],[.35,2.03]],low?8:18);if(!low)for(const y of [.5,1.15,1.75])b.turn(paint('canvas',0x101a38),x,z,[[.445,y-.03],[.452,y],[.445,y+.03]],18)}}
 // Floor: sealed concrete in fields, the path of rubber stones laid over it, a kerb of steel to both sides.
 const nx=low?1:5,nz=low?1:7;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x0=L+(R-L)*i/nx,x1=L+(R-L)*(i+1)/nx,z0=A-1+(B-A+1)*j/nz,z1=A-1+(B-A+1)*(j+1)/nz,k=.92+.14*hash(i,j);b.hue=[k,k,k];b.quad(paint('render',0x7f8183),[x0,.045,z1],[x1,.045,z1],[x1,.045,z0],[x0,.045,z0],[1,0,0])}
 b.quad(paint('render',0x241f1d),[X-2.25,.062,B+2],[X+2.25,.062,B+2],[X+2.25,.062,61.6],[X-2.25,.062,61.6],[1,0,0])
 const w=2.25,ns=low?1:9,nl=low?1:53,z0=61.6,z1=B+2;for(let i=0;i<ns;i++)for(let j=0;j<nl;j++){const x0=X-w+2*w*i/ns,x1=X-w+2*w*(i+1)/ns,a=z0+(z1-z0)*j/nl,c=z0+(z1-z0)*(j+1)/nl,k=.74+.42*hash(i+j*.37,j)*hash(j,2+i)+.10*hash(i,j);b.hue=[k,k*.98,k*.96];b.quad(paint('render',0x54403a),[x0+.006,.07,c-.006],[x1-.006,.07,c-.006],[x1-.006,.07,a+.006],[x0+.006,.07,a+.006],[1,0,0])}b.hue=undefined
 for(const e of [-1,1])b.slab(steel(),X+e*(w+.03),.055,(z0+z1)/2,.05,.05,z1-z0,'b')
 // Under the ceiling: a duct with its bands, a tray of cables, the red pipe of the sprinklers with a head every three metres.
 b.slab(zinc(),-28.6,3.75,(A+B)/2,1.1,.62,B-A-.4,'');if(!low)for(let z=A+1;z<B;z+=1.5)b.slab(zinc(),-28.6,3.75,z,1.16,.68,.05,'');b.slab(steel(),-10.6,4.1,(A+B)/2,.5,.09,B-A-.4,'')
 {const red=paint('steel',0x9c2f27);b.pipe(red,[[-22.9,4.12,A+.2],[-22.9,4.12,B-.2]],.055,low?4:8);if(!low)for(let z=A+1.6;z<B;z+=3)b.pipe(red,[[-22.9,4.12,z],[-22.9,3.98,z]],.02,5)}
 for(const x of [-21.6,-16.4])for(let z=A+1.6,i=0;z<B-1;z+=3.5,i++){b.slab(steel(),x,4.05,z,.16,.07,1.55,'');lamp(lights,x,4.0,z,.10,.03,1.45);if(!low)for(const u of [-.6,.6])b.pipe(steel(),[[x,4.08,z+u],[x,H-.02,z+u]],.008,3)}
 // The shutter of the door is rolled up under its box. Behind it the sand of the hall where they are ridden in, and one fence there.
 b.slab(steel(),X,h+.28,B-.25,6.1,.56,.5,'');for(const x of [d0,d1])b.slab(steel(),x,h/2,B-.06,.16,h,.2,'b');b.slab(paint('sheet',0x8f959a),X,h-.12,B-.1,5.5,.3,.06,'')
 const x0=-37,x1=-3,far=134,top=7.4,white=()=>paint('render',0xc9c8c3),boards=()=>paint('timber',0x9a7750);b.quad(paint('render',0xb39a75),[x0,.05,far],[x1,.05,far],[x1,.05,B],[x0,.05,B],[1,0,0]);b.quad(lid(),[x0,top,B],[x1,top,B],[x1,top,far],[x0,top,far],[1,0,0])
 for(const [p,q] of [[[x1,0,far],[x0,0,far]],[[x0,0,far],[x0,0,B]],[[x1,0,B],[x1,0,far]]] as [P3,P3][]){run(p,q,1.7,top,white);run(p,q,0,1.7,boards)}
 for(let i=0;i<4;i++){const z=112+6*i;b.slab(steel(),(x0+x1)/2,top-.35,z,x1-x0,.35,.22,'t');for(const x of [-31,-23,-15,-8]){b.slab(steel(),x,top-.62,z+2.6,.5,.1,.5,'');lamp(lights,x,top-.69,z+2.6,.42,.03,.42)}}
 {const z=121,pole=(y:number)=>{for(let i=0;i<5;i++)b.pipe(paint('timber',i%2?0xe9e6de:0x22356b),[[X-1.75+.7*i,y,z],[X-1.05+.7*i,y,z]],.05,low?4:7)};for(const e of [-1,1]){b.slab(paint('timber',0xe9e6de),X+e*1.95,.8,z,.1,1.6,.1,'b');b.slab(paint('timber',0xe9e6de),X+e*1.95,.05,z,.12,.1,.8,'b')}for(const y of [.4,.75,1.1])pole(y)}
 // What stands about where people work: cases on wheels, a bench, a board with the starting order, buckets, a broom, a barrow.
 for(const [x,z,a,c,d,k] of [[-10.1,82.4,1.2,.9,.75,0],[-10.1,83.8,1.2,.9,.75,0],[-10.15,83.1,1.1,1.55,.7,1],[-10.2,86,.8,1.1,.7,0],[-29.9,84.8,.7,.8,1.6,0],[-29.9,91.2,.75,1.2,1.1,0]] as const){const y=k?1.3:c/2+.12;b.slab(paint('fibre',k?0x2b3a63:0x22252a),x,y,z,a>1?.75:a,k?.7:c,a>1?a:d,'');if(!low){for(const e of [-1,1])for(const f of [-1,1])b.slab(zinc(),x+e*(a>1?.375:a/2),y,z+f*(a>1?a/2:d/2),.045,k?.72:c+.02,.045,'')}}
 {const m=paint('timber',0xa98357);b.slab(m,-29.6,.45,97.6,.42,.05,3.2,'');for(const z of [96.3,97.6,98.9])b.slab(steel(),-29.6,.22,z,.36,.44,.05,'b');b.slab(m,-29.86,.85,97.6,.04,.3,3.2,'')}
 b.slab(paint('fibre',0xf0f0ec),-9.08,1.95,90.4,.05,1.2,1.8,'');b.slab(steel(),-9.05,1.95,90.4,.04,1.28,1.88,'');if(!low)for(let i=0;i<13;i++)b.slab(paint('fibre',0x3a3d44),-9.112,2.42-.078*i,90.45+.12*hash(i,3),.004,.028,1.0+.45*hash(i,1),'')
 for(const [x,z,c] of [[-13.6,79.1,0x27518c],[-13.4,80.2,0x27518c],[-24.4,86.0,0x1f6a46],[-24.6,93.4,0x2b2d30]] as const){b.turn(paint('fibre',c),x,z,[[.13,.05],[.165,.36],[.175,.37]],low?7:12);b.turn(paint('fibre',0x14171b),x,z,[[.16,.30],[0,.30]],low?7:12)}
 b.bar(paint('timber',0xb69664),[-10,.05,80.1],[-9.25,1.55,80.3],.03,.03);b.slab(paint('fibre',0x8a2f2a),-10.05,.1,80.1,.12,.12,.5,'')
 // A steel door to the stairs, and the hydrant in its red box beside it.
 for(const z of [101.2,86.9]){b.slab(paint('steel',0x6d747b),-30.97,1.1,z,.08,2.2,1.9,'b');b.slab(steel(),-30.94,1.1,z,.06,2.2,.03,'b');b.slab(zinc(),-30.9,1.05,z+.14,.06,.05,.16,'');lamp(lights,-30.92,2.42,z,.05,.16,.42)}
 b.slab(paint('steel',0xa3241f),-30.88,1.15,103.4,.22,1.0,.8,'');b.slab(paint('steel',0xa3241f),-9.12,1.15,96.4,.22,1.0,.8,'')
 b.into(root);settle(root,{cell:90})
 const k=s.night?.46:.50,back=s.night?.68:k,all:Lamp[]=[];for(const z of [64.5,70,76,82.6,90,98])all.push({at:[X,2.5,z],k:z>80?back:k});for(const x of [-28.5,-9.8])all.push({at:[x,2.6,90],k:back*.8});for(const x of [-28,-12])all.push({at:[x,4.2,119],k:back*2.4});lit(root,all,[1,.97,.90],{box:[-60,75.6,30,170],left:.05,soft:7})
 for(const [x,z,yaw] of [[-23.4,81.6,1.2],[-14.6,86.4,-1.7],[-13.9,87.2,-2.1],[-24.1,95.2,2.6]] as const)s.guests.push({x,y:.05,z,yaw,size:.94+.12*hash(x,z),width:.92+.14*hash(z,x),kind:floor(hash(x,1)*8),shirt:floor(hash(z,1)*3),phase:hash(x,2)*2*PI,lean:0,shade:.9,row:0,seated:false})
}
