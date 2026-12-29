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
import {strolls} from './real/passing'
import {hallScreen} from './real/screen'
import {laid} from './real/edge'
import type {Built,Stage} from './real/stage'
import {burning,ceiling,edge,Glow,half,left,mid,right,roof,see,step} from './shaqab-roof'
import {glazing,guests,handrail,lounges,seats,walk} from './shaqab-house'
import {longhouse} from './shaqab-long'
import {deck,bridge} from './shaqab-bridge'
import {night,poles} from './shaqab-night'
import {cloth,crest,flags,nations,pictures,rail,wall,type Put,type Sign} from './shaqab-signs'
import {paint,settle} from './surfaces'

const {PI,min,sin,cos}=Math,render=2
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
 walk(s,b,glow,put);longhouse(s,b,glow,put);bridge(s,b,glow);const beat=night(s,b,glow)
 yield
 const small=leftSide(s,b,put,panes,glow);gateSide(s,b,put)
 // Over the bridge to the stables and back, and along the back row of the left stand, where the doors to the rooms are.
 strolls(s.sc,[{way:deck.way,y:deck.y,n:9,wide:.9},{way:[[-53.1,-50],[-53.3,-20],[-53.1,10],[-53.2,39]],y:5.512,n:7,wide:.5}],{low,seed:2107})
 grounds(b,low)
 b.into(arena);settle(arena,{cell:low?0:46});arena.traverse(m=>{m.castShadow=false})
 yield
 // ---- The boards. Light on the long sides, printed cloth at the short ends, a hoarding beside the gate.
 line([[40-.06,58],[40-.06,-58]],{y:.12,h:.92,row:0,from:3,pace:-.35,gain:1.35});line([[-40+.06,-59.6],[-40+.06,59.6]],{y:.12,h:.92,row:0,from:14,pace:-.35,gain:1.35})
 line([[40,-60+.06],[-40,-60+.06]],{y:.10,h:1.0,row:1,metres:32,from:2.6,gain:.52});line([[-40,60-.06],[gate.x-gate.w/2,60-.06]],{y:.10,h:1.0,row:1,metres:32,from:9,gain:.52});line([[gate.x+gate.w/2,60-.06],[40,60-.06]],{y:.10,h:1.0,row:1,metres:32,from:20.4,gain:.52})
 line([[gate.x+gate.w/2+.4,62.9],[19.6,62.9],[37.6,61.6]],{y:.05,h:2.3,row:2,metres:20,from:.4,gain:.60});line([[-39.4,62.7],[gate.x-gate.w/2-.5,62.7]],{y:.05,h:2.3,row:2,metres:20,from:9.4,gain:.60})
 for(const e of [-1,1]){const L=laneOf(e);line(e>0?[...L].reverse():L,{y:.06,h:2.28,row:2,metres:20,from:e>0?2.2:11.6,gain:.42})}
 // Flags of the nations under both bridges, before the first girder, each a little turned. The draught over the ring moves them.
 for(const e of [-1,1])for(let i=0;i<14;i++){const x=-27+i*4.35+.25*sin(i*4.7+e),z=mid+e*(half+2.35),t=.05*sin(i*2.3+e),y=ceiling(x,z)-.35,k=(i*(e>0?1:1)+(e>0?0:14))%nations.length;led.strip([[x+.87*-e*cos(t),z+.87*sin(t)],[x-.87*-e*cos(t),z-.87*sin(t)]],{y:y-3.7,h:3.7,row:3,metres:nations.length*1.74,from:k*1.74,gain:.62,hang:.34+.10*sin(i*7.1)})}
 s.sc.add(led.build(),pictures(signs),glow.mesh());if(!low)s.sc.add(glazing(panes))
 yield
 const fire:Burning[]=burning(low?lamps.filter((_,i)=>i%2<1):lamps);for(const l of own)fire.push({at:l.at,aim:l.aim,size:.22,colour:[.94,.97,1],halo:3,power:1.4,glare:4})
 for(const at of small)fire.push({at,aim:[-30,0,at[2]],size:.07,colour:[1,.93,.80],halo:1.6,power:.7,glare:1.6})
 fire.push(...masts(low));lit(s.sc,fire)
 return {
  things:(s.floor.stands??[]).map(([x,z,r])=>({x,z,r,h:r>4?.2:1.2})),
  step:q=>{led.tick(q[0]/120);beat(q[0]/120)},
  screens:[{x:screen.x,y:screen.y,z:screen.z,yaw:screen.yaw,w:screen.w,h:screen.h}],
  board:hallScreen({aspect:screen.w/screen.h,side:.2,bright:1.7,dark:'#351644',colour:'#9d8adb',title:'Grand Prix of Doha',crest}),
  show:{
   // The shell reaches ninety metres to the left and thirty up, and the lamps under it are to be told apart there too.
   lamps:[...floods(),...laneLamps],room:[[-92,0,-66],[52,27,62]],ground:3.0,ring:[36,56],
   // The horse has its shade on the side of the pillars, wide and faint, 0546: the long row over the lounges is the strongest.
   key:{from:[15,40,-7],power:10,colour:0xe6eeff,shadow:1,soft:.17,ring:[40.3,60.2,60.2]},
   fill:{sky:0x45407a,ground:0x625f80,power:.15},mirror:.11,exposure:1.85,most:.98,fog:{colour:0x322e58,density:.0044},black:.006
  }
 }
}
// Of the survey round it all nothing stays that this file builds itself: the shell, the tents, the walls at its foot.
export const doha:Setting={fair:null,whole,land:{gloom:.30,keep:(x,z)=>!(x>-128&&x<206&&z>-94&&z<92),
 // Houses of prayer have no steeple here, and the college no slate.
 // What the floods leave of them is a shape with a window here and there.
 town:b=>({...b,...(b.k===5||b.k===9?{k:1,r:0,h:min(b.h,11)}:{}),own:{walls:[[render,0x2f2c29],[render,0x3a3631],[render,0x272727]],roofs:[[render,0x201f1e]],deck:[render,0x232221],trim:[0x45413a]}})}}

