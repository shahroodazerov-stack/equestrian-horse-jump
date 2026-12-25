// Loose manes and forelocks, hair by hair. Every lock is a chain of a few points that
// hangs from the crest, is pulled down by its weight and back by the air it is ridden
// through, and slides over the skin of the neck without ever going into it. The chains are
// worked out on the processor (about 120 of them) and laid into a small picture, one row
// to a lock. The graphics card draws single strands along them, as in tail-strands.ts,
// and under them one ribbon to each lock, which is all that is left from far away.
// The first pose after a jump in time starts from the hair at rest and lets it settle in
// the air of that moment, so a seek shows a mane in full stream.
import * as T from 'three'
import {hairMaterial,strandDepth} from '../hair'
import {economy} from '../lite'
import {clip,rand} from '../mesh'
import {fit as standing} from '../fit'
import {bodyOf,fitOf} from './build'
import {marksFor,none,type Marks} from './marks'

export type ManeStyle='pulled'|'long'|'hogged'
const g0=9.81,STEP=1/120
const ramp=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// n joints in a chain, how many locks on the crest, on the forehead and of short hair that
// stands off the parting; length of a lock in metres, from and to; wisps it falls into; strands in all, and
// where a strand has its joints, in links of its lock: close up, and from two horses' lengths on.
const styles={
 pulled:{n:7,crest:104,brow:26,stray:34,long:[.120,.178],drag:.095,front:[.15,.265],wisps:23,most:7600,joints:[[0,1,2,3,4,5,6,7],[0,1.4,3.2,5.2,7]],scale:.42,stiff:[420,120],damp:16,broad:1.15},
 long:{n:11,crest:112,brow:32,stray:30,long:[.24,.42],drag:.150,front:[.22,.38],wisps:15,most:7600,joints:[[0,1,2,3.5,5,6.5,8,9.5,11],[0,1.5,3.6,6,8.5,11]],scale:.80,stiff:[260,30],damp:10,broad:1.6},
 // Shaved to a brush: short bristles in three uneven rows that stand up along the crest.
 hogged:{n:3,crest:230,brow:0,stray:0,long:[.024,.031],drag:.020,front:[.02,.03],wisps:0,most:9500,joints:[[0,1,2,3],[0,1.4,3]],scale:.62,stiff:[1500,900],damp:26,broad:1}
} as const
// What a mane is on a body that stands still: for every joint of every lock the place where
// it rests, the skin below it with its normal and the joints of the horse that carry both.
type Rest={
 rows:number,crest:number,n:number,step:Float32Array      // length of one link, by lock
 at:Float32Array,skin:Float32Array,out:Float32Array       // 3 for each joint
 bones:Uint16Array,share:Float32Array                     // 4 for each joint
 half:Float32Array,room:Float32Array                      // half the width, and the air under it
 own:Float32Array                                         // 4 for each lock: stiffness, drag, moment, kind
 pace:number                                              // locks for each metre of the crest
}
const rests=new WeakMap<T.BufferGeometry,Map<string,Rest>>()
function lay(horse:T.SkinnedMesh,style:ManeStyle,front:boolean,grown:number,{other,brow:lock}:Marks=none):Rest{
 const g=horse.geometry,key=style+front+grown.toFixed(2)+other.join()+lock.join(),known=rests.get(g)??new Map<string,Rest>();rests.set(g,known)
 const found=known.get(key);if(found)return found
 const {n,crest,brow,stray,long,front:fringe,broad,wisps}=styles[style],own=bodyOf(horse.skeleton),fit=fitOf(own)
 const P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,first=g.attributes.rest??P
 // Skin of neck and forehead in boxes of 3 cm, seen from the side.
 const box=.03,boxes=new Map<number,number[]>(),cell=(x:number,y:number)=>Math.floor(x/box)*1000+Math.floor(y/box)
 for(let i=0;i<P.count;i++){
  const x=first.getX(i),y=first.getY(i);if(x<.36||y<1.25||x>1.42||N.getY(i)<-.8)continue
  // Not the ears: hair does not climb them.
  if(y>2.06&&Math.abs(first.getZ(i))>.045)continue
  const k=cell(P.getX(i),P.getY(i)),l=boxes.get(k);if(l)l.push(i);else boxes.set(k,[i])
 }
 const near=(x:number,y:number,z:number)=>{
  let best=-1,d=1e9
  for(let r=1;r<5;r++){
   for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(r>1&&Math.max(Math.abs(a),Math.abs(b))<r)continue
    for(const i of boxes.get(cell(x+a*box,y+b*box))??[]){const e=(P.getX(i)-x)**2+(P.getY(i)-y)**2+(P.getZ(i)-z)**2;if(e<d){d=e;best=i}}
   }
   if(best>=0&&d<(r*box)**2)break
  }
  return best
 }
 const rows=crest+(front?brow:0)+stray,knots=rows*(n+1),r=rand(4711)
 const o:Rest={rows,crest,n,step:new Float32Array(rows),at:new Float32Array(3*knots),skin:new Float32Array(3*knots),out:new Float32Array(3*knots),bones:new Uint16Array(4*knots),share:new Float32Array(4*knots),half:new Float32Array(knots),room:new Float32Array(knots),own:new Float32Array(4*rows),pace:0}
 // From the front of the pad to a hand behind the headpiece of the bridle.
 const line=fit.crest,a0=.435+(line[3][0]-standing.crest[3][0]),a1=1.050+(line[13][0]-standing.crest[13][0])
 const top=(x:number)=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const [u,v]=[line[i-1],line[i]],k=clip((x-u[0])/(v[0]-u[0]));return u[1]+(v[1]-u[1])*k}
 o.pace=crest/Math.hypot(a1-a0,top(a1)-top(a0))
 const p=new T.Vector3(),q=new T.Vector3(),d=new T.Vector3(),nor=new T.Vector3(),way=new T.Vector3(),down=new T.Vector3()
 for(let i=0;i<rows;i++){
  const stands=i<crest?style==='hogged'?3:0:front&&i<crest+brow?1:2,at=stands===2?r():(i+.2+.6*r())/crest,
   // Combed to the right, but here and there a hand's breadth has always fallen to the left.
   kind=stands===0&&(other.some(([a,b])=>at>a&&at<b)||r()<.045)?4:stands,left=kind===4?-1:1,layer=r(),x=a0+(a1-a0)*at
  let L:number
  if(kind===1){
   // It grows between the ears and falls to a point: most of it to one side, a thinner wisp to the other,
   // with the parting between them, and a few long hairs go their own way across the eye.
   const z=(r()+r()-1)*.027,u=Math.abs(z)/.027,own_=i-crest,lone=own_%9===4,side=lock[0]<0?-1:1,over=lone?side*(own_%2?-1:1):r()<.68?side:-side
   const aim_=lone?over*(.066+.030*r()):over===side?side*(.010+.030*Math.abs(lock[0])+.010*r()):-side*(.020+.012*r())
   p.set(1.126+(line[14][0]-standing.crest[14][0])+(r()-.5)*.034,line[14][1]+.03,z)
   // Long in the middle, thin at the sides, and no two alike.
   L=(fringe[0]+(fringe[1]-fringe[0])*r()**.8)*lock[1]*(1-.38*u)*(over===side||lone?1:.80)*(r()<.22?.62+.2*r():1)
   d.set(1,.45,z*9+(r()-.5)*.25);way.set(0,0,1);down.set(.42,-1,1.15*(aim_-z)/Math.max(.10,L)+(r()-.5)*.10)
  }else{
   way.set(.02,top(x+.01)-top(x-.01),0).normalize()
   p.set(x,top(x)+.012,left*(r()-.55)*(kind===2||kind===3?.022:.018))
   d.set(0,.55,left*(1+.5*r())).addScaledVector(way,-.32*r());down.set(-.16+(r()-.5)*(style==='long'?.30:.22)+.05*Math.sin(x*37),-1,.05);const drawn=r()
   // Shorter towards both ends, and never cut level.
   const e=Math.sin(Math.PI*clip(.04+.92*at))**.45
   L=(long[0]+(long[1]-long[0])*r()**1.2)*(.66+.34*e)*(r()<.16?.72:1)*grown
   // Hair hangs together: neighbours draw to one wisp, and the wisps lie over each other.
   if(wisps&&kind!==2){const w=at*wisps+.35*Math.sin(at*29),m=(Math.floor(w)+.5+.25*Math.sin(Math.floor(w)*2.4))/wisps;down.x+=1.1*(m-at)*(a1-a0)/L*(.45+.55*drawn)}
   if(kind===3){
    // Upright from the crest, the outer rows leaning out a little, clipped to one line.
    const s=r()-.5;p.z=.026*s;d.set((r()-.5)*.16,1,s*.75).addScaledVector(way,(r()-.5)*.12);L*=1-.28*(2*s)**2
   }
   if(kind===2){L=.018+.040*r();d.set((r()-.7)*.6,.85,.15+1.0*r())}
  }
  const h=L/n;o.step[i]=h
  // March down from the root and fall over the skin.
  const first_=near(p.x,p.y,p.z);q.fromBufferAttribute(P,first_);nor.fromBufferAttribute(N,first_);p.addScaledVector(nor,-nor.dot(p.clone().sub(q))-.0015)
  d.normalize();down.normalize()
  const wave=r()*6.3,curl=(r()-.5)*.16,flat=.0025+(kind===1?.008:.012)*layer
  for(let j=0;j<=n;j++){
   const f=j/n
   if(j){
    const stiff=kind===3?.985:kind===2?.90:.60;d.multiplyScalar(stiff).addScaledVector(down,1-stiff);d.x+=curl*Math.sin(7*f+wave);d.normalize();p.addScaledVector(d,h)
   }
   const v=near(p.x,p.y,p.z);q.fromBufferAttribute(P,v);nor.fromBufferAttribute(N,v)
   // Over the brow band and the strap below it.
   const want=flat*clip(.25+f*3)+(kind===1&&f>.25?.006:0),over=nor.dot(p)-nor.dot(q)
   if(j&&(kind<2||kind===4)&&(over<want||f>.3&&over>want*1.6+.002)){p.addScaledVector(nor,(over<want?want-over:(want*1.6+.002-over)*.6));}
   const k=i*(n+1)+j
   p.toArray(o.at,3*k);q.toArray(o.skin,3*k);nor.toArray(o.out,3*k)
   // At the poll a little of the skin holds on to the back (web/yard/loose.ts knows it too). Hair does not.
   let kept=0;for(let c=0;c<4;c++){const b=J.getComponent(v,c),w=b===0&&p.x>.90?0:W.getComponent(v,c);o.bones[4*k+c]=b;o.share[4*k+c]=w;kept+=w}
   for(let c=0;c<4;c++)o.share[4*k+c]=kept>.01?o.share[4*k+c]/kept:W.getComponent(v,c)
   o.room[k]=.0012+want*.45
   // At the crest the locks stand side by side without a gap. Below they draw together.
   o.half[k]=kind===3?.0088*(1+.15*f):(kind===2?.004:(kind===1?.0075:.0068)*(1-ramp(f,0,.5))+(.0062+.0062*r()*(1-f)+.0025*layer)*broad*ramp(f,0,.4))*(1-.84*f**1.8)
   if(j)d.copy(p).sub(q.fromArray(o.at,3*k-3)).normalize()
  }
  // A forelock belongs to the skull from its roots on. With their share in the neck it stood up as soon as he turned his head.
  if(kind===1){const end=4*(i*(n+1)+n);for(let k=4*i*(n+1);k<end;k++){o.bones[k]=o.bones[end+k%4];o.share[k]=o.share[end+k%4]}}
  o.own.set([.60+.9*r(),.65+.8*r(),r()*1.3+x*11,kind],4*i)
 }
 known.set(key,o);return o
}
export function maneStrands(parent:T.Object3D,horse:T.SkinnedMesh,style:ManeStyle,front:boolean,dyes:{at:(i:number,kind:number,x:number,y:number,z:number,r:()=>number)=>[T.Color,T.Color]},grown=1){
 const {most,scale,stiff,drag:blown,damp,joints}=styles[style],o=lay(horse,style,front,grown,marksFor(bodyOf(horse.skeleton))),{rows,n,crest}=o,knots=rows*(n+1)
 const wide=2*(n+1),data=new Float32Array(4*wide*rows),curves=new T.DataTexture(data,wide,rows,T.RGBAFormat,T.FloatType);curves.name='Mane curves'
 const eye={value:new T.Vector4()},r=rand(2203)
 // Colours by lock, the same for the ribbon and its strands.
 const tones=Array.from({length:rows},(_,i)=>{const k=3*i*(n+1);return dyes.at(i,o.own[4*i+3],o.at[k],o.at[k+1],o.at[k+2],r)})
 function sheet(count:number,ribbon:boolean){
  const g=new T.InstancedBufferGeometry(),strip:number[]=[],faces:number[]=[]
  const along=(js:readonly number[])=>{const from=faces.length;js.forEach((j,k)=>{const i=strip.length/3;strip.push(j/n,-1,0,j/n,1,0);if(k)faces.push(i-2,i-1,i,i,i-1,i+1)});return [from,faces.length-from] as [number,number]}
  const blocks=ribbon?[along(Array.from({length:n+1},(_,j)=>j))]:joints.map(along);g.userData.blocks=blocks;g.setDrawRange(...blocks[0])
  g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(strip,3))
  const place=new Float32Array(4*count),shape=new Float32Array(4*count),root=new Float32Array(3*count),tip=new Float32Array(3*count)
  // A lock on the crest gets a full share, one of the forehead a little more, a stray a few.
  const weight:number[]=[];let sum=0
  for(let i=0;i<rows;i++){sum+=o.own[4*i+3]===2?.10:o.own[4*i+3]===1?1.2:1;weight.push(sum)}
  for(let i=0;i<count;i++){
   let lock=i
   if(!ribbon){const w=r()*sum;lock=0;while(weight[lock]<w)lock++}
   const wild=!ribbon&&r()<.13?1:0,deep=2*r()-1,brush=style==='hogged'
   place.set([lock,ribbon?0:2*r()-1,ribbon?-.6:deep,r()],4*i)
   // The ends are thin because every hair ends at its own place.
   shape.set([ribbon?brush?1:.86:wild?.5+.6*r():brush?.72+.32*r()**.7:.46+.60*r()**.62,wild*(.4+.8*r()),ribbon?1:.7+.7*r()**2,r()],4*i)
   // What lies deep in the lock is in the shade of what lies over it.
   const light=ribbon?.62:(.70+.62*r()**1.5)*(.80+.20*deep),[a,b]=tones[lock],[a2,b2]=tones[ribbon||brush?lock:(lock+1+Math.floor(9*r()))%rows],mix=.62
   // Neighbouring locks lend each other their hair. Each in a colour of its own they looked painted.
   for(const q of ['r','g','b'] as const){const k=3*i+(q==='r'?0:q==='g'?1:2);root[k]=(a[q]+(a2[q]-a[q])*mix)*light;tip[k]=(b[q]+(b2[q]-b[q])*mix)*light}
  }
  for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list,size))
  g.instanceCount=count
  return g
 }
 const white=new T.Color(1,1,1),strand={curves:{value:curves as T.Texture},eye,last:n,scale}
 const ribbons=new T.Mesh(sheet(rows,true),hairMaterial({root:white,tip:white,own:true,cover:.40,strand:{...strand,ribbon:true}}))
 const hairs=new T.Mesh(sheet(most,false),hairMaterial({root:white,tip:white,own:true,strand}))
 ribbons.name='Mane locks';hairs.name='Mane strands';ribbons.customDepthMaterial=strandDepth({...strand,ribbon:true})
 for(const m of [ribbons,hairs]){m.frustumCulled=false;m.receiveShadow=true;parent.add(m)}
 ribbons.castShadow=true
 // The picture goes with the horse.
 hairs.material.addEventListener('dispose',()=>curves.dispose())
 // The rain that hair is drawn with is known to its shader (web/light/soak.ts).
 let program:{uniforms:Record<string,{value:unknown}>}|undefined
 const first=hairs.material.onBeforeCompile;hairs.material.onBeforeCompile=function(shader,renderer){first.call(this,shader,renderer);program=shader}
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4()
 const look=(camera:T.Camera,o_:T.Object3D)=>{
  at.setFromMatrixPosition(camera.matrixWorld);mid.set(.8,1.9,.05).applyMatrix4(o_.matrixWorld)
  const narrow=camera.projectionMatrix.elements[5],far=at.distanceTo(mid)*3.2/narrow,brief=economy(false);economy(brief)
  const share=brief?0:clip((13-far)/9.5)**1.3
  at.applyMatrix4(back.copy(o_.matrixWorld).invert())
  eye.value.set(at.x,at.y,at.z,(1/narrow/900)*(share>0?1/Math.sqrt(Math.max(.25,share)):1))
  return share
 }
 ribbons.onBeforeRender=(_r,_s,camera)=>{look(camera,ribbons)}
 hairs.onBeforeRender=(_r,_s,camera)=>{const g=hairs.geometry as T.InstancedBufferGeometry,share=look(camera,hairs);g.instanceCount=Math.round(most*share);g.setDrawRange(...(g.userData.blocks as [number,number][])[share>.72?0:1])}

 // ---- How it moves
 const aim=new Float32Array(3*knots),was=new Float32Array(3*knots),skin=new Float32Array(3*knots),out=new Float32Array(3*knots),p=new Float32Array(3*knots),v=new Float32Array(3*knots)
 let last=NaN
 const bones=horse.skeleton.bones
 // Every joint of the horse carries a point by its matrix alone (docs/horse-rig.md).
 const hold:number[]=[];for(let k=0;k<knots;k++)for(let c=0;c<4;c++)if(o.share[4*k+c]>.004)hold.push(k,o.bones[4*k+c],o.share[4*k+c])
 const held=Float32Array.from(hold),{at:A,skin:S,out:N}=o
 function carry(){
  aim.fill(0);skin.fill(0);out.fill(0)
  for(let h=0;h<held.length;h+=3){
   const q=3*held[h],m=bones[held[h+1]].matrix.elements,w=held[h+2],ax=A[q],ay=A[q+1],az=A[q+2],sx=S[q],sy=S[q+1],sz=S[q+2],nx=N[q],ny=N[q+1],nz=N[q+2]
   for(let i=0;i<3;i++){
    const a=m[i]*w,b=m[4+i]*w,d=m[8+i]*w,e=m[12+i]*w
    aim[q+i]+=a*ax+b*ay+d*az+e;skin[q+i]+=a*sx+b*sy+d*sz+e;out[q+i]+=a*nx+b*ny+d*nz
   }
  }
  // The roots at the poll go with the skull and the ends below them with the neck: once the head is down
  // that would hold the ends above their roots. Hair has weight, and never wants to stand up.
  for(let i=0;i<rows;i++){const kind=o.own[4*i+3];if(kind===2||kind===3)continue
   for(let j=2,q=3*(i*(n+1)+2)+1;j<=n;j++,q+=3)aim[q]=Math.min(aim[q],aim[q-3]-.3*o.step[i])}
 }
 // What the rider holds before the neck. Each rein is a line from the bit to the hand, read
 // off the leather as it was laid in this pose; the hair that falls to its side hangs over
 // it. Round each fist it parts.
 const straps:T.BufferAttribute[]=[],FIST=.052,line=new Float32Array(2*3*21),fists=new Float32Array(6);let held_=0,sought=false
 function feel(){
  if(!sought){sought=true;for(const c of parent.parent?.children??[])if(c.name==='Rein')straps.push((c as T.Mesh).geometry.attributes.core as T.BufferAttribute)}
  held_=0
  for(const s of straps){
   const ring=s.count/21,z=s.getZ(s.count-1);if(!Number.isInteger(ring))continue
   for(let i=0,l=z>0?0:63;i<21;i++,l+=3){line[l]=s.getX(i*ring);line[l+1]=s.getY(i*ring);line[l+2]=s.getZ(i*ring)}
   const q=z>0?0:3;fists[q]=s.getX(s.count-1);fists[q+1]=s.getY(s.count-1);fists[q+2]=z;held_|=z>0?1:2
  }
 }
 // One step of all chains. u says how far the horse has got from the last pose to this one.
 function step(t:number,speed:number,sweep:number,u:number,wet:number,rate:number){
  const gust=.55+.30*Math.sin(t*1.7)+.22*Math.sin(t*3.9+1),calm=.55*gust,heavy=1-.55*wet,keep=Math.exp(-damp*STEP)
  // Hair clings to the hair beside it: locks go up and come down in waves, not one by one.
  for(let i=1;i<crest-1;i++)for(let q=3*(i*(n+1)+1),e=q+3*n;q<e;q++)v[q]+=.20*(v[q-3*(n+1)]+v[q+3*(n+1)]-2*v[q])
  for(let i=0;i<rows;i++){
   const own=4*i,firm=o.own[own],drag=o.own[own+1],moment=o.own[own+2],kind=o.own[own+3],L=o.step[i],row=i*(n+1),free=kind===3?.12:kind===2?.35:1
   // The mane has been combed to the right, and there most of it stays.
   // The air breaks up behind the ears and the rider's hands: locks side by side lift
   // together, a little later towards the withers.
   const a=t*8.6-moment,flap=Math.sin(a)+.5*Math.sin(1.83*a+moment*3)
   const ax=-speed*(1+.16*flap)-.5*calm,ay=speed*(.10+.17*Math.sin(.83*a+1))+.18*calm,az=.75*calm*Math.sin(t*1.3+moment*.4)+speed*(kind===1?0:kind===4?-.07:.07)+speed*.10*Math.sin(1.21*a+2)+sweep*speed*.12
   let k=3*row
   for(let c=0;c<3;c++){p[k+c]=was[k+c]+(aim[k+c]-was[k+c])*u;v[k+c]=0}
   for(let j=1;j<=n;j++){
    k=3*(row+j);const f=j/n,back_=k-3
    // Close to the skin the air is slow.
    const open=(.25+.75*Math.min(1,f*1.5))*(kind===1?.55:1),dx=ax*open-v[k],dy=ay*open-v[k+1],dz=az*open-v[k+2],D=blown*drag*free*heavy*heavy*Math.sqrt(dx*dx+dy*dy+dz*dz)
    const K=(stiff[0]+(stiff[1]-stiff[0])*Math.sqrt(f))*firm*(kind===2?2.2:1)*heavy
    const X=p[k],Y=p[k+1],Z=p[k+2],ox=(aim[k]-was[k])*rate,oy=(aim[k+1]-was[k+1])*rate,oz=(aim[k+2]-was[k+2])*rate
    // What is lost to friction is lost against the neck, which moves itself.
    v[k]=ox+(v[k]-ox+(dx*D+(was[k]+(aim[k]-was[k])*u-X)*K)*STEP)*keep
    v[k+1]=oy+(v[k+1]-oy+(dy*D-g0*free+(was[k+1]+(aim[k+1]-was[k+1])*u-Y)*K)*STEP)*keep
    v[k+2]=oz+(v[k+2]-oz+(dz*D+(was[k+2]+(aim[k+2]-was[k+2])*u-Z)*K)*STEP)*keep
    let x=X+v[k]*STEP,y=Y+v[k+1]*STEP,z=Z+v[k+2]*STEP
    // A lock does not kink: each link would go on where the last one pointed.
    if(j>1){const b=3*(row+j-2),h=.16;x+=(2*p[back_]-p[b]-x)*h;y+=(2*p[back_+1]-p[b+1]-y)*h;z+=(2*p[back_+2]-p[b+2]-z)*h}
    // A link keeps its length.
    let ex=x-p[back_],ey=y-p[back_+1],ez=z-p[back_+2],l=L/Math.max(1e-5,Math.sqrt(ex*ex+ey*ey+ez*ez))
    // What the link pulls this joint back it pulls the joint above it forward: without
    // this a chain that is only ever shortened from below whips by itself.
    if(j>1){const s=.85/STEP;v[back_]-=ex*(l-1)*s;v[back_+1]-=ey*(l-1)*s;v[back_+2]-=ez*(l-1)*s}
    x=p[back_]+ex*l;y=p[back_+1]+ey*l;z=p[back_+2]+ez*l
    // How fast it goes is settled before the skin pushes: skin stops hair and never throws it.
    let vx=(x-X)/STEP,vy=(y-Y)/STEP,vz=(z-Z)/STEP
    // The skin below it now: hair that streams back lies over the neck of the locks behind it.
    // What is pushed out of it must also keep its length, so a few times in turn.
    let touch=false
    for(let c=0;c<4;c++){
     let s=k,left=1,mid_=0
     if(kind===0||kind===4){
      const beside=Math.max(0,Math.min(crest-1,Math.round(i+(x-aim[k])*o.pace*.85))),to=beside*(n+1),top=skin[3*to+2]-S[3*to+2]  // the middle of the neck here
      let m=j;while(m>0&&skin[3*(to+m)+1]<y-.004)m--
      s=3*(to+m)
      // Thrown over the crest it lies on the other side, which is the same seen in a mirror.
      // The skin that is known there is the left one where the locks beside it fall to the left.
      if(m)left=o.own[4*beside+3]===4?z>top+.004?-1:1:z<top-.004?-1:1;mid_=top
      const over=(x-skin[s])*out[s]+(y-skin[s+1])*out[s+1]+(left>0?z-skin[s+2]:2*mid_-z-skin[s+2])*out[s+2]-o.room[row+j]
      if(over>-1e-4)break
      x-=over*out[s];y-=over*out[s+1];z-=over*out[s+2]*left
      const into=(vx-ox)*out[s]+(vy-oy)*out[s+1]+(vz-oz)*out[s+2]*left;if(into<0){vx-=into*out[s];vy-=into*out[s+1];vz-=into*out[s+2]*left}
     }else{
      const over=(x-skin[s])*out[s]+(y-skin[s+1])*out[s+1]+(z-skin[s+2])*out[s+2]-o.room[row+j]
      if(over>-1e-4)break
      x-=over*out[s];y-=over*out[s+1];z-=over*out[s+2]
      const into=(vx-ox)*out[s]+(vy-oy)*out[s+1]+(vz-oz)*out[s+2];if(into<0){vx-=into*out[s];vy-=into*out[s+1];vz-=into*out[s+2]}
     }
     touch=true
     ex=x-p[back_];ey=y-p[back_+1];ez=z-p[back_+2];l=L/Math.max(1e-5,Math.sqrt(ex*ex+ey*ey+ez*ez));x=p[back_]+ex*l;y=p[back_+1]+ey*l;z=p[back_+2]+ez*l
    }
    if((kind===0||kind===4)&&held_&&j>1){
     const right=z>(kind===4?.01:-.01),l_=right?0:63,d=right?1:-1,g=held_&(right?1:2)?(x-line[l_])/(line[l_+60]-line[l_])*20:-1
     if(g>0&&g<20){
      const i_=Math.floor(g),f_=g-i_,a_=l_+3*i_,dy_=Math.abs(y-line[a_+1]-(line[a_+4]-line[a_+1])*f_),over=d*(line[a_+2]+(line[a_+5]-line[a_+2])*f_)+.013-.35*dy_
      if(dy_<.034&&d*z<over){z=d*over;if(d*(vz-oz)<0)vz=oz;touch=true}
     }
     for(let h=0;h<6;h+=3){
      const hx=x-fists[h],hy=y-fists[h+1],hz=z-fists[h+2],d_=Math.sqrt(hx*hx+hy*hy+hz*hz);if(d_>=FIST||d_<1e-4||!(held_&(h?2:1)))continue
      const s=FIST/d_;x=fists[h]+hx*s;y=fists[h+1]+hy*s;z=fists[h+2]+hz*s
      const into=((vx-ox)*hx+(vy-oy)*hy+(vz-oz)*hz)/d_;if(into<0){vx-=into*hx/d_;vy-=into*hy/d_;vz-=into*hz/d_}
      touch=true
     }
    }
    const rub=touch?.88:1;v[k]=ox+(vx-ox)*rub;v[k+1]=oy+(vy-oy)*rub;v[k+2]=oz+(vz-oz)*rub
    p[k]=x;p[k+1]=y;p[k+2]=z
   }
  }
 }
 function lift(){
  for(let i=0;i<rows;i++)for(let j=0;j<=n;j++){
   const k=i*(n+1)+j,to=4*(i*wide+j),q=3*k
   data[to]=p[q];data[to+1]=p[q+1];data[to+2]=p[q+2];data[to+3]=o.half[k]
   const m=to+4*(n+1);data[m]=out[q];data[m+1]=out[q+1];data[m+2]=out[q+2]
  }
  curves.needsUpdate=true
 }
 function set(t:number,speed:number,sweep:number){
  const dt=t-last
  if(dt===0)return
  carry();feel()
  const wet=clip(((program?.uniforms.soakNow?.value as T.Vector4|undefined)?.x??0)*1.8)
  if(dt>0&&dt<.2){const steps=Math.max(1,Math.round(dt/STEP));for(let i=1;i<=steps;i++)step(last+dt*i/steps,speed,sweep,i/steps,wet,1/dt)}
  // From rest, for .4 s in the air of now.
  else{was.set(aim);p.set(aim);v.fill(0);for(let i=47;i>=0;i--)step(t-i*STEP,speed,sweep,1,wet,0)}
  was.set(aim);last=t;lift()
 }
 return {set,ribbons,hairs,rest:o,points:p,skin,out}
}
