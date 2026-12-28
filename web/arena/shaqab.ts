// Al Shaqab, Doha: the great outdoor arena in the week of the CHI in February, at night.
//
// The ring is that of the course plans of 2026: 120 by 80 m, the gate in the short side at the left. The long shell of
// the roof is open over it. On the left it is low and stands on slanted pillars behind eight rows of seats; on the
// right it is ten metres higher and lies on a house with three great windows. Heights and places were worked out from
// photographs and a picture from the air: arenas/real/doha/venue.md. Metres of the game, z towards the gate.
import {atHome} from './real/yard'
import type {LampOf} from '../engine/render/lamps'
import {group} from '../mesh'
import {Body,type P3} from './body'
import type {Setting} from './places'
import {ledSheet} from './real/led'
import {lit,type Burning} from './real/rig'
import {hallScreen} from './real/screen'
import type {Built,Stage} from './real/stage'
import {burning,ceiling,edge,Glow,half,left,mid,right,roof,see,step} from './shaqab-roof'
import {glazing,guests,handrail,longhouse,lounges,seats,walk} from './shaqab-house'
import {cloth,crest,flags,nations,pictures,rail,wall,type Put,type Sign} from './shaqab-signs'
import {paint,settle} from './surfaces'

const {PI,min,sin,cos}=Math
const gate={x:-14.8,z:60.6,w:5.6,h:5.2},screen={x:-34.6,y:6.4,z:65.4,w:8.9,h:5,yaw:PI-.12}

function* whole(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,7)
 const {root,low}=s,b=new Body(),glow=new Glow(),arena=group(root);arena.name='Al Shaqab'
 const led=ledSheet([rail,cloth,wall,flags],{metres:24,gain:.8})
 // Written down the way the boards run, seen from outside. Whoever rides reads them from the sand, so they start at the other end.
 const line=(p:Parameters<typeof led.strip>[0],o:Parameters<typeof led.strip>[1])=>led.strip([...p].reverse(),o)
 yield
 const lamps=roof(b,glow,low)
 yield
 const {lamps:own,panes}=lounges(s,b,glow)
 seats(s,b)
 yield
 const signs:Sign[]=[],put:Put=(p,y,h,what,gain=.7)=>signs.push({p,y,h,what,gain})
 walk(s,b,glow,put);longhouse(s,b,glow,put)
 yield
 leftSide(s,b,put);gateSide(s,b,put)
 grounds(b,low)
 b.into(arena);settle(arena,{cell:low?0:46});arena.traverse(m=>{m.castShadow=false})
 yield
 // ---- The boards. Light on the long sides, printed cloth at the short ends, a hoarding beside the gate.
 line([[40-.06,58],[40-.06,-58]],{y:.12,h:.92,row:0,from:3,pace:-.35,gain:.95});line([[-40+.06,-59.6],[-40+.06,59.6]],{y:.12,h:.92,row:0,from:14,pace:-.35,gain:.95})
 line([[40,-60+.06],[-40,-60+.06]],{y:.10,h:1.0,row:1,metres:32,from:2.6,gain:.52});line([[-40,60-.06],[gate.x-gate.w/2,60-.06]],{y:.10,h:1.0,row:1,metres:32,from:9,gain:.52});line([[gate.x+gate.w/2,60-.06],[40,60-.06]],{y:.10,h:1.0,row:1,metres:32,from:20.4,gain:.52})
 line([[gate.x+gate.w/2+.4,62.9],[19.6,62.9],[37.6,61.6]],{y:.05,h:2.3,row:2,metres:20,from:.4,gain:.60});line([[-39.4,62.7],[gate.x-gate.w/2-.5,62.7]],{y:.05,h:2.3,row:2,metres:20,from:9.4,gain:.60})
 // Flags of the nations under both bridges, before the first girder. They hang still, each a little turned.
 for(const e of [-1,1])for(let i=0;i<14;i++){const x=-27+i*4.35+.25*sin(i*4.7+e),z=mid+e*(half+2.35),t=.05*sin(i*2.3+e),y=ceiling(x,z)-.35,k=(i*(e>0?1:1)+(e>0?0:14))%nations.length;led.strip([[x+.87*-e*cos(t),z+.87*sin(t)],[x-.87*-e*cos(t),z-.87*sin(t)]],{y:y-3.7,h:3.7,row:3,metres:nations.length*1.74,from:k*1.74,gain:.62})}
 s.sc.add(led.build(),pictures(signs),glow.mesh());if(!low)s.sc.add(glazing(panes))
 yield
 const fire:Burning[]=burning(low?lamps.filter((_,i)=>i%2<1):lamps);for(const l of own)fire.push({at:l.at,aim:l.aim,size:.22,colour:[.94,.97,1],halo:3,power:1.4,glare:4})
 fire.push(...masts(low));lit(s.sc,fire)
 return {
  things:(s.floor.stands??[]).map(([x,z,r])=>({x,z,r,h:r>4?.2:1.2})),
  screens:[{x:screen.x,y:screen.y,z:screen.z,yaw:screen.yaw,w:screen.w,h:screen.h}],
  board:hallScreen({aspect:screen.w/screen.h,side:.2,bright:1.7,dark:'#2c1553',colour:'#9d8adb',title:'Grand Prix of Doha',crest}),
  show:{
   lamps:floods(),ground:4.4,ring:[36,56],
   key:{from:[-24,34,8],power:4.4,colour:0xf0f4ff,shadow:.62,ring:[40.3,60.2,60.2]},
   fill:{sky:0x3c4266,ground:0x62627a,power:.13},mirror:.11,exposure:1.85,fog:{colour:0x2a2c48,density:.0040},black:.006
  }
 }
}
// Of the survey round it all nothing stays that this file builds itself: the shell, the tents, the walls at its foot.
export const doha:Setting={fair:null,whole,land:{keep:(x,z)=>!(x>-128&&x<206&&z>-94&&z<92),
 // Houses of prayer have no steeple here, and the college no slate.
 town:b=>b.k===5||b.k===9?{...b,k:1,r:0,h:min(b.h,11)}:b}}