// ---------------------------------------------------------------- what gives light
// Rows of floods on all four edges. Two dozen of them stand for the hundreds that one sees.
function floods():LampOf[]{
 const l:LampOf[]=[],cold=8300
 for(let i=0;i<7;i++){const z=mid-38.5+i*12.8;l.push({at:[-48,edge(left,z)+4,z],aim:[-20,0,mid+(z-mid)*1.16],power:3.6,beam:74,field:112,spill:.02,kelvin:cold,size:1.6});l.push({at:[right-.5,edge(right,z)-.6,z],aim:[6,0,mid+(z-mid)*1.16],power:1.75,beam:74,field:112,spill:.02,kelvin:cold,size:1.6})}
 for(const e of [-1,1])for(const x of [-26,-6,14,30])l.push({at:[x,edge(x,mid+e*half)-.6,mid+e*half],aim:[x*.8,0,mid+e*22],power:2.1,beam:78,field:118,spill:.02,kelvin:cold,size:1.6},{at:[x,ceiling(x,mid+e*(half+6))-1.2,mid+e*(half+6)],aim:[x*.9,0,e*56],power:1.0,beam:70,field:96,spill:.02,kelvin:cold,size:1.6})
 // The seats on both sides, from the banks beside the blades and from the frames.
 for(let i=0;i<5;i++){const z=mid+(i-2)*step;l.push({at:[-50,ceiling(-50,z)-1.4,z],aim:[-50,3,z],power:.15,beam:84,field:130,spill:.01,kelvin:cold,size:1});l.push({at:[43,ceiling(43,z)-2,z],aim:[55,4,z],power:.105,beam:80,field:120,spill:.01,kelvin:cold,size:1.4})}
 // What the pale sand throws back up to the ceilings, and the violet behind the pillars.
 for(const [x,ps,to,far] of [[-32,2.45,1.2,36],[32,2.35,1.5,52]] as const)for(let i=0;i<5;i++)l.push({at:[x,.25,mid-42+21*i],aim:[x*to,26,mid-42+21*i],beam:120,field:178,spill:0,power:ps,tint:[.87,.89,1.27],size:14,reach:far,soft:true})
 // Every bank under the shell burns a pool on the panels right over it, 0588 and 1133: between them the ceiling is a stop darker.
 for(let k=-2;k<=2;k++)for(const o of [-3.9,3.9]){const z=mid+k*step+o,y=ceiling(-50.4,z);l.push({at:[-49.2,y-2.3,z],aim:[-47.6,y+.6,z],power:.059,beam:96,field:178,spill:0,kelvin:cold,size:1.6,reach:14,soft:true})}
 // Over the two ways in the ceiling is even, 0044: no pools there, only what comes up from the sand.
 for(const e of [-1,1])for(const x of [-18,0,18])l.push({at:[x,.25,mid+e*(half-13)],aim:[x,26,mid+e*(half+7)],beam:120,field:178,spill:0,power:1.39,tint:[.87,.89,1.22],size:12,reach:44,soft:true})
 // It stands at the feet of the pillars and hits the panels beside the girders, in pools.
 for(let k=-3;k<=2;k++)for(const [x,to,ps] of [[-64.5,-70,6.7],[-73,-83,5.9]] as const){const z=mid+(k+.5)*step+(x<-70?5.2:-5.2);l.push({at:[x,6,z],aim:[to,20,z+(x<-70?1.6:-1.6)],power:ps*.3,beam:46,field:112,spill:.01,tint:[.15,.05,1],size:1.2,reach:36})}
 return l
}
// Two lamps on the posts of the lane, so that one sees who comes.
const laneLamps:readonly LampOf[]=[[2.2,70],[-2.6,82]].map(([o,z])=>({at:[gate.x+o*1.1,5.2,z],aim:[gate.x-o*.1,0,z-.6],power:.62,beam:46,field:150,spill:.01,kelvin:5600,size:.5,reach:15}))
// The lamps on the tall masts behind the ends: over the other rings they burn towards us, over the lanes they look down.
function masts(low:boolean):Burning[]{
 return poles.flatMap(({x,z,h,n})=>[...Array(low?1:n)].map((_,k):Burning=>({at:[x+(k-(n-1)/2)*.75,h-.05,z],aim:n>2?[x*.2,0,0]:[x*.8,0,z*.72],size:n>2?.30:.26,colour:n>2?[.93,.97,1]:[1,.88,.68],halo:3.4,power:n>2?1.5:1.0,glare:n>2?2.4:1})))
}
// ---------------------------------------------------------------- the middle of the left side
// Between the two halves of the seats: a white wall with the door through which the officials come down to the sand, a floor over it, and
// on two round pillars the long white pod of the jury, 1133 from the side, 0045 from the front. Behind its slanted panes one sees the
// desk, the backs of the screens and those who judge.
function middle(s:Stage,b:Body,g:Glow,panes:P3[][]){
 const {low}=s,{r,guest}=guests(s,9311),white=paint('render',0xe2dfd8),pale=paint('stone',0xc6bda9),steel=paint('zinc',0xb2b4b6),dark=paint('render',0x15151a),seam=paint('render',0x8d8a84),floor_=paint('concrete',0x85827c),shell=paint('steel',0xe6e4de)
 const z0=-9.2,z1=-1.9,mz=(z0+z1)/2,X=-45.5,deck=4.15
 // The wall, in slabs with open joints, and in its middle the way through: a steel frame, two leaves with panes, a lamp over them.
 const d0=mz-1.35,d1=mz+1.35,head=2.55;for(const [p,q] of [[z0,d0],[d1,z1]] as const){b.quad(white,[X,0,q],[X,0,p],[X,deck+.9,p],[X,deck+.9,q])}b.quad(white,[X,head,d1],[X,head,d0],[X,deck+.9,d0],[X,deck+.9,d1])
 for(const y of [1.28,2.55,3.82])for(const [p,q] of y<2.5?[[z0,d0],[d1,z1]] as const:[[z0,z1]] as const)b.quad(seam,[X+.004,y-.014,q],[X+.004,y-.014,p],[X+.004,y+.014,p],[X+.004,y+.014,q]);for(let z=z0+1.22;z<z1;z+=1.22)if(z<d0||z>d1)b.quad(seam,[X+.004,0,z+.014],[X+.004,0,z-.014],[X+.004,deck+.9,z-.014],[X+.004,deck+.9,z+.014])
 b.slab(steel,X-.16,head/2,d0+.05,.36,head,.10);b.slab(steel,X-.16,head/2,d1-.05,.36,head,.10);b.slab(steel,X-.16,head-.05,mz,.36,.10,d1-d0)
 g.quad([[X-.30,.02,d1-.1],[X-.30,.02,d0+.1],[X-.30,head-.1,d0+.1],[X-.30,head-.1,d1-.1]],[[.030,.026,.024],[.022,.020,.020],[.105,.090,.070],[.135,.112,.086]])
 for(const e of [-1,1]){const h=mz+e*.63;b.slab(dark,X-.26,1.2,h-.58,.05,2.4,.07);b.slab(dark,X-.26,1.2,h+.58,.05,2.4,.07);b.slab(dark,X-.26,.20,h,.05,.40,1.16);b.slab(dark,X-.26,2.36,h,.05,.09,1.16);b.slab(steel,X-.20,1.15,mz+e*.12,.04,.62,.03)}
 g.quad([[X+.02,head+.16,mz+.5],[X+.02,head+.16,mz-.5],[X+.02,head+.24,mz-.5],[X+.02,head+.24,mz+.5]],[[1.5,1.35,1.1]])
 // Cheeks that climb with the rows, coped with stone, a rail on them.
 for(const [z,e] of [[z0-.17,-1],[z1+.17,1]] as const){const a=-44.36,c=-51.3,t=.17,h0=2.9,h1=6.55,P=(x:number,y:number,o:number):P3=>[x,y,z+o]
  for(const o of [-t,t])see(b,white,P(a,0,o),P(c,0,o),P(c,h1,o),P(a,h0,o),[-47,2,z+o*40]);see(b,white,P(a,0,-t),P(a,0,t),P(a,h0,t),P(a,h0,-t),[-30,2,z]);see(b,pale,P(a+.03,h0+.06,-t-.05),P(c,h1+.06,-t-.05),P(c,h1+.06,t+.05),P(a+.03,h0+.06,t+.05),[-47,30,z]);for(const o of [-t-.05,t+.05])see(b,pale,P(a+.03,h0-.02,o),P(c,h1-.02,o),P(c,h1+.06,o),P(a+.03,h0+.06,o),[-47,3,z+o*40])
  if(!low)for(let i=1;i<5;i++){const x=a+(c-a)*i/5,h=h0+(h1-h0)*i/5;for(const o of [-t-.004,t+.004])b.bar(seam,P(x,0,o),P(x,h,o),.014,.004,false)}
  handrail(b,P(a-.1,h0+.05,0),P(c,h1+.05,0),low,.92);void e}
 // The floor over the door: a parapet with glass on it, a table, and people who stand.
 b.quad(floor_,[X,deck,z1],[X,deck,z0],[-51.2,deck,z0],[-51.2,deck,z1]);b.quad(white,[X-.22,deck,z0],[X-.22,deck,z1],[X-.22,deck+.9,z1],[X-.22,deck+.9,z0]);b.slab(pale,X-.11,deck+.93,mz,.34,.06,z1-z0)
 for(let i=0;i<=(low?2:6);i++)b.slab(steel,X-.11,deck+1.16,z0+.1+(z1-z0-.2)*i/(low?2:6),.04,.42,.04);b.pipe(steel,[[X-.11,deck+1.38,z0+.05],[X-.11,deck+1.38,z1-.05]],.03,low?4:7);panes.push([[X-.11,deck+.98,z0+.1],[X-.11,deck+.98,z1-.1],[X-.11,deck+1.34,z1-.1],[X-.11,deck+1.34,z0+.1]])
 for(let i=0;i<5;i++)b.slab(white,-51.2-.36*i,deck+.135+.27*i,mz,.36,.27+.01*i,z1-z0,'b')
 b.slab(paint('canvas',0xe9e6df),X-1.5,deck+.38,mz+1.3,.8,.76,2.0,'b');for(const [x,z] of [[-46.4,-8.3],[-46.5,-7.4],[-46.3,-5.1],[-46.45,-2.9],[-48.3,-6.4],[-49.2,-3.7],[-49.4,-8.0]] as const)guest(x+.2*r(),deck,z,PI/2+.6*(r()-.5),.75,false)
 // ---- The pod: panels folded round a frame, a joint every other metre; two pillars, and cables that go up beside them.
 const x0=-68,x1=-53.4,y0=6.95,y1=10.85,n=low?3:7,loop=(inset:number,x:number,rad:number)=>{const o:P3[]=[],a=z0-.3+inset,c=z1+.3-inset,p=y0+inset,q=y1-inset;for(const [cz,cy,t] of [[c-rad,q-rad,0],[a+rad,q-rad,PI/2],[a+rad,p+rad,PI],[c-rad,p+rad,PI*1.5]])for(let i=0;i<=n;i++){const w=t+i*PI/2/n;o.push([x,cy+rad*sin(w),cz+rad*cos(w)])}return o}
 const mid_:P3=[(x0+x1)/2,(y0+y1)/2,mz],l=[loop(1.1,x0,.6),loop(.35,x0+.5,1.0),loop(0,x0+1.8,1.2),loop(0,x1-.42,1.2),loop(.05,x1-.13,1.16),loop(.17,x1,1.08),loop(.62,x1,.72),loop(.70,x1-.07,.66),loop(.74,x1-.62,.62)],k=l[0].length
 for(let j=1;j<l.length;j++)for(let i=0;i<k;i++){const e=(i+1)%k,A=l[j-1][i],B=l[j-1][e],C=l[j][e],D=l[j][i],m=[(A[1]+C[1])/2,(A[2]+C[2])/2];see(b,shell,A,B,C,D,j<4?[mid_[0],m[0]+(m[0]-mid_[1])*9,m[1]+(m[1]-mid_[2])*9]:j<7?[x1+40,m[0]+(m[0]-mid_[1])*(j<6?6:0),m[1]+(m[1]-mid_[2])*(j<6?6:0)]:[x1,mid_[1],mid_[2]])}
 {const c=l[0];for(let i=1;i<k-1;i++)see(b,shell,c[0],c[i],c[i+1],c[i+1],[x0-20,mid_[1],mid_[2]])}
 if(!low)for(let x=x0+3.4;x<x1-1;x+=2.1){const A=loop(-.006,x-.011,1.2),B=loop(-.006,x+.011,1.2);for(let i=0;i<k;i++){const e=(i+1)%k,m=[(A[i][1]+A[e][1])/2,(A[i][2]+A[e][2])/2];see(b,seam,A[i],A[e],B[e],B[i],[x,m[0]+(m[0]-mid_[1])*9,m[1]+(m[1]-mid_[2])*9])}}
 // The room behind the panes. Every wall gets what the row of lamps in its ceiling throws there.
 const w0=z0+.45,w1=z1-.45,b0=y0+.72,b1=y1-.72,back=x1-4.4,c0:P3=[.055,.060,.062],c1:P3=[.20,.21,.205],c2:P3=[.34,.35,.335],door:P3=[.030,.028,.030]
 g.quad([[back,b0,w0],[back,b0,w1],[back,b1,w1],[back,b1,w0]],[c0,c0,c1,c1]);g.quad([[back,b1,w0],[back,b1,w1],[x1-.6,b1,w1],[x1-.6,b1,w0]],[c1,c1,[.09,.095,.095],[.09,.095,.095]]);g.quad([[back,b0,w0],[back,b0,w1],[x1-.6,b0,w1],[x1-.6,b0,w0]],[[.05,.048,.045]])
 for(const z of [w0,w1])g.quad([[back,b0,z],[x1-.6,b0,z],[x1-.6,b1,z],[back,b1,z]],[c0,[.03,.032,.033],[.08,.085,.085],c2])
 g.quad([[back+.02,b0,mz+1.5],[back+.02,b0,mz+2.4],[back+.02,b0+2.0,mz+2.4],[back+.02,b0+2.0,mz+1.5]],[door]);for(const z of [w0+1.2,mz,w1-1.2])g.quad([[x1-2.4,b1-.02,z-.55],[x1-2.4,b1-.02,z+.55],[x1-2.15,b1-.02,z+.55],[x1-2.15,b1-.02,z-.55]],[[1.9,1.95,1.85]])
 // On the back wall what the cameras see; on the desk the backs of the judges' own screens, and paper.
 for(const [z,w,c] of [[w0+1.1,1.1,[.24,.34,.62]],[w0+2.5,1.1,[.62,.55,.42]],[mz+.7,.8,[.16,.40,.28]]] as const){b.slab(dark,back+.06,b0+1.62,z,.07,w*.62,w+.06);g.quad([[back+.11,b0+1.62-w*.28,z-w/2],[back+.11,b0+1.62-w*.28,z+w/2],[back+.11,b0+1.62+w*.28,z+w/2],[back+.11,b0+1.62+w*.28,z-w/2]],[c.map(v=>v*.6) as unknown as P3,c as unknown as P3,c.map(v=>v*1.3) as unknown as P3,c as unknown as P3])}
 b.slab(paint('timber',0x9d7a55),x1-1.25,b0+.78,mz,.75,.05,w1-w0-.1);b.slab(paint('render',0x55585b),x1-.92,b0+.40,mz,.05,.74,w1-w0-.1)
 for(let i=0;i<5;i++){const z=w0+.75+i*(w1-w0-1.5)/4+.2*(r()-.5);b.slab(dark,x1-1.12,b0+1.04,z,.04,.34,.56);b.slab(dark,x1-1.14,b0+.84,z,.10,.10,.10);guest(x1-1.95,b0,z+.12*(r()-.5),PI/2+.25*(r()-.5),.62,true)}for(const z of [mz-1.4,mz+2.9])guest(x1-3.2,b0,z,PI/2+.8*(r()-.5),.4,false)
 // Four panes that lean out at the head, between slim steel.
 for(let i=0;i<=4;i++){const z=w0+(w1-w0)*i/4;b.bar(paint('steel',0x3b3e42),[x1-.62,b0-.04,z],[x1-.12,b1+.04,z],.07,.05,false);if(i<4)panes.push([[x1-.62,b0,z],[x1-.62,b0,z+(w1-w0)/4],[x1-.12,b1,z+(w1-w0)/4],[x1-.12,b1,z]])}
 for(const x of [-57.2,-64])for(const z of low?[mz]:[mz-1.7,mz+1.7])b.turn(white,x,z,[[.42,5.4],[.42,y0+.02]],low?8:16);b.pipe(steel,[[-57.9,5.4,mz+2.4],[-57.9,y0+.1,mz+2.4]],.05,5);b.pipe(steel,[[-58.1,5.4,mz+2.4],[-58.1,y0+.1,mz+2.4]],.035,5)
 // On its back: a rail for whoever cleans it, two lamps, the box of the air plant with its slats, an aerial.
 for(const z of [z0+.9,z1-.9]){b.pipe(steel,[[x0+2.4,y1+.62,z],[x1-1.3,y1+.62,z]],.022,5);for(let x=x0+2.4;x<x1-1.2;x+=low?5.3:1.95)b.bar(steel,[x,y1-.1,z],[x,y1+.62,z],.03,.03,false)}
 b.slab(paint('steel',0xb9bab6),-60.4,y1+.42,mz,2.0,.86,1.5);if(!low)for(let i=0;i<7;i++)b.slab(dark,-59.39,y1+.14+.095*i,mz,.02,.035,1.3);b.pipe(steel,[[-56.4,y1,mz+1.1],[-56.4,y1+2.1,mz+1.1]],.02,5);for(const e of [-1.9,1.5]){b.slab(dark,x1-1.0,y1+.16,mz+e,.42,.30,.42);b.bar(steel,[x1-1.0,y1-.1,mz+e],[x1-1.0,y1+.1,mz+e],.06,.06,false)}
}
// ---------------------------------------------------------------- left: boxes, the stand of the jury, two signs
function leftSide(s:Stage,b:Body,put:Put,panes:P3[][],glow:Glow):P3[]{
 const {low}=s,{r,guest}=guests(s,9203),white=paint('render',0xe2dfd8),pale=paint('stone',0xc6bda9),grey=paint('concrete',0x85827c),steel=paint('zinc',0xb2b4b6),dark=paint('render',0x15151a),frame=paint('steel',0xe4e2dd)
 // The lane between the boards and the wall under the seats, and the hall floor behind the last row.
 b.quad(grey,[-44.4,.012,59],[-40.1,.012,59],[-40.1,.012,-59],[-44.4,.012,-59],[0,0,1]);b.quad(grey,[-72,5.5,40.4],[-51,5.5,40.4],[-51,5.5,-51.6],[-72,5.5,-51.6],[0,0,1])
 {const n=low?6:30;for(let i=0;i<n;i++){const a=-50.6+91.8*i/n,c=-50.6+91.8*(i+1)/n,q=1-.05*((i*7)%4)/2;b.hue=[q,q,q];for(const [p,o] of [[a,min(c,-9.54)],[Math.max(a,-1.56),c]] as const)if(o-p>.1)b.quad(pale,[-44.3,0,o-.012],[-44.3,0,p+.012],[-44.3,2.52,p+.012],[-44.3,2.52,o-.012]);b.hue=undefined}}
 for(const [z,e] of [[-51.6,-1],[40.9,1]] as const)see(b,pale,[-44.3,0,z],[-74,0,z],[-74,5.5,z],[-44.3,2.5,z],[-50,2,z+e*20])
 for(const [p,q] of [[-50.4,-10.2],[-1.2,12.4]] as const)handrail(b,[-44.35,2.55,p],[-44.35,2.55,q],low,.9)
 // Stairs of steel down to the lane.
 for(const z of [-46,-31,14.4,36.8]){for(let i=0;i<8;i++)b.slab(steel,-43.9+.001,2.4-.3*i,z+.34*i,.9,.05,.32);if(!low)for(const x of [-44.3,-43.45])b.bar(steel,[x,3.4,z],[x,1.0,z+2.8],.04,.04)}
 middle(s,b,glow,panes)
 put([[-50.8,8.8],[-50.8,.6]],5.75,3.6,'sign',.62);put([[-50.8,-34.2],[-50.8,-42.4]],5.75,3.6,'sign',.62)
 for(const z of [4.7,-38.3]){b.slab(dark,-51.2,7.5,z,.6,3.9,8.5);for(const e of [-3.6,3.6])b.bar(steel,[-51.6,5.5,z+e],[-51.6,9.6,z+e],.12,.12,false)}
 // ---- The boxes towards the gate (0245): two floors one behind the other, violet cloth and clear glass in front, white tables with
 // white chairs, and over both of them three white tents that rise to the back.
 const cloth_=paint('canvas',0xeeebe3),sheet=paint('canvas',0xb9b4a8),plate=paint('render',0xf0eee8),hang:P3[]=[],z0=13.4,z1=41.2
 for(const [x,y,back] of [[-43.7,3.05,-46.6],[-46.7,4.75,-49.8]] as const){
  const n=9;b.slab(grey,(x+back)/2,y-.08,(z0+z1)/2,x-back,.16,z1-z0);for(let i=0;i<3;i++)put([[x+.03,z1-(z1-z0)*i/3],[x+.03,z1-(z1-z0)*(i+1)/3]],y-.85,.86,'front',.55)
  b.bar(frame,[x-.05,y+1.06,z0],[x-.05,y+1.06,z1],.04,.05,false);for(const z of [z0,z1])b.bar(frame,[x-.05,y+1.06,z],[back+.1,y+1.06,z],.04,.05,false)
  for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;b.bar(steel,[x-.05,y,z],[x-.05,y+1.04,z],.035,.035,false);if(i<n)panes.push([[x-.05,y+.06,z+.03],[x-.05,y+.06,z+(z1-z0)/n-.03],[x-.05,y+1.02,z+(z1-z0)/n-.03],[x-.05,y+1.02,z+.03]])}
  // A table every two metres and a bit, pushed about; two to four sit at it, some chairs stand empty or turned away.
  const m=low?7:12;for(let i=0;i<m;i++){
   const z=z0+1.2+(z1-z0-2.4)*(i+.5)/m+.35*(r()-.5),X=(x+back)/2+.25+.3*(r()-.5);if(r()<.07)continue
   b.slab(plate,X,y+.73,z,.72,.04,.95);for(const [e,f] of low?[]:[[-.3,-.4],[.3,-.4],[.3,.4],[-.3,.4]])b.bar(plate,[X+e,y,z+f],[X+e,y+.72,z+f],.04,.04,false)
   if(!low){b.turn(paint('glass',0xd9e2e4),X+.15,z-.2,[[.032,y+.75],[.036,y+.88]],6);b.turn(plate,X-.1,z+.2,[[.09,y+.755],[.11,y+.775],[0,y+.765]],8);if(r()<.5)b.turn(paint('fibre',0x3a5230),X,z,[[.04,y+.75],[.10,y+.86],[0,y+.94]],6)}
   for(const [e,f] of [[-.62,-.26],[-.62,.30],[.1,-.86],[.1,.88]] as const){
    if(r()<.12)continue;const cx=X+e+.12*(r()-.5),cz=z+f+.1*(r()-.5),a=e<-.3?PI/2+.5*(r()-.5):f<0?.5+.4*r():PI-.5-.4*r(),sa=sin(a),ca=cos(a)
    if(!low){b.slab(cloth_,cx,y+.43,cz,.46,.05,.46);b.bar(cloth_,[cx-.23*sa,y+.45,cz-.23*ca],[cx-.27*sa,y+.88,cz-.27*ca],.44,.04);for(const [i_,j_] of [[-.19,-.19],[.19,-.19],[.19,.19],[-.19,.19]])b.bar(plate,[cx+i_,y,cz+j_],[cx+i_,y+.42,cz+j_],.03,.03,false);for(const w of [-1,1])b.bar(plate,[cx+.23*w*ca-.2*sa,y+.64,cz-.23*w*sa-.2*ca],[cx+.23*w*ca+.18*sa,y+.62,cz-.23*w*sa+.18*ca],.04,.03,false)}
    if(r()<.66)guest(cx,y,cz,a,.95)}
  }
  for(let i=0;i<3;i++)guest(back+.5,y,z0+2+24*r(),PI/2+(r()-.5),.9,false)
 }
 // The tents. Each has its own frame, so where two meet the posts stand in pairs.
 for(let k=0;k<3;k++){
  const a=z0-.3+9.5*k+.1,c=a+9.3,rise=[0,.22,-.10][k],F=-42.7,B=-50.7,y0=6.85+rise*.4,y1=10.1+rise,n=low?2:6,at=(u:number,v:number):P3=>[F+(B-F)*u,y0+(y1-y0)*u-.16*sin(PI*u)*sin(PI*v),a+(c-a)*v]
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)b.leaf(sheet,at(i/n,j/n),at((i+1)/n,j/n),at((i+1)/n,(j+1)/n),at(i/n,(j+1)/n))
  for(const [p,q] of [[at(0,0),at(0,1)],[at(1,0),at(1,1)],[at(0,0),at(1,0)],[at(0,1),at(1,1)]])b.bar(frame,[p[0],p[1]-.06,p[2]],[q[0],q[1]-.06,q[2]],.12,.24,false)
  for(const z of [a+.06,c-.06]){b.bar(frame,[F,0,z],[F,y0,z],.14,.14,false);b.bar(frame,[B,5.5,z],[B,y1,z],.14,.14,false);b.slab(steel,F,.03,z,.4,.05,.4,'b')}
  for(let i=0;i<4;i++)hang.push([F-.5,y0-.12,a+1.2+2.3*i+.4*r()])
 }
 // Black speakers, a camera on its stand, ladders and a hose: what lies in such a lane.
 for(let i=0;i<13;i++){const z=-56+i*8.9+2*r();if(i%3===1){b.slab(dark,-41.4,.42,z,.62,.84,.55,'b')}else if(i%3===2&&!low){for(const e of [0,2.1,4.2])b.bar(dark,[-41.9,1.25,z],[-41.9+.5*sin(e),.02,z+.5*cos(e)],.04,.04,false);b.slab(dark,-41.8,1.42,z,.5,.28,.24);guest(-42.3,.012,z,PI/2,.95,false)}}
 for(let i=0;i<16;i++)guest(-41-1.2*r(),.012,-55+112*r(),PI/2+.9*(r()-.5),1,false)
 return hang
}
// ---------------------------------------------------------------- the side with the gate
// Where the cloth along the lane stands, from the gate outwards: it opens a little, and no two posts are in line.
const laneOf=(e:number):[number,number][]=>[...Array(7)].map((_,i)=>[gate.x+e*(gate.w/2+.15+i*.17+.05*sin(i*2.7+e)),gate.z+1.5+i*4.05])
function gateSide(s:Stage,b:Body,put:Put){
 const {r,guest}=guests(s,3301),violet=paint('steel',0x5a2c70),dark=paint('render',0x101014),steel=paint('steel',0x2c2e33),white=paint('canvas',0xe9e6df),{x,z,w,h}=gate
 // A portal of violet boards, open to a lane between hoardings.
 for(const e of [-1,1]){b.slab(violet,x+e*(w/2-.4),h/2-.4,z+.45,.8,h-.8,.9,'b');put(e<0?[[x-w/2+.8,z-.02],[x-w/2,z-.02]]:[[x+w/2,z-.02],[x+w/2-.8,z-.02]],.1,h-1,'foot',.6)}
 b.slab(violet,x,h-.42,z+.45,w,.86,.9);put([[x+w/2,z-.02],[x-w/2,z-.02]],h-.86,.88,'head',.7)
 // The lane: printed cloth on both sides in lengths of four metres between posts of steel, each held by a stay with a weight on it. The cloth
 // itself hangs with the boards, see laneOf().
 for(const e of [-1,1]){guest(x+e*(w/2+.75),.01,z-.9,PI,1,false);const L=laneOf(e);for(let i=1;i<L.length;i++){const [a,c]=[L[i-1],L[i]],o=.035*e;b.leaf(dark,[a[0]+o,.02,a[1]],[c[0]+o,.02,c[1]],[c[0]+o,2.34,c[1]],[a[0]+o,2.34,a[1]]);b.bar(steel,[a[0],2.36,a[1]],[c[0],2.36,c[1]],.07,.05,false);b.bar(steel,[a[0],.04,a[1]],[c[0],.04,c[1]],.06,.05,false)}
  for(const [i,p] of L.entries()){b.slab(steel,p[0],1.22,p[1],.07,2.44,.07,'b');if(s.low)continue;b.bar(steel,[p[0]+.05*e,1.9,p[1]],[p[0]+1.15*e,.12,p[1]],.04,.04,false);b.slab(paint('concrete',0x8d8a82),p[0]+1.15*e,.14,p[1],.55,.28,.42,'b');if(i%3===1)b.slab(steel,p[0]-.10*e,2.52,p[1],.16,.12,.34)}}
 // Sand is carried out on every hoof: over the paving lies a track of it.
 laid(s,{kind:'gravel',tone:0xc4b295,strewn:0x9a896c,cover:.55},[[[x-w/2+.2,z-.5],[x+w/2-.2,z-.5],[x+w/2+.9,z+26.6],[x+2.3,z+28.4],[x+.9,z+27.7],[x-.4,z+29.6],[x-1.9,z+28.1],[x-w/2-.9,z+27.2]]],.012)
 // Its back is a frame of black truss with the works of the lit head on it: cabinets, cables in loops, two fans.
 for(const e of [-1,1]){b.slab(steel,x+e*(w/2-.4),h/2,z+1.12,.34,h,.34,'b');b.slab(paint('concrete',0x8d8a82),x+e*(w/2+.1),.2,z+1.5,.9,.4,.7,'b')}b.slab(steel,x,h-.16,z+1.12,w,.30,.34)
 if(!s.low){for(let i=0;i<6;i++){const X=x-w/2+.95+i*.75;b.slab(dark,X,h-.46,z+.965,.70,.78,.10);b.slab(steel,X+.2,h-.62,z+1.03,.16,.10,.05);b.pipe(steel,[[X-.2,h-.72,z+1.03],[X,h-.84,z+1.06],[X+.3,h-.86,z+1.06],[X+.52,h-.72,z+1.03]],.014,4)}
  for(const e of [-1,1])for(let i=0;i<7;i++){const y=.35+i*.62;b.bar(steel,[x+e*(w/2-.24),y,z+1.30],[x+e*(w/2-.56),y+.31,z+1.30],.03,.03,false);b.bar(steel,[x+e*(w/2-.56),y+.31,z+1.30],[x+e*(w/2-.24),y+.62,z+1.30],.03,.03,false)}}
 // Behind the hoarding: lamps on stands, the truss that carries the screen, tents with pointed roofs, a line of trees.
 for(const e of [-1,1])for(const d of [0,.8])b.bar(steel,[screen.x+e*(screen.w/2-.6),0,screen.z+.6+d],[screen.x+e*(screen.w/2-.6),screen.y+screen.h/2+.3,screen.z+.6+d],.10,.10,false)
 {const c=cos(screen.yaw-PI),q=sin(screen.yaw-PI),p=(i:number,j:number,o:number):P3=>[screen.x+c*i*(screen.w/2+.14)+q*o,screen.y+j*(screen.h/2+.14),screen.z-q*i*(screen.w/2+.14)+c*o];see(b,dark,p(-1,-1,.05),p(1,-1,.05),p(1,1,.05),p(-1,1,.05),[0,5,0]);b.leaf(dark,p(-1,1,.05),p(1,1,.05),p(1,1,.7),p(-1,1,.7));for(const i of [-1,1])b.leaf(dark,p(i,-1,.05),p(i,1,.05),p(i,1,.7),p(i,-1,.7))}
 for(const [X,Z,q,H] of [[12.6,70.6,2.4,4.3],[18.2,72.4,2.5,4.6],[23.1,70.1,2.4,4.2],[30.4,72.6,4.3,7.1],[38.2,71,2.5,4.5],[43.6,73.8,2.9,5.1],[24.6,78.4,2.9,5.3]] as const){for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.bar(steel,[X+i*q,0,Z+j*q],[X+i*q,2.7,Z+j*q],.08,.08,false);for(const [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])for(const [r0,y0,r1,y1] of [[1,2.7,.42,2.7+(H-2.7)*.33],[.42,2.7+(H-2.7)*.33,.03,H]] as const){b.leaf(white,[X+i*q*r0,y0,Z+j*q*r0],[X+k*q*r0,y0,Z+l*q*r0],[X+k*q*r1,y1,Z+l*q*r1],[X+i*q*r1,y1,Z+j*q*r1])}for(const [i,j,k,l] of [[-1,-1,1,-1]])b.leaf(white,[X+i*q,2.35,Z+j*q],[X+k*q,2.35,Z+l*q],[X+k*q,2.72,Z+l*q],[X+i*q,2.72,Z+j*q])}
 for(let i=0;i<30;i++)guest(12+34*r(),.01,63.6+4*r(),PI+1.4*(r()-.5),.7,false)
}
// ---------------------------------------------------------------- the ground, and what stands behind the ends
function grounds(b:Body,low:boolean){
 const paver=paint('precast',0x7b756d),stone=paint('stone',0xc2ae8c),white=paint('render',0xd4d1c8),dark=paint('steel',0x3b3e44)
 // Paving under the whole roof, in four parts round the sand.
 for(const [a,c,p,q] of [[-86,-40.05,-92,92],[40.05,86,-92,92],[-40.05,40.05,-92,-60.05],[-40.05,40.05,60.05,92]] as const)b.quad(paver,[a,-.02,q],[c,-.02,q],[c,-.02,p],[a,-.02,p],[1,0,0])
 // Low walls of yellow stone where the ground rises to the avenue on one side and to the gardens on the other.
 for(const [z,x0,x1,h] of [[-91,40,84,4.4],[88,-70,-22,2.8]] as const)b.leaf(stone,[x0,0,z],[x1,0,z],[x1,h,z],[x0,h,z])
 // Under the covered way a dark hoarding closes the yard behind the ring (0641), in lengths of three metres, none quite in line.
 const cloth=paint('canvas',0x2a1c38),post=paint('zinc',0x6d7074);for(let i=0;i<(low?6:12);i++){const w=low?6:3,x=-61+i*w,z=-72.4+.12*sin(i*5.3),h=2.35+.05*sin(i*3.1);b.slab(cloth,x+w/2,h/2,z,w-.03,h,.05);b.slab(post,x,h/2+.04,z+.05,.06,h+.08,.06)}
}
