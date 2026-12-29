// Loose manes and forelocks, hair by hair. Every lock is a line of a few points that
// grows from the crest and lies down over the skin. For each picture the lines are worked out afresh from where the
// neck is at that moment: hair bends towards the ground when the neck goes down, streams in the air it is ridden
// through, lifts off and falls back with the stride (horse/hair-swing.ts), and never goes into the skin. Nothing is
// remembered from one picture of a ride to the next, so a replay may run backwards. The lines (about 180 of them) are laid into a
// small picture, one row to a lock. The graphics card draws single strands along them, as in tail-strands.ts,
// and under them one ribbon to each lock, which is all that is left from far away.
// Where the forelock grows and falls is in horse/forelock.ts.
import * as T from 'three'
import {hairMaterial,strandDepth} from '../hair'
import {economy} from '../lite'
import {clip,rand} from '../mesh'
import {fit as standing} from '../fit'
import {bodyOf,fitOf} from './build'
import {marksFor,none,type Marks} from './marks'
import {forelock} from './forelock'
import {swinging,type Stride} from './hair-swing'
import {engineMane} from '../engine/mane'

export type ManeStyle='pulled'|'long'|'hogged'
const ramp=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// n joints in a chain, how many locks on the crest, on the forehead and of short hair that
// stands off the parting; length of a lock in metres, from and to, and of the forelock; wisps it falls into; strands in all, and
// where a strand has its joints, in links of its lock: close up, and from two horses' lengths on.
// air: how much of the wind it takes. hangs: how gladly it follows its weight and not its root, at the root and at the end.
const styles={
 pulled:{n:7,crest:104,brow:66,stray:34,long:[.118,.182],front:[.205,.330],wisps:23,most:7600,joints:[[0,1,2,3,4,5,6,7],[0,1.4,3.2,5.2,7]],scale:.42,air:.0052,hangs:[.35,1.5],broad:1.15},
 long:{n:11,crest:112,brow:70,stray:30,long:[.24,.42],front:[.27,.40],wisps:15,most:7600,joints:[[0,1,2,3.5,5,6.5,8,9.5,11],[0,1.5,3.6,6,8.5,11]],scale:.80,air:.0095,hangs:[.45,2.2],broad:1.6},
 // Shaved to a brush: short bristles in three uneven rows that stand up along the crest.
 hogged:{n:3,crest:230,brow:0,stray:0,long:[.024,.031],front:[.02,.03],wisps:0,most:9500,joints:[[0,1,2,3],[0,1.4,3]],scale:.62,air:.0004,hangs:[0,0],broad:1}
} as const
// What a mane is on a body that stands still: for every joint of every lock the place where
// it rests, the skin below it with its normal and the joints of the horse that carry both.
type Rest={
 rows:number,crest:number,n:number,step:Float32Array      // length of one link, by lock
 at:Float32Array,skin:Float32Array,out:Float32Array       // 3 for each joint
 bones:Uint16Array,share:Float32Array                     // 4 for each joint
 half:Float32Array,room:Float32Array                      // half the width, and the air under it
 own:Float32Array                                         // 4 for each lock: how soft, how much air it takes, moment, kind
 wisp:Uint8Array                                          // which strings it joins when it is wet
 tone:Float32Array,                                       // how light a lock of the forelock is against the others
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
 const o:Rest={rows,crest,n,step:new Float32Array(rows),at:new Float32Array(3*knots),skin:new Float32Array(3*knots),out:new Float32Array(3*knots),bones:new Uint16Array(4*knots),share:new Float32Array(4*knots),half:new Float32Array(knots),room:new Float32Array(knots),own:new Float32Array(4*rows),wisp:new Uint8Array(rows),tone:new Float32Array(rows).fill(1),pace:0}
 // From the front of the pad to a hand behind the headpiece of the bridle.
 const line=fit.crest,a0=.435+(line[3][0]-standing.crest[3][0]),a1=1.050+(line[13][0]-standing.crest[13][0])
 const top=(x:number)=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const [u,v]=[line[i-1],line[i]],k=clip((x-u[0])/(v[0]-u[0]));return u[1]+(v[1]-u[1])*k}
 o.pace=crest/Math.hypot(a1-a0,top(a1)-top(a0))
 const ears=horse.skeleton.bones.flatMap((b,i)=>/Ear$/.test(b.name)?[i]:[])
 const p=new T.Vector3(),q=new T.Vector3(),d=new T.Vector3(),nor=new T.Vector3(),way=new T.Vector3(),down=new T.Vector3()
 for(let i=0;i<rows;i++){
  const stands=i<crest?style==='hogged'?3:0:front&&i<crest+brow?1:2,at=stands===2?r():(i+.2+.6*r())/crest,
   // Combed to the right, but here and there a hand's breadth has always fallen to the left.
   kind=stands===0&&other.some(([a,b])=>at>a&&at<b)?4:stands,left=kind===4?-1:1,layer=r(),x=a0+(a1-a0)*at
  let L:number
  if(kind===1){
   const f=forelock(i-crest,brow,n,lock,fringe,style==='long',r),x0=1.126+(line[14][0]-standing.crest[14][0])
   o.wisp[i]=100+f.wisp;o.step[i]=f.long/n;{const heavy=Math.max(1,lock[1])**-3;o.own.set([(.60+.9*r())*heavy,(.65+.8*r())*heavy,r()*.9+f.wisp*.8,kind],4*i)} // a long one is heavy and swings no farther
   p.set(x0-f.back,line[14][1]+.03,f.side[0]);d.set(...f.aim).normalize();o.tone[i]=f.tone
   for(let j=0;j<=n;j++){
    const k=i*(n+1)+j,h=o.step[i],dz=j?clip(f.side[j]-p.z,-.72*h,.72*h):0
    if(j){d.multiplyScalar(j<3?.55:.35).add(down.set(.30,-1,0).multiplyScalar(j<3?.34:.65));d.z=0;d.normalize().multiplyScalar(Math.sqrt(h*h-dz*dz));d.z=dz;p.add(d)}
    const v=near(p.x,p.y,p.z);q.fromBufferAttribute(P,v);nor.fromBufferAttribute(N,v)
    // It lies on the forehead in layers, those from behind the ears uppermost. A few run flat along the skin,
    // and a brow band goes over them.
    const want=f.high[j],over=nor.dot(p)-nor.dot(q);p.addScaledVector(nor,j?want-over:-.0015-over)
    if(j){const b=q.clone(),l=3*(k-1);d.set(p.x-o.at[l],p.y-o.at[l+1],p.z-o.at[l+2]).normalize();p.set(o.at[l],o.at[l+1],o.at[l+2]).addScaledVector(d,h);q.copy(b)}
    p.toArray(o.at,3*k);q.toArray(o.skin,3*k);nor.toArray(o.out,3*k)
    o.room[k]=j?Math.min(.0012+want*.45,want):0;o.half[k]=f.half[j]
   }
   // All of it belongs to the skull, and to nothing that moves on it: with a share in the neck the roots stayed behind as soon as he
   // turned his head, with one in an ear or a lid the lock went round with that and stood up. So it asks the one place on the
   // forehead that hangs on the skull alone.
   {const v=near(1.283+(line[14][0]-standing.crest[14][0]),1.955+(line[14][1]-standing.crest[14][1]),0);let most=0;for(let c=1;c<4;c++)if(W.getComponent(v,c)>W.getComponent(v,most))most=c
    for(let k=4*i*(n+1),e=k+4*(n+1);k<e;k++){o.bones[k]=J.getComponent(v,most);o.share[k]=k%4?0:1}}
   continue
  }
  {
   way.set(.02,top(x+.01)-top(x-.01),0).normalize()
   // They grow on both sides of the crest, three fingers wide: from the saddle the left ones were missing and one saw grey skin.
   p.set(x,top(x)+.012,left*(kind===2||kind===3?(r()-.55)*.022:(r()-.62)*.032))
   d.set(0,.55,left*(1+.5*r())).addScaledVector(way,-.32*r());down.set(-.16+(r()-.5)*(style==='long'?.30:.22)+.05*Math.sin(x*37),-1,.05);const drawn=r()
   // Shorter towards both ends, and never cut level.
   const e=Math.sin(Math.PI*clip(.04+.92*at))**.45
   // Before the withers it is short: rug and saddle rub there, and longer locks stood up in a point.
   L=(long[0]+(long[1]-long[0])*r()**1.2)*(.66+.34*e)*(.45+.55*clip(at/.11))*(r()<.16?.72:1)*grown
   // Hair hangs together: neighbours draw to one wisp, and the wisps lie over each other.
   if(wisps&&kind!==2){const w=at*wisps+.35*Math.sin(at*29);o.wisp[i]=clip(Math.floor(w*.62),0,60)+(kind===4?60:0);const m=(Math.floor(w)+.5+.25*Math.sin(Math.floor(w)*2.4))/wisps;down.x+=1.1*(m-at)*(a1-a0)/L*(.45+.55*drawn)}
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
  // Side by side without a gap where they grow, and from there on one lock broad and the next a few hairs.
  const wave=r()*6.3,curl=(r()-.5)*.16,flat=style==='hogged'?.0025+.011*layer:.0035+.015*layer,own_=kind===3||kind===2?1:.58+1.08*((i*.7548777)%1)**1.6
  for(let j=0;j<=n;j++){
   const f=j/n
   if(j){
    const stiff=kind===3?.985:kind===2?.90:.60;d.multiplyScalar(stiff).addScaledVector(down,1-stiff);d.x+=curl*Math.sin(7*f+wave);d.normalize();p.addScaledVector(d,h)
   }
   const v=near(p.x,p.y,p.z);q.fromBufferAttribute(P,v);nor.fromBufferAttribute(N,v)
   const want=flat*clip(.25+f*3),over=nor.dot(p)-nor.dot(q)
   if(j&&(kind<2||kind===4)&&(over<want||f>.3&&over>want*1.6+.002)){p.addScaledVector(nor,(over<want?want-over:(want*1.6+.002-over)*.6));}
   const k=i*(n+1)+j
   p.toArray(o.at,3*k);q.toArray(o.skin,3*k);nor.toArray(o.out,3*k)
   // At the poll a little of the skin holds on to the back (web/yard/loose.ts knows it too), and some to the ears. Hair does not:
   // a lock that ended beside an ear went round with it and stood up by a hand's breadth whenever a horse at home pricked it.
   let kept=0;for(let c=0;c<4;c++){const b=J.getComponent(v,c),w=b===0&&p.x>.90||ears.includes(b)?0:W.getComponent(v,c);o.bones[4*k+c]=b;o.share[4*k+c]=w;kept+=w}
   for(let c=0;c<4;c++)o.share[4*k+c]=kept>.01?o.share[4*k+c]/kept:W.getComponent(v,c)
   o.room[k]=.0012+want*.45
   // Each comes to a point in the skin, or on a chestnut the parting was a stair cut out of paper.
   // At the crest the locks stand side by side without a gap. Below they draw together.
   o.half[k]=kind===3?.0088*(1+.15*f):(kind===2?.004:.0068*(1-ramp(f,0,.5))+(.0062+.0062*r()*(1-f)+.0025*layer)*broad*own_*ramp(f,0,.4))*(1-.62*f**2.2)*(j||kind>1&&kind<4?1:.28)
   if(j)d.copy(p).sub(q.fromArray(o.at,3*k-3)).normalize()
  }
  // Its moment: the wind and the stride run along the crest from the poll to the withers, and no two locks go quite together.
  o.own.set([.60+.9*r(),.65+.8*r(),r()*.9+(1-at)*7,kind],4*i)
 }
 known.set(key,o);return o
}
// The colour of a lock at its root and end; what the sun has made of the hairs that lie outermost, and how many of them; and for a grey the
// colours that lie side by side in it, white and slate.
export type Dyes={at:(i:number,kind:number,x:number,y:number,z:number,r:()=>number)=>[T.Color,T.Color],rust?:T.Color,sunned?:number,mixed?:T.Color[]}
// few: a small machine. It gets the forelock alone, in a seventh of the strands with half the joints, because that hangs in the middle of
// his face; what hangs from the crest stays the cut-out cards of hair.glb.
export function maneStrands(parent:T.Object3D,horse:T.SkinnedMesh,style:ManeStyle,front:boolean,dyes:Dyes,grown=1,few=false,enough=9999){
 const {scale,air,hangs}=styles[style],most=few?1050:Math.min(enough,styles[style].most),joints=few?[styles[style].joints[1],styles[style].joints[1]]:styles[style].joints,own_=marksFor(bodyOf(horse.skeleton)),o=lay(horse,style,front,grown,own_),{rows,n,crest}=o,knots=rows*(n+1)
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
  for(let i=0;i<rows;i++){sum+=few&&o.own[4*i+3]!==1?0:o.own[4*i+3]===2?.10:o.own[4*i+3]===1?(o.step[i]*n<.15?.45:1.75)*own_.brow[1]**1.2:1;weight.push(sum)}
  // On a chestnut the hair comes out of a coat of its own colour. With dark roots the parting was a row of scales.
  const red=ribbon?clip((tones.reduce((q,[a])=>q+.3*a.r+.6*a.g+.1*a.b,0)/rows-.012)/.04):0
  for(let i=0;i<count;i++){
   let lock=ribbon&&few?crest+i:i
   if(!ribbon){const w=r()*sum;lock=0;while(weight[lock]<w)lock++}
   const wild=!ribbon&&r()<(o.own[4*lock+3]===1?.17:.13)?1:0,deep=2*r()-1,brush=style==='hogged'
   place.set([lock,ribbon?0:2*r()-1,ribbon?-.6:deep,r()],4*i)
   // The ends are thin because every hair ends at its own place.
   shape.set([ribbon?brush?1:.86:wild?.5+.6*r():brush?.72+.32*r()**.7:o.own[4*lock+3]===1?.36+.68*r()**1.1:.46+.60*r()**.62,wild*(.4+.8*r()),ribbon?1:.7+.7*r()**2,r()],4*i)
   // What lies deep in the lock is in the shade of what lies over it.
   const light=o.tone[lock]*(ribbon?o.own[4*lock+3]===1?.44:.56:(.70+.62*r()**1.5)*(.80+.20*deep)),[a,b]=tones[lock],[a2,b2]=tones[ribbon||brush?lock:(lock+1+Math.floor(9*r()))%rows],mix=o.own[4*lock+3]===1?.22:.62
   // Neighbouring locks lend each other their hair. Each in a colour of its own they looked painted.
   // Only the hairs that lie outside have rusted in the sun, and most at their ends.
   const sun=!ribbon&&!brush&&dyes.rust&&(wild||deep>.35)&&r()<(dyes.sunned??0)*(wild?3:2.4)*(o.own[4*lock+3]===1?.45:1)?.25+.50*r():0,odd=!ribbon&&dyes.mixed&&r()<.36?dyes.mixed[Math.floor(r()*dyes.mixed.length)]:undefined
   for(const q of ['r','g','b'] as const){const k=3*i+(q==='r'?0:q==='g'?1:2),x0=odd?odd[q]:a[q]+(a2[q]-a[q])*mix,y=odd?odd[q]*1.06:b[q]+(b2[q]-b[q])*mix,c=dyes.rust?.[q]??0,x=x0+(1.5*y-x0)*.8*red;root[k]=(x+(c-x)*sun*.18)*light*(o.own[4*lock+3]===1?.55:brush?1:ribbon?.72+.62*red:.72);tip[k]=(y+(c-y)*sun)*light}
  }
  // From farther off a hair is thinner than a point of the picture, and what is drawn there is chance: one pale one among the dark, the next
  // beside it. The forelock was a net of dots. Hairs keep together in tresses, three or four to a lock, so there each takes the light of its
  // tress. shape.w is what its colour has to be multiplied with for that.
  if(!ribbon){
   const tress=(i:number)=>4*place[4*i]+Math.min(3,Math.floor(2*place[4*i+1]+2)),sums=new Float32Array(4*rows),many=new Float32Array(4*rows),bright=(l:Float32Array,i:number)=>.3*l[3*i]+.6*l[3*i+1]+.1*l[3*i+2]
   for(let i=0;i<count;i++){sums[tress(i)]+=bright(root,i);many[tress(i)]++}
   for(let i=0;i<count;i++){const k=tress(i);shape[4*i+3]=T.MathUtils.clamp(sums[k]/many[k]/Math.max(1e-4,bright(root,i)),.22,9)}
  }
  for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list,size))
  g.instanceCount=count
  return g
 }
 const white=new T.Color(1,1,1),strand={curves:{value:curves as T.Texture},eye,last:n,scale}
 const ribbons=new T.Mesh(sheet(few?styles[style].brow:rows,true),hairMaterial({root:white,tip:white,own:true,cover:.40,strand:{...strand,ribbon:true}}))
 const hairs=new T.Mesh(sheet(most,false),hairMaterial({root:white,tip:white,own:true,strand}))
 ribbons.name='Mane locks';hairs.name='Mane strands';Object.defineProperty(hairs.userData,'curves',{get:()=>curves.image.data});ribbons.customDepthMaterial=strandDepth({...strand,ribbon:true})
 for(const m of [ribbons,hairs]){m.frustumCulled=false;m.receiveShadow=true;parent.add(m)}
 ribbons.castShadow=true
 // The picture goes with the horse.
 hairs.material.addEventListener('dispose',()=>curves.dispose())
 // The rain that hair is drawn with is known to its shader (web/light/soak.ts).
 let program:{uniforms:Record<string,{value:unknown}>}|undefined
 const first=hairs.material.onBeforeCompile;hairs.material.onBeforeCompile=function(shader,renderer){first.call(this,shader,renderer);program=shader}
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4(),size=new T.Vector2()
 // A strand is as wide as the picture has points: counted for a picture of 900 lines, whatever its size was, in one of 400 it fell between them.
 const look=(gl:T.WebGLRenderer,camera:T.Camera,o_:T.Object3D)=>{
  at.setFromMatrixPosition(camera.matrixWorld);mid.set(.8,1.9,.05).applyMatrix4(o_.matrixWorld)
  const narrow=camera.projectionMatrix.elements[5],far=at.distanceTo(mid)*3.2/narrow,brief=economy(false);economy(brief)
  const share=few?far<9?1:0:brief?0:clip((13-far)/9.5)**1.3
  at.applyMatrix4(back.copy(o_.matrixWorld).invert())
  const tall=gl.getRenderTarget?.()?.height??gl.getDrawingBufferSize?.(size).y??900
  eye.value.set(at.x,at.y,at.z,(1/narrow/T.MathUtils.clamp(.82*tall,300,2200))*(few?1.8:share>0?1/Math.sqrt(Math.max(.25,share)):1))
  return share
 }
 ribbons.onBeforeRender=(gl,_s,camera)=>{look(gl,camera,ribbons)}
 hairs.onBeforeRender=(gl,_s,camera)=>{const g=hairs.geometry as T.InstancedBufferGeometry,share=look(gl,camera,hairs);g.instanceCount=Math.round(most*share);g.setDrawRange(...(g.userData.blocks as [number,number][])[share>.72?0:1])}

 // ---- How it moves
 // In the engine the hair has weight and moves by itself. What follows here is the way of script, which knows only the picture that it draws.
 const strong=engineMane(o,horse,curves,hangs,air)
 const aim=new Float32Array(3*knots),skin=new Float32Array(3*knots),out=new Float32Array(3*knots),p=new Float32Array(3*knots)
 const swing=swinging(rows,n);swing.of(o.own,o.step)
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
 }
 // What the rider holds before the neck. Each rein is a line from the bit to the hand, read
 // off the leather as it was laid in this pose; the hair that falls to its side hangs over
 // it. Round each fist it parts.
 const straps:T.BufferAttribute[]=[],FIST=.052,REACH=.030,line=new Float32Array(2*3*21),fists=new Float32Array(6);let held_=0,sought=false
 function feel(){
  if(!sought){sought=true;for(const c of parent.parent?.children??[])if(c.name==='Rein')straps.push((c as T.Mesh).geometry.attributes.core as T.BufferAttribute)}
  held_=0
  for(const s of straps){
   const ring=s.count/21,z=s.getZ(s.count-1);if(!Number.isInteger(ring))continue
   for(let i=0,l=z>0?0:63;i<21;i++,l+=3){line[l]=s.getX(i*ring);line[l+1]=s.getY(i*ring);line[l+2]=s.getZ(i*ring)}
   const q=z>0?0:3;fists[q]=s.getX(s.count-1);fists[q+1]=s.getY(s.count-1);fists[q+2]=z;held_|=z>0?1:2
  }
 }
 // How each link lies on the standing horse. A lock turns as one with the neck between its root and its end: asked of the skin
 // under every link, a lock over a neck that goes down to the ground was pulled apart and folded.
 const lies=new Float32Array(3*knots);for(let i=0;i<rows;i++)for(let j=1;j<=n;j++){const k=3*(i*(n+1)+j);for(let c=0;c<3;c++)lies[k+c]=(A[k+c]-A[k+c-3])/o.step[i]}
 const M=new Float32Array(9)
 const turn=(i:number,to:Float32Array,at:number)=>{
  to.fill(0,at,at+9);for(const j of i<crest||o.own[4*i+3]===2?[0,n]:[n])for(let c=0,k=4*(i*(n+1)+j);c<4;c++,k++){const w=o.share[k];if(w<.004)continue;const e=bones[o.bones[k]].matrix.elements;for(let q=0;q<9;q++)to[at+q]+=w*e[q+(q/3|0)]}
  const s=1/Math.max(1e-4,Math.sqrt(to[at+3]*to[at+3]+to[at+4]*to[at+4]+to[at+5]*to[at+5]));for(let q=0;q<9;q++)to[at+q]*=s
 }
 // When he puts his head to the ground the skin of the crest gets longer, and all of it in the hand's breadth before the withers. Hair that
 // went with it left a bald place there and stood in tufts above it. So the line of the crest is measured in every picture and the
 // locks share it evenly, as they do when he stands. middle: that line. far: how far along it each one grew.
 const middle=new Float32Array(3*crest),turns=new Float32Array(9*crest),here=new Float32Array(crest),grew=new Float32Array(crest),seat=new Float32Array(rows),px=(i:number)=>A[3*i*(n+1)],py=(i:number)=>A[3*i*(n+1)+1]
 for(let i=1;i<crest;i++)grew[i]=grew[i-1]+Math.max(1e-5,Math.hypot(px(i)-px(i-1),py(i)-py(i-1)))
 const far=Array.from({length:rows},(_,i)=>{if(i<crest)return grew[i];let k=0;while(k<crest-2&&px(k+1)<px(i))k++;return grew[k]+(grew[k+1]-grew[k])*clip((px(i)-px(k))/Math.max(1e-5,px(k+1)-px(k)))})
 function share(){
  for(let i=0;i<crest;i++){
   turn(i,turns,9*i);const q=3*i;middle[q]=middle[q+1]=middle[q+2]=0
   for(let c=0,k=4*i*(n+1);c<4;c++,k++){const w=o.share[k];if(w<.004)continue;const e=bones[o.bones[k]].matrix.elements,x=px(i),y=py(i);for(let v=0;v<3;v++)middle[q+v]+=w*(e[v]*x+e[4+v]*y+e[12+v])}
   if(i)here[i]=here[i-1]+Math.max(1e-5,Math.hypot(middle[q]-middle[q-3],middle[q+1]-middle[q-2],middle[q+2]-middle[q-1]))
  }
  const by=here[crest-1]/grew[crest-1];let k=0
  for(let i=0;i<rows;i++){if(o.own[4*i+3]===1)continue;if(i>=crest)k=0;const at=far[i]*by;while(k<crest-2&&here[k+1]<at)k++;seat[i]=k+clip((at-here[k])/(here[k+1]-here[k]))}
  return by
 }
 // Which way the skin looks under each joint, for the light and for the breadth of the lock.
 const face=new Float32Array(3*knots)
 // The strings that wet hair hangs in: the middle of each, at every joint.
 const strings=[...new Set(o.wisp)],string=Uint8Array.from(o.wisp,w=>strings.indexOf(w)),cord=new Float32Array(3*(n+1)*strings.length),many=new Float32Array(strings.length)
 // One line after the other from the root down. Every link goes where it lies at rest on the skin that has moved, but the
 // weight of the hair and the air pull it away from there, more towards the end.
 function solve(t:number,speed:number,sweep:number,wet:number){
  const gust=.55+.30*Math.sin(t*1.7)+.22*Math.sin(t*3.9+1),still=.055*gust*(1-.8*wet),blow=air*speed*speed*(1-.6*wet),pace=.85*o.pace/share()
  for(let i=0;i<rows;i++){
   const own=4*i,soft=o.own[own],drag=o.own[own+1],moment=o.own[own+2],kind=o.own[own+3],L=o.step[i],row=i*(n+1),r0=3*row,at=seat[i],at0=Math.floor(at),af=at-at0,front=kind===1
   if(few&&!front)continue
   if(front)turn(i,M,0);else for(let q=0,a=9*at0,b=9*Math.min(crest-1,at0+1);q<9;q++)M[q]=turns[a+q]+(turns[b+q]-turns[a+q])*af
   // Which way is down, against where it was as the hair was laid.
   // On a crest that lies level nothing holds it up any more, and it falls to its side.
   let fx=M[3],fy=M[4]-1,fz=M[5];
   // Combed over to its side it stays there as he raises the neck: hair on hair slides less gladly along the crest than down from it.
   if(!front){const c=.75*Math.min(0,fx*M[0]+fy*M[1]+fz*M[2]);fx-=c*M[0];fy-=c*M[1];fz-=c*M[2]}
   const level=front?1:1+1.6*clip(1-M[4]),slip=kind===4?-.5:.5
   // The air breaks up behind the ears and the rider's hands: locks side by side lift
   // together, a little later towards the withers.
   const a=t*8.6-moment,flap=Math.sin(a)+.5*Math.sin(1.83*a+moment*3),flut=Math.sin(.83*a+1),side_=Math.sin(1.21*a+2)
   const fast=blow*drag*(kind===1?.42:kind===2?.35:1),wx=-fast*(1+.22*flap)-.5*still,wy=fast*(.10+.22*flut)+.18*still,wz=.8*still*Math.sin(t*1.3+moment*.4)+fast*((kind===1?0:kind===4?-.07:.07)+.14*side_)+sweep*fast*.25
   let k=r0;if(front){p[k]=aim[k];p[k+1]=aim[k+1];p[k+2]=aim[k+2]}
   else for(let c=0,a=3*at0,b=3*Math.min(crest-1,at0+1),z=A[r0+2];c<3;c++)p[k+c]=middle[a+c]+(middle[b+c]-middle[a+c])*af+M[6+c]*z
   // The skin under it is that of the lock which grew here.
   const skins=front?r0:3*(n+1)*Math.round(at);for(let c=0;c<3;c++)face[k+c]=out[skins+c]
   for(let j=1;j<=n;j++){
    k=3*(row+j);const f=j/n,back_=k-3,s_=swing.by,w=(hangs[0]+(hangs[1]-hangs[0])*f)*soft*(kind===2?.4:1)*level,aside=(level-1)*slip
    // Close to the skin the air is slow.
    // Hair lies on hair and on skin, and holds on to it: it leaves a forehead that hangs over less gladly than it slides along it.
    const open=.25+.75*Math.min(1,f*1.5),nx=out[skins+3*j],ny=out[skins+3*j+1],nz=out[skins+3*j+2],off=fx*nx+fy*ny+fz*nz,up=swing.up[row+j]*(1-.8*wet)-(off>0?.55*off*w:0)
    const lx=lies[k],ly=lies[k+1],lz=lies[k+2],dry=1-.5*wet
    let ex=M[0]*lx+M[3]*ly+M[6]*(lz+aside)+fx*w+wx*open+s_[k]*dry+nx*up,ey=M[1]*lx+M[4]*ly+M[7]*(lz+aside)+fy*w+wy*open+s_[k+1]*dry+ny*up,ez=M[2]*lx+M[5]*ly+M[8]*(lz+aside)+fz*w+wz*open+s_[k+2]*dry+nz*up
    // A lock does not kink: each link would go on where the last one pointed.
    if(j>1){const b=k-6,h=.35/L;ex+=(p[back_]-p[b])*h;ey+=(p[back_+1]-p[b+1])*h;ez+=(p[back_+2]-p[b+2])*h}
    let l=L/Math.max(1e-5,Math.sqrt(ex*ex+ey*ey+ez*ez)),x=p[back_]+ex*l,y=p[back_+1]+ey*l,z=p[back_+2]+ez*l
    // The skin below it now: hair that streams back lies over the neck of the locks behind it.
    // What is pushed out of it must also keep its length, so a few times in turn.
    for(let c=0;c<4;c++){
     let s=skins+3*j,qx=x,qy=y,qz=z,zl=0
     if(kind===0||kind===4){
      // Ahead, up and to the side are those of the neck here and not of the ground: he may have his nose in the grass.
      const gone=M[0]*(x-p[r0])+M[1]*(y-p[r0+1])+M[2]*(z-p[r0+2])-A[k]+A[r0],to=3*Math.max(0,Math.min(crest-1,Math.round(at+gone*pace)))*(n+1),high=M[3]*x+M[4]*y+M[5]*z-.004
      let m=j;while(m>0&&M[3]*skin[to+3*m]+M[4]*skin[to+3*m+1]+M[5]*skin[to+3*m+2]<high)m--
      s=to+3*m
      // Thrown over the crest it lies on the other side, which is the same seen in a mirror that stands along the middle of the neck.
      // The skin that is known there is the left one where the locks beside it fall to the left.
      // At the very top it is where that one grew that says which way the skin falls off there, three fingers left or right of the middle. For hair on
      // the other side that was a ramp: with the neck level it climbed it, and one lock in twenty stood up in a loop.
      zl=M[6]*(x-skin[to])+M[7]*(y-skin[to+1])+M[8]*(z-skin[to+2])+S[to+2]
      if(m?o.own[4*to/(3*(n+1))+3]===4?zl<=.004:zl>=-.004:zl*(M[6]*out[to]+M[7]*out[to+1]+M[8]*out[to+2])>=0)zl=0;else{qx-=2*zl*M[6];qy-=2*zl*M[7];qz-=2*zl*M[8]}
     }
     face[k]=out[s];face[k+1]=out[s+1];face[k+2]=out[s+2]
     const Nx=out[s],Ny=out[s+1],Nz=out[s+2],over=(qx-skin[s])*Nx+(qy-skin[s+1])*Ny+(qz-skin[s+2])*Nz-o.room[row+j]
     if(over>-1e-4)break
     const back2=zl?2*(Nx*M[6]+Ny*M[7]+Nz*M[8]):0
     x-=over*(Nx-back2*M[6]);y-=over*(Ny-back2*M[7]);z-=over*(Nz-back2*M[8])
     ex=x-p[back_];ey=y-p[back_+1];ez=z-p[back_+2];l=L/Math.max(1e-5,Math.sqrt(ex*ex+ey*ey+ez*ez));x=p[back_]+ex*l;y=p[back_+1]+ey*l;z=p[back_+2]+ez*l
    }
    if((kind===0||kind===4)&&held_&&j>1){
     const right=z>(kind===4?.01:-.01),l_=right?0:63,d=right?1:-1,g=held_&(right?1:2)?(x-line[l_])/(line[l_+60]-line[l_])*20:-1
     if(g>0&&g<20){
      const i_=Math.floor(g),f_=g-i_,a_=l_+3*i_,dy_=Math.abs(y-line[a_+1]-(line[a_+4]-line[a_+1])*f_),over=d*(line[a_+2]+(line[a_+5]-line[a_+2])*f_)+.013-.35*dy_
      // Only a rein that lies at the neck has hair over it. One that is held away from it has the hair behind it: laid over that
      // one, too, the locks before the withers stretched out to both sides and stood round the fists like claws.
      if(dy_<.034&&d*z<over&&over-d*z<REACH)z=d*over
     }
     for(let h=0;h<6;h+=3){
      const hx=x-fists[h],hy=y-fists[h+1],hz=z-fists[h+2],d_=Math.sqrt(hx*hx+hy*hy+hz*hz);if(d_>=FIST||d_<1e-4||!(held_&(h?2:1)))continue
      const s=FIST/d_;x=fists[h]+hx*s;y=fists[h+1]+hy*s;z=fists[h+2]+hz*s
     }
    }
    p[k]=x;p[k+1]=y;p[k+2]=z
   }
  }
  if(!wet)return
  // Wet it hangs together in a few strings that stick to the skin.
  cord.fill(0);many.fill(0)
  for(let i=0;i<rows;i++){if(o.own[4*i+3]===3)continue;const w=string[i];many[w]++;for(let j=0,k=3*i*(n+1),to=3*w*(n+1);j<3*(n+1);j++)cord[to+j]+=p[k+j]}
  for(let i=0;i<rows;i++){if(o.own[4*i+3]===3)continue;const w=string[i],few=1/many[w]
   for(let j=1;j<=n;j++){const k=3*(i*(n+1)+j),to=3*(w*(n+1)+j),pull=.93*wet*ramp(j/n,.05,.60)
    for(let c=0;c<3;c++)p[k+c]+=(cord[to+c]*few-p[k+c])*pull
    if(o.own[4*i+3]===1||many[w]<2){const over=(p[k]-skin[k])*out[k]+(p[k+1]-skin[k+1])*out[k+1]+(p[k+2]-skin[k+2])*out[k+2]-.002;if(over<0||wet>.5&&j>1&&over<.03){const by=over<0?over:over*.6*wet;p[k]-=by*out[k];p[k+1]-=by*out[k+1];p[k+2]-=by*out[k+2]}}}}
 }
 function lift(){
  for(let i=0;i<rows;i++)for(let j=0;j<=n;j++){
   const k=i*(n+1)+j,to=4*(i*wide+j),q=3*k
   data[to]=p[q];data[to+1]=p[q+1];data[to+2]=p[q+2];data[to+3]=o.half[k]
   const m=to+4*(n+1);data[m]=face[q];data[m+1]=face[q+1];data[m+2]=face[q+2]
  }
  curves.needsUpdate=true
 }
 function set(t:number,speed:number,sweep:number,ride?:Stride){
  const wet=clip(((program?.uniforms.soakNow?.value as T.Vector4|undefined)?.x??0)*1.8);feel()
  if(strong){parent.parent?.updateWorldMatrix(true,false);strong.lay(t,speed,sweep,wet,few,held_,line,fists,(parent.parent??parent).matrixWorld,ride,(parent.parent??parent).userData.floor);curves.needsUpdate=true;return}
  carry()
  swing.to(t,aim,ride);solve(t,speed,sweep,wet);lift()
 }
 return {set,ribbons,hairs,rest:o,strong,get points(){return strong?.points??p},get skin(){return strong?.skin??skin},get out(){return strong?.out??out}}
}