// ---------------------------------------------------------------- what gives light
// Rows of floods on all four edges. Two dozen of them stand for the hundreds that one sees.
function floods():LampOf[]{
 const l:LampOf[]=[],cold=7000
 for(let i=0;i<7;i++){const z=mid-38.5+i*12.8;l.push({at:[-48,edge(left,z)+4,z],aim:[-20,0,mid+(z-mid)*1.16],power:3.0,beam:74,field:112,spill:.02,kelvin:cold,size:1.6});l.push({at:[right-.5,edge(right,z)-.6,z],aim:[6,0,mid+(z-mid)*1.16],power:2.2,beam:74,field:112,spill:.02,kelvin:cold,size:1.6})}
 for(const e of [-1,1])for(const x of [-26,-6,14,30])l.push({at:[x,edge(x,mid+e*half)-.6,mid+e*half],aim:[x*.8,0,mid+e*22],power:2.1,beam:78,field:118,spill:.02,kelvin:cold,size:1.6},{at:[x,ceiling(x,mid+e*(half+6))-1.2,mid+e*(half+6)],aim:[x*.9,0,e*59],power:1.0,beam:90,field:130,spill:.02,kelvin:cold,size:1.6})
 // The seats on both sides, from the banks beside the blades and from the frames.
 for(let i=0;i<5;i++){const z=mid+(i-2)*step;l.push({at:[-50,ceiling(-50,z)-1.4,z],aim:[-50,3,z],power:.10,beam:84,field:130,spill:.01,kelvin:cold,size:1});l.push({at:[43,ceiling(43,z)-2,z],aim:[55,4,z],power:.13,beam:80,field:120,spill:.01,kelvin:cold,size:1.4})}
 // What the pale sand throws back up to the ceilings, and the violet behind the pillars.
 for(const [x,ps,to,far] of [[-32,.86,1.2,36],[32,.76,1.5,52]] as const)for(let i=0;i<5;i++)l.push({at:[x,.25,mid-42+21*i],aim:[x*to,26,mid-42+21*i],beam:120,field:178,spill:0,power:ps,tint:[.93,.94,1.18],size:14,reach:far,soft:true})
 for(let i=0;i<6;i++){const z=mid+(i-2.5)*16.5;l.push({at:[-66-3*(i%2),6,z],aim:[-78,20,z+4*(i%2?1:-1)],power:26,beam:58,field:104,spill:.01,tint:[.22,.075,1],size:1.4,reach:44,soft:true})}
 return l
}
// The lamps of the streets and of the other rings behind the ends, far away in the dark.
function masts(low:boolean):Burning[]{
 const l:Burning[]=[];for(const [x,y,z] of [[16,17,152],[38,19,171],[58,16,139],[-12,15,190],[74,18,160],[92,13,118],[30,14,-168],[62,16,-151],[-36,15,-190],[88,15,-120],[8,11,-214]] as const)for(let k=0;k<(low?1:3);k++)l.push({at:[x+k*.8,y,z],size:.34,colour:[1,.93,.78],halo:3,power:.8});return l
}
// ---------------------------------------------------------------- left: boxes, the stand of the jury, two signs
function leftSide(s:Stage,b:Body,put:Put){
 const {low}=s,{r,guest}=guests(s,9203),white=paint('render',0xe2dfd8),pale=paint('stone',0xc6bda9),grey=paint('concrete',0x85827c),steel=paint('zinc',0xb2b4b6),dark=paint('render',0x15151a),frame=paint('steel',0xe4e2dd),pane=paint('glass',0x59636b),sofa=paint('canvas',0xe8e4da)
 // The lane between the boards and the wall under the seats, and the hall floor behind the last row.
 b.quad(grey,[-44.4,.012,59],[-40.1,.012,59],[-40.1,.012,-59],[-44.4,.012,-59],[0,0,1]);b.quad(grey,[-72,5.5,40.4],[-51,5.5,40.4],[-51,5.5,-51.6],[-72,5.5,-51.6],[0,0,1])
 {const n=low?6:30;for(let i=0;i<n;i++){const a=-50.6+91.8*i/n,c=-50.6+91.8*(i+1)/n,q=1-.05*((i*7)%4)/2;b.hue=[q,q,q];b.quad(white,[-44.3,0,a+.012],[-44.3,0,c-.012],[-44.3,2.52,c-.012],[-44.3,2.52,a+.012]);b.hue=undefined}}
 for(const [z,e] of [[-51.6,-1],[40.9,1]] as const)see(b,pale,[-44.3,0,z],[-74,0,z],[-74,5.5,z],[-44.3,2.5,z],[-50,2,z+e*20])
 for(const [p,q] of [[-50.4,-10.2],[-1.2,12.4]] as const)handrail(b,[-44.35,2.55,p],[-44.35,2.55,q],low,.9)
 // Stairs of steel down to the lane.
 for(const z of [-46,-31,14.4,36.8]){for(let i=0;i<8;i++)b.slab(steel,-43.9+.001,2.4-.3*i,z+.34*i,.9,.05,.32);if(!low)for(const x of [-44.3,-43.45])b.bar(steel,[x,3.4,z],[x,1.0,z+2.8],.04,.04)}
 // The stairs in the middle, cut into the rows, and the white pod in which the jury sits.
 for(let i=0;i<9;i++)b.slab(white,-44.6-.72*i-.36,.3+.3*i+.001,-5.6,.72,.62+.6*i,6.8,'b')
 for(const z of [-9.4,-1.8])b.slab(white,-47.7,2.9,z,6.6,5.8,.35)
 {
  const x0=-66,x1=-54,z0=-9.4,z1=-1.5,y0=6.8,y1=10.6,n=low?3:6,loop=(inset:number,x:number,rad:number)=>{const o:P3[]=[],a=z0+inset,c=z1-inset,p=y0+inset,q=y1-inset;for(const [cz,cy,t] of [[c-rad,q-rad,0],[a+rad,q-rad,PI/2],[a+rad,p+rad,PI],[c-rad,p+rad,PI*1.5]])for(let i=0;i<=n;i++){const w=t+i*PI/2/n;o.push([x,cy+rad*sin(w),cz+rad*cos(w)])}return o},l=[loop(.5,x0,.9),loop(0,x0+2,1.1),loop(0,x1-.5,1.1),loop(.12,x1,1),loop(.75,x1,.6),loop(.9,x1-.8,.5)],k=l[0].length,mid_:P3=[-60,8.7,-5.5]
  for(let j=1;j<l.length;j++)for(let i=0;i<k;i++){const e=(i+1)%k,A=l[j-1][i],B=l[j-1][e],C=l[j][e],D=l[j][i],m=[(A[1]+C[1])/2,(A[2]+C[2])/2];see(b,white,A,B,C,D,j<5?[m[0]&&x1+(j>3?20:-6),m[0]+(m[0]-mid_[1])*3,m[1]+(m[1]-mid_[2])*3]:[x1,mid_[1],mid_[2]])}
  // Two rooms behind slanted glass, a desk with screens, four people.
  b.leaf(paint('glass',0x2b3a3c),[x1-.75,y0+1.1,z0+.9],[x1-.75,y0+1.1,z1-.9],[x1-.2,y1-.95,z1-.9],[x1-.2,y1-.95,z0+.9]);b.slab(white,-59,6.1,-5.45,2.6,1.5,2.6,'t')
  for(let i=0;i<4;i++)guest(x1-1.6,y0+.7,z0+1.7+i*1.5,PI/2,.8)
 }
 put([[-50.8,31.2],[-50.8,23]],5.75,3.6,'sign',.62);put([[-50.8,-34.2],[-50.8,-42.4]],5.75,3.6,'sign',.62)
 for(const z of [27.1,-38.3]){b.slab(dark,-51.2,7.5,z,.6,3.9,8.5);for(const e of [-3.6,3.6])b.bar(steel,[-51.6,5.5,z+e],[-51.6,9.6,z+e],.12,.12,false)}
 // ---- The boxes towards the gate: two floors one behind the other, violet cloth in front, thin white frames
 for(const [x,y,back] of [[-43.7,3.05,-46.6],[-46.7,4.75,-49.8]] as const){
  const z0=13.6,z1=41,n=9;b.slab(grey,(x+back)/2,y-.08,(z0+z1)/2,x-back,.16,z1-z0);for(let i=0;i<3;i++)put([[x+.03,z1-(z1-z0)*i/3],[x+.03,z1-(z1-z0)*(i+1)/3]],y-.85,.86,'front',.55)
  for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;for(const X of [x-.05,back+.2])b.bar(frame,[X,y,z],[X,y+(X<x-1?1.9:1.12),z],.07,.07,false);b.bar(frame,[x-.05,y+1.12,z],[back+.2,y+1.12,z],.05,.05,false)
   if(i<n){const c=z+(z1-z0)/n;b.leaf(pane,[x-.05,y+.12,z+.1],[x-.05,y+.12,c-.1],[x-.05,y+1.05,c-.1],[x-.05,y+1.05,z+.1]);b.bar(frame,[x-.05,y+1.12,z],[x-.05,y+1.12,c],.05,.07,false);b.slab(sofa,back+.75,y+.24,(z+c)/2,.8,.44,2.2,'b');b.slab(sofa,back+.42,y+.62,(z+c)/2,.2,.5,2.2,'b');if(!low){b.turn(paint('render',0xf0eee8),x-1.1,(z+c)/2,[[.3,y],[.05,y+.04],[.05,y+.68],[.36,y+.7],[0,y+.72]],9)}
    for(let e=0;e<5;e++)if(r()<.62)guest(e<3?back+.8:x-.7-.5*r(),y+(e<3?0:0),z+.45+(e<3?e*.75:r()*2),PI/2+.6*(r()-.5),.95,e<3)}}
 }
 // Black speakers, a camera on its stand, ladders and a hose: what lies in such a lane.
 for(let i=0;i<13;i++){const z=-56+i*8.9+2*r();if(i%3===1){b.slab(dark,-41.4,.42,z,.62,.84,.55,'b')}else if(i%3===2&&!low){for(const e of [0,2.1,4.2])b.bar(dark,[-41.9,1.25,z],[-41.9+.5*sin(e),.02,z+.5*cos(e)],.04,.04,false);b.slab(dark,-41.8,1.42,z,.5,.28,.24);guest(-42.3,.012,z,PI/2,.95,false)}}
 for(let i=0;i<16;i++)guest(-41-2*r(),.012,-55+112*r(),PI/2+.9*(r()-.5),1,false)
}
// ---------------------------------------------------------------- the side with the gate
function gateSide(s:Stage,b:Body,put:Put){
 const {r,guest}=guests(s,3301),violet=paint('steel',0x4b2a86),dark=paint('render',0x101014),steel=paint('steel',0x2c2e33),white=paint('canvas',0xe9e6df),{x,z,w,h}=gate
 // A portal of violet boards, open to a lane between hoardings.
 for(const e of [-1,1]){b.slab(violet,x+e*(w/2-.4),h/2-.4,z+.45,.8,h-.8,.9,'b');put(e<0?[[x-w/2+.8,z-.02],[x-w/2,z-.02]]:[[x+w/2,z-.02],[x+w/2-.8,z-.02]],.1,h-1,'foot',.6)}
 b.slab(violet,x,h-.42,z+.45,w,.86,.9);put([[x+w/2,z-.02],[x-w/2,z-.02]],h-.86,.88,'head',.7)
 for(const e of [-1,1]){b.leaf(dark,[x+e*w/2,0,z+.9],[x+e*(w/2+1.2),0,z+26],[x+e*(w/2+1.2),2.3,z+26],[x+e*w/2,2.3,z+.9]);guest(x+e*(w/2+.75),.01,z-.9,PI,1,false)}
 // Behind the hoarding: lamps on stands, the truss that carries the screen, tents with pointed roofs, a line of trees.
 for(const e of [-1,1])for(const d of [0,.8])b.bar(steel,[screen.x+e*(screen.w/2-.6),0,screen.z+.6+d],[screen.x+e*(screen.w/2-.6),screen.y+screen.h/2+.3,screen.z+.6+d],.10,.10,false)
 {const c=cos(screen.yaw-PI),q=sin(screen.yaw-PI),p=(i:number,j:number,o:number):P3=>[screen.x+c*i*(screen.w/2+.14)+q*o,screen.y+j*(screen.h/2+.14),screen.z-q*i*(screen.w/2+.14)+c*o];see(b,dark,p(-1,-1,.05),p(1,-1,.05),p(1,1,.05),p(-1,1,.05),[0,5,0]);b.leaf(dark,p(-1,1,.05),p(1,1,.05),p(1,1,.7),p(-1,1,.7));for(const i of [-1,1])b.leaf(dark,p(i,-1,.05),p(i,1,.05),p(i,1,.7),p(i,-1,.7))}
 for(const [X,Z] of [[14,70],[20.4,70.4],[26.6,70.1],[33,70.6],[39.4,71],[30,77],[36.6,77.4],[45.4,75]] as const){const q=2.9;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.bar(steel,[X+i*q,0,Z+j*q],[X+i*q,2.7,Z+j*q],.08,.08,false);for(const [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])for(const [r0,y0,r1,y1] of [[1,2.7,.42,3.5],[.42,3.5,.03,5.1]] as const){b.leaf(white,[X+i*q*r0,y0,Z+j*q*r0],[X+k*q*r0,y0,Z+l*q*r0],[X+k*q*r1,y1,Z+l*q*r1],[X+i*q*r1,y1,Z+j*q*r1])}for(const [i,j,k,l] of [[-1,-1,1,-1]])b.leaf(white,[X+i*q,2.35,Z+j*q],[X+k*q,2.35,Z+l*q],[X+k*q,2.72,Z+l*q],[X+i*q,2.72,Z+j*q])}
 for(let i=0;i<30;i++)guest(12+34*r(),.01,63.6+4*r(),PI+1.4*(r()-.5),.7,false)
}
// ---------------------------------------------------------------- the ground, and what stands behind the ends
function grounds(b:Body,low:boolean){
 const paver=paint('precast',0x7b756d),stone=paint('stone',0xc2ae8c),white=paint('render',0xd4d1c8),dark=paint('steel',0x3b3e44)
 // Paving under the whole roof, in four parts round the sand.
 for(const [a,c,p,q] of [[-86,-40.05,-92,92],[40.05,86,-92,92],[-40.05,40.05,-92,-60.05],[-40.05,40.05,60.05,92]] as const)b.quad(paver,[a,-.02,q],[c,-.02,q],[c,-.02,p],[a,-.02,p],[1,0,0])
 // Low walls of yellow stone where the ground rises to the avenue on one side and to the gardens on the other.
 for(const [z,x0,x1,h] of [[-88,-70,-22,3.2],[-91,40,84,4.4],[88,-70,-22,2.8]] as const)b.leaf(stone,[x0,0,z],[x1,0,z],[x1,h,z],[x0,h,z])
 // The bridge for those on foot, a white ribbon in a wide curve on thick posts, with a thin roof over it.
 {const n=low?14:34,at=(i:number):P3=>{const t=i/n,a=-.45+1.75*t;return [-30+104*sin(a)*.95,5.6+1.2*sin(t*PI),-82-34*(1-cos(a*1.15))-8*t]};for(let i=0;i<n;i++){const p=at(i),q=at(i+1);b.bar(white,p,q,3.6,.7,false);b.bar(dark,[p[0],p[1]+1.35,p[2]],[q[0],q[1]+1.35,q[2]],.08,.05,false);b.bar(white,[p[0],p[1]+3.7,p[2]],[q[0],q[1]+3.7,q[2]],4.1,.22,false);if(i%2<1)b.bar(white,[p[0],p[1],p[2]-1.2],[p[0],p[1]+3.7,p[2]-.7],.34,.5,false);if(i%7===3)b.bar(white,[p[0],0,p[2]],[p[0],p[1],p[2]],1.1,1.1,false)}}
}
