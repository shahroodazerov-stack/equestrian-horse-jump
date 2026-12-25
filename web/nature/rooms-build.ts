// What stands in the rooms along the ride (rooms.ts) and nowhere else: the cut face of a bank with the turf hanging
// over it, roots that come out of it, the roots and lianas of great trees, and bamboo that meets above the way.
import * as T from 'three'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {noise,smooth,type Relief} from '../wild-relief'
import {noiseShader,wildSheets} from '../wild-ground'
import {layer} from '../wild-lands'
import {rand} from '../mesh'
import {limb,mix3} from './place-kit'
import {placeProp} from './props'
import {breath,windShader} from './wind'
import {nearRows,plainShade} from '../cells'
import {raiseCompany} from './company'
import {raiseFeet} from './feet'
import {wayOf} from './progress'
import {roots} from './roots'
import {raiseThings} from './rooms-things'
import {raiseSites} from './sites'
import {bank,earth} from './bank'
import {Pieces} from './batch'
import {raiseYard,wallPiece,yardOf} from './masonry'
import {erratic,raiseErratics} from './erratics'
import {asides} from './beside'
import {bankAt,clearOf,culmAt,grownOf,roomsOf,sidesOf,type Culm,type Room} from './rooms'

type Q=()=>number
const {abs,sin}=Math
export function buildRooms(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean){for(const part of roomsInParts(root,r,clock,low))void part}
// Room by room, so that the picture behind which a land is made never stands still for long.
export function* roomsInParts(root:T.Object3D,r:Relief,clock:T.IUniform<number>,low:boolean):Generator<undefined,void>{
 const rooms=roomsOf(r.c),list=[...rooms,...asides[r.c.land??'']??[]],g=grownOf(r);if(!rooms.length||!g)return
 const clear=clearOf(r),banks=new Pieces('Banks',earth(r))
 for(const [i,o] of list.entries()){
  if(o.bank)bank(root,r,o,i,clear,clock,low,banks)
  if(o.roots||o.lianas)wood(root,r,o,i,clear,low)
  if(o.top==='wall')dryWall(root,r,o,i,clear,low)
  if(o.top==='yew')yews(root,r,o,i,clear,low)
  if(o.rails)boards(root,r,o,i,clear,low)
  if(o.stones)boulders(r,o,i,low,clear)
  if(o.things||o.line||o.gates||o.creek)raiseThings(root,r,o,i,clear,clock,low)
  for(const [what,hand,off,a,b] of o.line??[])if(what==='dry')dryWall(root,r,{...o,from:a??o.from,to:b??o.to,...(hand?{sides:[hand]}:{})},i,clear,low,off)
  yield
 }
 if(g.culms.length)bamboo(root,g.culms,clock,low)
 raiseSites(root,r,clock,low);yield
 banks.raise(root,low);yield;raiseYard(root,r);raiseErratics(root,r,clock);yield;raiseCompany(root,r,clock,low);raiseFeet(root,r,clock,low)
}
// The feet of the great trees (roots.ts), and lianas, in curtains beside the way and in short ends above it, where no rider and no lens can reach them.
function wood(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,low:boolean){
 const g=grownOf(r)!,k=new Kit(),q=rand(6200+no*41),way=wayOf(r),p:[number,number,number]=[0,0,0],y=(x:number,v:number)=>r.height(x,v)
 if(o.roots)roots(root,r,g.great.filter(t=>t.room===o),no,clear,low)
 if(o.lianas){const n=Math.round((o.to-o.from)*(low?.22:.62));for(let i=0;i<n;i++){
  const m=o.from+4+(o.to-o.from-8)*q(),side=q()<.5?-1:1,over=q()<.42,off=side*(over?3.6*q():4.9+3.4*q()*q());if(o.bank&&o.kind==='hollow'&&over)continue
  // In curtains: several from one bough.
  for(let j=0,c=1+Math.floor(q()*q()*(low?3:6));j<c;j++){way.point(m+.5*(q()-.5),off+side*.28*j+.2*(q()-.5),p);const [x,v]=p,far=clear(x,v),lowest=far<4.75?5.5+1.6*q():.2+3.6*q()*q(),top=9.5+4*q(),y0=y(x,v),sway=.5*(q()-.5),pts:P[]=[],steps=low?3:6;for(let s=0;s<=steps;s++){const u=s/steps;pts.push([x+sway*Math.sin(u*2.6)+.07*Math.sin(u*9+j),y0+top+(lowest-top)*u,-v+sway*Math.cos(u*2.1)-sway+.07*Math.cos(u*8+i)])}
   limb(k,pts,.030+.022*q(),.010+.010*q(),3,mix3([.20,.155,.105],[.10,.085,.055],q()),.15,L.boards)
   // A liana has leaves of its own here and there.
   if(!low)for(let s=1;s<steps;s++)if(q()<.6){const [X,Y,Z]=pts[s];for(let e=0;e<5;e++){const a=q()*6.283,l=.13+.12*q(),w=l*.36,dx=Math.cos(a),dz=Math.sin(a),h=Y+.25*(q()-.5);k.face([X,h,Z],[X+dx*l*.5-dz*w,h-.05,Z+dz*l*.5+dx*w],[X+dx*l,h-.14,Z+dz*l],[X+dx*l*.5+dz*w,h-.05,Z+dz*l*.5-dx*w],L.plain,[.050,.100,.022],.6+.9*q())}}}
 }}
 if(!k.p.length)return
 const geo=k.geometry();geo.computeBoundingSphere();const e=new T.Mesh(geo,houseMaterial(0));e.name='Lianas '+no;e.receiveShadow=true;e.userData.far=low?120:190;root.add(e)
}
// Stones that lie where the plough or the ice left them, half sunk and with moss on their shoulders. The scans of props.ts.
function boulders(r:Relief,o:Room,no:number,low:boolean,clear:(x:number,v:number)=>number){
 const way=wayOf(r),q=rand(3300+no*53),p:[number,number,number]=[0,0,0]
 for(let i=0,n=Math.round((o.to-o.from)*o.stones!/100);i<n;i++){const side=q()<.5?-1:1,size=.45+1.25*q()*q(),m=o.from+(o.to-o.from)*q();for(let j=0,many=1+Math.floor(2.4*q());j<many;j++){const s=j?size*(.3+.3*q()):size;way.point(m+j*1.3*(q()-.2),side*(5.0+s*.9+5*q()*q()+j*.6),p);const [x,v]=p;if(clear(x,v)<4.5+s*.85)continue;erratic(r,low,x,v,s*1.15,q)}}
}
// A dry stone wall on top of a bank: every yard laid stone by stone, and here and there one has come down.
const lines=(r:Relief,o:Room,off:number,gap:number,clear:(x:number,v:number)=>number,least:number,each:(a:T.Vector3,b:T.Vector3,m:number,side:number)=>void,sides=sidesOf(o) as readonly number[])=>{const way=wayOf(r),p:[number,number,number]=[0,0,0];for(const side of sides){let last:T.Vector3|undefined;for(let m=o.from-3;m<o.to+3;m+=.25){way.point(m,side*(off+.35*(noise(m*.06,side*3+2)-.5)),p);if(clear(p[0],p[1])<least){last=undefined;continue}const e=new T.Vector3(p[0],r.height(p[0],p[1]),-p[1]);if(!last){last=e;continue}const d=last.distanceTo(e);if(d<gap)continue;if(d<gap*1.5)each(last,e,m,side);last=e}}}
// What the masons of a land have laid (masonry.ts): whole lengths that no two of them alike, some that sag, and where
// cattle or frost have broken through, a length that comes down on either side of the gap, with its stones in the grass.
const span=2.43
export function dryWall(_root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,low:boolean,off=6.75){
 const yard=yardOf(r,low),{k}=yard,q=rand(880+no),up=new T.Vector3(0,1,0),H=k.high,p:[number,number,number]=[0,0,0],way=wayOf(r)
 const whole=(i:number)=>yard.shape('wall'+i,()=>wallPiece(k,{wide:span,seed:301+i*53,cope:true,top:x=>H+(.5-abs(x)/span)*(.10*(noise(x*1.1+i*7,3)-.5)+.05*sin(x*2+i))})),
  sag=(i:number)=>yard.shape('sag'+i,()=>wallPiece(k,{wide:span,seed:701+i*41,cope:true,top:x=>H-(.18+.34*i)*smooth(.95,.15,abs(x-.2+.4*i))*(.75+.5*noise(x*4+i,8))})),
  fall=(e:1|-1,i:number)=>yard.shape(`fall${e}${i}`,()=>wallPiece(k,{wide:span,seed:811+i*67+e*13,cope:true,ends:[e<0,e>0],top:x=>{const u=(e*x+span/2)/span;return H*(1-smooth(.12+.16*i,.94,u)*(.93-.05*i))+smooth(.1,.3,u)*(1-smooth(.75,1,u))*.24*(noise(x*4.3+i*5,2)-.5)}})),
  heap=(i:number)=>yard.shape('heap'+i,()=>wallPiece(k,{wide:span,seed:911+i*29,ends:[true,true],top:x=>.10+.34*noise(x*2.1+i*9,5)*(1-smooth(.6,1.2,abs(x)))}))
 for(const side of sidesOf(o)){
  // The line first, then which length stands where.
  const row:{a:T.Vector3,b:T.Vector3,m:number,up:number}[][]=[[]];let last:T.Vector3|undefined
  lines(r,o,off,span-.04,clear,Math.min(6.0,off-.75),(a,b,m)=>{if(last&&last.distanceTo(a)>.05)row.push([]);last=b;row.at(-1)!.push({a,b,m,up:noise(m*.09+3,side*7)>.74?0:1})},[side])
  for(const run of row)for(const [i,s] of run.entries()){
   const {a,b,m}=s,before=run[i-1]?.up??0,after=run[i+1]?.up??0,x=b.clone().sub(a).normalize().multiplyScalar(-side),z=x.clone().cross(up).normalize(),y=z.clone().cross(x),mid=a.clone().add(b).multiplyScalar(.5),M=new T.Matrix4().makeBasis(x,y,z).setPosition(mid),tone=new T.Color().setScalar(.88+.24*q())
   // Its own x runs against the ride on the right hand and with it on the left.
   const lo=side<0?before:after,hi=side<0?after:before,u=q(),shape=!s.up?(u<.55?heap(u<.28?0:1):-1):lo&&hi?(u<.80?whole(Math.floor(u/.80*5)):sag(u<.92?0:1)):lo?fall(1,u<.5?0:1):hi?fall(-1,u<.5?0:1):heap(1)
   if(shape>=0)yard.pieces.put(shape,M,tone)
   const down=!s.up||!lo||!hi,many=down?(low?3:4+Math.floor(7*q())):q()<.45?1+Math.floor(2*q()):0
   for(let j=0;j<many;j++){way.point(m-span*q(),side*(off+(q()<.72?-1:1)*(k.wide/2+.02+(down?1.15:.35)*q()*q())),p);const size=(.13+.26*q()*q()+(down?.06:0))*(k.round>.3?.9:1);if(clear(p[0],p[1])<4.62+size*.5)continue;yard.loose(p[0],r.height(p[0],p[1])+size*(.10*q()+.02),-p[1],size,q)}
  }
 }
}
// White boards as they stand round every paddock of the Bluegrass, older ones here: the paint has gone grey at the foot.
function boards(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,low:boolean){
 const k=new Kit(),q=rand(610+no),white:C=[.66,.655,.62];lines(r,o,6.9,2.55,clear,5.6,(a,b,m)=>{const turn=Math.atan2(-(b.z-a.z),b.x-a.x);k.box(a.x,a.y+.62,a.z,.13,1.72,.13,L.boards,white,turn+.06*(q()-.5),.78+.2*q());k.box(a.x,a.y+1.50,a.z,.18,.05,.18,L.boards,white,turn,.95)
  for(const y of [.36,.71,1.06,1.40]){const w=.02*(q()-.5);k.beam([a.x,a.y+y+w,a.z],[b.x,b.y+y+.02*(q()-.5),b.z],.032,L.boards,[white[0]*(.82+.22*q()),white[1]*(.82+.22*q()),white[2]*(.80+.22*q())],.145)}void m},[o.rails!])
 if(!k.p.length)return;const g=k.geometry();g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='White boards '+no;e.castShadow=e.receiveShadow=true;e.userData.far=low?160:300;root.add(e)
}
// Yews that have been clipped for three hundred years: a level top along the gardener's cord, soft shoulders, and a side
// that has long stopped being straight. Behind them one sees nothing, and that is what they are for.
function yews(root:T.Object3D,r:Relief,o:Room,no:number,clear:(x:number,v:number)=>number,low:boolean){
 const way=wayOf(r),p:[number,number,number]=[0,0,0],k=new Kit(),q=rand(1590+no),t:C=[.036,.060,.022],dm=low?1.5:.62,prof:readonly (readonly [number,number])[]=[[0,-.25],[-.05,.35],[-.07,1.1],[-.05,1.9],[.01,2.45],[.12,2.80],[.36,3.02],[.78,3.10],[1.22,3.06],[1.50,2.86],[1.68,2.4],[1.72,1.3],[1.7,-.2]]
 for(const side of sidesOf(o)){
  let was:P[]|undefined;const n=Math.ceil((o.to-o.from)/dm)
  for(let i=0;i<=n;i++){const m=o.from+i*dm,end=Math.min(1,Math.min(i,n-i)*dm/1.6),full=Math.sqrt(end)*(.97+.05*noise(m*.045+no,side*5)),level=[-7,-3.5,0,3.5,7].reduce((k,d)=>{way.point(m+d,side*7.2,p);return k+r.height(p[0],p[1])/5},0),gone=noise(m*.17+9,side*8+2)>.88;let ok=!gone;const ring:P[]=prof.map(([a,h],j)=>{const bulge=.20*(noise(m*.21+j*.2,side*4+h*.5)-.5)+.09*(noise(m*1.1,j*1.3+side)-.5);way.point(m,side*(6.35+a+bulge*Number(j<8)+(1-end)*(.85-a)),p);if(j<3&&clear(p[0],p[1])<5.2)ok=false;
    // Below it follows the ground, above it the line that a cord has given the gardener.
    const at=r.height(p[0],p[1]),up=smooth(.4,2.4,h);return [p[0],at+(level-at)*up+h*full+(h>2?.05*(noise(m*.9,side*2+j)-.5):0),-p[1]]})
   if(!ok){was=undefined;continue}if(was)for(let j=0;j+1<prof.length;j++)if(side<0)k.face(ring[j],was[j],was[j+1],ring[j+1],L.hedge,t,.8+.35*noise(m*.5,j));else k.face(was[j],ring[j],ring[j+1],was[j+1],L.hedge,t,.8+.35*noise(m*.5,j))
   // Shoots that have grown past the shears since August.
   if(was&&!low)for(let e=0;e<9;e++){const j=1+Math.floor(q()*7),a=ring[j],b=was[j+1]??ring[j+1],u=q(),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u,l=.12+.16*q(),w=l*.34,c=q()*6.283,dx=Math.cos(c)*w,dz=Math.sin(c)*w,ox=(q()-.5)*l,oz=(q()-.5)*l;for(const f of [[[-1,0],[1,0],[1,1]],[[-1,0],[1,1],[-1,1]]] as const){const v=f.map(([g,h]):P=>[x+g*dx+h*ox,y-.03+h*l*.8,z+g*dz+h*oz]);k.tri(v[0],v[1],v[2],L.shoot,t,f[0] as unknown as number[],f[1] as unknown as number[],f[2] as unknown as number[],1.2)}}
   was=ring}
 }
 // Smooth light: the corners of one place share it.
 const g=k.geometry(),N=g.getAttribute('normal'),P_=g.getAttribute('position'),M=g.getAttribute('matter'),sum=new Map<string,[number,number,number]>(),key=(i:number)=>`${Math.round(P_.getX(i)*50)},${Math.round(P_.getY(i)*50)},${Math.round(P_.getZ(i)*50)}`;for(let i=0;i<N.count;i++){if(M.getZ(i)!==L.hedge)continue;const s=sum.get(key(i))??[0,0,0];s[0]+=N.getX(i);s[1]+=N.getY(i);s[2]+=N.getZ(i);sum.set(key(i),s)}for(let i=0;i<N.count;i++){if(M.getZ(i)!==L.hedge)continue;const s=sum.get(key(i))!,l=Math.hypot(...s)||1;N.setXYZ(i,s[0]/l,s[1]/l,s[2]/l)}
 g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Yew walk '+no;e.castShadow=e.receiveShadow=true;e.userData.far=low?200:360;root.add(e)
}
// Giant bamboo. Three culms drawn many times; each bends on its own line, so the line is worked out in the shader.
function bamboo(root:T.Object3D,culms:readonly Culm[],clock:T.IUniform<number>,low:boolean){
 // Its x and z are the distance from the axis, y runs from 0 to 1 along it; `leaf` moves a leaf away from it. `full` is
 // how much of it is drawn: the twigs are the same ones at every distance, further off with fewer and wider leaves.
 const form=(kind:number,full:number)=>{
  const pos:number[]=[],nor:number[]=[],col:number[]=[],leaf:number[]=[],wood:number[]=[],leafs:number[]=[],sides=full>.8?6:full>.3?4:3,joints=full>.3?14:7
  const stem:C=kind?[.330,.290,.085]:[.165,.235,.062],v=(x:number,y:number,z:number,n:P,c:C,a:P)=>{pos.push(x,y,z);nor.push(...n);col.push(...c);leaf.push(...a);return pos.length/3-1},s_=rand(4400+kind)
  const rings:number[][]=[];for(let j=0;j<=joints;j++)for(const d of full>.8?[-.0035,0,.0035]:full>.3?[0,.004]:[0]){const u=Math.min(1,Math.max(0,j/joints+d)),R=.058*(1-.80*u**1.5)*(d===0&&full>.3?1.13:1),shade=full<=.3?1:d===0?1.75:d>0?1.10:.72;rings.push(Array.from({length:sides+1},(_,i)=>{const a=i/sides*6.2832,c=.86+.2*Math.sin(a*2+j)+.1*(s_()-.5),old=u<.15?.72:1;return v(R*Math.cos(a),u,R*Math.sin(a),[Math.cos(a),0,Math.sin(a)],[stem[0]*shade*c*old,stem[1]*shade*c*old,stem[2]*shade*c*old],[0,0,0])}))}
  for(let j=0;j+1<rings.length;j++)for(let i=0;i<sides;i++){const [a,b,c,d]=[rings[j][i],rings[j][i+1],rings[j+1][i],rings[j+1][i+1]];wood.push(a,b,c,b,d,c)}
  // Twigs at the joints, from a third of the height on, each with a fan of long leaves that hang.
  const t_=rand(4500+kind),twigs:[number,number][]=[];for(let j=5;j<14;j++)for(let i=0,c=3+Math.floor(2*t_());i<c;i++)twigs.push([j/14,t_()*6.283]);for(let i=0;i<6;i++)twigs.push([.97+.03*t_(),t_()*6.283])
  for(const [no,[u,a]] of twigs.entries()){if(full<=.3&&no%2)continue;const q=rand(9000+kind*100+no),long=(.55+1.0*q())*(1.15-.55*u),up=.25+.35*q(),tipx=Math.cos(a)*long,tipz=Math.sin(a)*long,many=9+Math.floor(5*q()),some=Math.max(2,Math.round(many*full)),grow=Math.sqrt(many/some)
   if(full>.3){const w=.006,e=[-Math.sin(a)*w,Math.cos(a)*w],c:C=[stem[0]*.8,stem[1]*.8,stem[2]*.8],n:P=[0,1,0];wood.push(v(0,u,0,n,c,[e[0],0,e[1]]),v(0,u,0,n,c,[-e[0],0,-e[1]]),v(0,u,0,n,c,[tipx,up*long*.5,tipz]))}
   for(let i=0;i<some;i++){const s=.28+.78*q(),b=a+(q()-.5)*2.3,l=(.26+.20*q())*(1+.35*(grow-1)),w=l*.066*grow*(1+.25*(grow-1)),X=tipx*s,Z=tipz*s,Y=up*long*s*(1-.5*s)+.10*(q()-.5),dx=Math.cos(b),dz=Math.sin(b),drop=.35+.75*q(),tone=.62+.75*q(),sun=q()<.12?1.5:1,c_:C=[.115*tone*sun,.205*tone,.045*tone],n:P=[dx*.35,.85,dz*.35]
    const i0=v(0,u,0,n,c_,[X,Y,Z]),i1=v(0,u,0,n,c_,[X+dx*l*.42-dz*w,Y-l*drop*.22,Z+dz*l*.42+dx*w]),i2=v(0,u,0,n,c_,[X+dx*l*.42+dz*w,Y-l*drop*.22,Z+dz*l*.42-dx*w]),i3=v(0,u,0,n,c_,[X+dx*l*.86,Y-l*drop,Z+dz*l*.86]);leafs.push(i0,i1,i2,i1,i3,i2)}}
  // Two corners that no face uses: the ball round it has to reach as far as it bows.
  v(0,.5,.85,[0,1,0],stem,[0,0,0]);v(0,.5,-.85,[0,1,0],stem,[0,0,0])
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('leaf',new T.Float32BufferAttribute(leaf,3));geo.setIndex([...wood,...leafs]);return geo}
 // What throws the shadow: the bow itself and a few broad sprays. No shader of its own, so it is baked and the matrix stretches it.
 const shade=()=>{const q=rand(4700),pos:number[]=[],n=5,at=(u:number)=>[u**2.5,u-.10*u**3.2];for(let j=0;j<n;j++){const [a,b]=at(j/n),[c,d]=at((j+1)/n),w=.05;pos.push(a,b,-w,a,b,w,c,d,w,a,b,-w,c,d,w,c,d,-w)}for(let i=0;i<26;i++){const u=.38+.62*q(),[a,b]=at(u),t=q()*6.283,l=.35+.8*q(),dx=Math.cos(t)*l,dz=Math.sin(t)*l,w=.10+.10*q();pos.push(a+dx*.05,b,dz*.2,a+(dx*.6-dz*w)*.28,b-.005,dz*.6+dx*w,a+dx*.28,b-.03,dz,a+dx*.05,b,dz*.2,a+dx*.28,b-.03,dz,a+(dx*.6+dz*w)*.28,b-.005,dz*.6-dx*w)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Bamboo'}),bow=`attribute vec3 leaf;uniform float clock;varying float leafy_;varying float high_;${windShader}
   // The matrix holds the foot and the turn; its first two scales are how far the culm leans and how tall it is.
   vec3 bowed(vec3 p,out vec3 axis,out vec3 size){float u=p.y;vec2 at=vec2(instanceMatrix[3].x,instanceMatrix[3].z);size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),1.);float gust=gustAt(at,clock),own=fract(at.x*.37+at.y*.71)*6.28;
    float l=size.x+u*(.16*sin(clock*1.1+own)+.9*gust*breath.z),bend=min(size.x,6.)/6.,a=l*pow(u,2.5),h=size.y*(u-.20*bend*pow(u,3.2));axis=normalize(vec3(2.5*l*pow(max(u,.001),1.5),size.y*(1.-.64*bend*pow(max(u,.001),2.2)),0.));
    vec3 side=vec3(axis.y,-axis.x,0.);vec3 q=vec3(a,h,0.)+side*p.x+vec3(0.,0.,p.z)+leaf;q.y+=length(leaf)*.05*sin(clock*2.7+own+u*40.+leaf.x*6.);return q/size;}\n`
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,breath});s.vertexShader=bow+s.vertexShader.replace('#include <beginnormal_vertex>','leafy_=step(.0001,length(leaf));high_=position.y;vec3 axis_,size_;vec3 bent_=bowed(position,axis_,size_);vec3 objectNormal=(length(leaf)>0.?normal:normalize(vec3(axis_.y,-axis_.x,0.)*normal.x+vec3(0.,0.,1.)*normal.z))*size_;').replace('#include <begin_vertex>','vec3 transformed=bent_;')
  s.fragmentShader='varying float leafy_;varying float high_;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    // Leaves against the light glow yellow-green.
    reflectedLight.directDiffuse+=leafy_*diffuseColor.rgb*vec3(1.35,1.30,.55)*directionalLights[0].color*RECIPROCAL_PI*.55*max(0.,-dot(normal,directionalLights[0].direction));
    #endif
    reflectedLight.indirectDiffuse*=mix(.55,1.05,smoothstep(.15,.9,high_));`)}
 mat.customProgramCacheKey=()=>'bamboo culms'
 const rows=(list:readonly Culm[])=>list.map(o=>new T.Matrix4().compose(new T.Vector3(o.x,o.y,-o.v),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),o.turn),new T.Vector3(Math.max(.4,o.lean),o.h,1))),tones=(list:readonly Culm[])=>list.map(o=>new T.Color().setScalar(o.tone))
 if(!low)for(const kind of [0,1]){const mine=culms.filter(c=>c.kind===kind);nearRows(root,mat,rows(mine),'Bamboo '+kind,[{g:form(kind,1),to:15},{g:form(kind,.36),from:15,to:46}],undefined,tones(mine))}
 nearRows(root,mat,rows(culms),'Bamboo further off',[{g:form(0,.17),from:low?-1:46,to:low?90:180}],{g:shade(),to:low?40:90,near:34},tones(culms))
}
export type {Q}
