// The inside of the mouth. In body.glb the lips are one closed skin whose weight goes over
// from the skull to the lower jaw little by little, so an open jaw drew them out like
// rubber. Here they part along the line where the jaw takes over: in front of the corner
// each lip goes with its own bone, the triangles that joined them are left out, and behind
// them lie palate, gums, two rows of front teeth and the tongue with the bit on it.
// With the mouth shut nothing of it is seen but the dark line between the lips.
import * as T from 'three'
import {clip} from '../mesh'
import {filmOf} from '../hide'
import {withFace} from './face-skin'

const ramp=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// Which share of a point goes with its own bone alone: none at the corner, all of it two
// fingers ahead.
const CORNER=1.304,FREE=1.332
type Cut={line:[number,number,number][]}
const cuts=new WeakMap<T.BufferAttribute|T.InterleavedBufferAttribute,Cut>()
// Once for each list of weights, which all bodies share. Returns where the lips meet on the
// left side of the standing horse, by the distance ahead.
function part(g:T.BufferGeometry,jaw:number,skull:number):Cut|undefined{
 const w=g.attributes.skinWeight,j=g.attributes.skinIndex,known=cuts.get(w);if(known)return known
 const p=g.attributes.rest??g.attributes.position,index=g.index;if(!index)return
 const of=(i:number)=>{let s=0;for(let k=0;k<4;k++)if(j.getComponent(i,k)===jaw)s+=w.getComponent(i,k);return s}
 const here=(i:number)=>p.getX(i)>1.25&&p.getY(i)<1.60&&p.getY(i)>1.38
 const now=new Map<number,number>(),at=(i:number)=>{let v=now.get(i);if(v===undefined)now.set(i,v=of(i));return v}
 // Where the weight is one half: the lips meet there (tools/assets/horse/face.py).
 const met:[number,number,number][]=[]
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)];if(!t.every(here))continue
  for(let k=0;k<3;k++){
   const a=t[k],b=t[(k+1)%3],u=at(a),v=at(b);if((u-.5)*(v-.5)>=0)continue
   const f=(.5-u)/(v-u),z=p.getZ(a)+f*(p.getZ(b)-p.getZ(a));met.push([p.getX(a)+f*(p.getX(b)-p.getX(a)),p.getY(a)+f*(p.getY(b)-p.getY(a)),Math.abs(z)])
  }
 }
 const line:[number,number,number][]=[]
 for(let x=1.262;x<1.40;x+=.004){
  const near=met.filter(m=>Math.abs(m[0]-x)<.004&&m[2]>.004);if(near.length<3)continue
  // The outermost: the skin of the lip, not a fold behind it.
  const z=Math.max(...near.map(m=>m[2]));const edge=near.filter(m=>m[2]>z-.006)
  line.push([x,edge.reduce((s,m)=>s+m[1],0)/edge.length,z])
 }
 if(line.length<8)return
 // The skin is parted along that line. The points on both sides of it slide over the skin until they lie on it, so the two
 // edges touch as long as the mouth is shut and are smooth when it opens.
 const n=g.attributes.normal,uv=g.attributes.uv,keep:number[]=[],place=(i:number)=>`${p.getX(i).toFixed(6)},${p.getY(i).toFixed(6)},${p.getZ(i).toFixed(6)}`
 const slide=new Map<string,number[]>(),paint=new Map<number,number[]>(),plus=<K>(m:Map<K,number[]>,k:K,v:number[])=>{const o=m.get(k);if(o)v.forEach((x,q)=>o[q]+=x);else m.set(k,v)}
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  if(t.every(k=>here(k)&&p.getX(k)>CORNER+.008)){const s=t.map(k=>at(k)>.5);if(s[0]!==s[1]||s[1]!==s[2]){
   for(let k=0;k<3;k++){
    const a=t[k],b=t[(k+1)%3],u=at(a),v=at(b);if(u>.5===v>.5)continue
    const f=(.5-u)/(v-u),go=(o:typeof p,c:number)=>o.getComponent(a,c)+f*(o.getComponent(b,c)-o.getComponent(a,c)),to=[1,go(p,0),go(p,1),go(p,2),go(n,0),go(n,1),go(n,2)]
    for(const e of [a,b]){plus(slide,place(e),[...to]);if(uv)plus(paint,e,[1,go(uv,0),go(uv,1)])}
   }
   continue}}
  keep.push(...t)
 }
 for(const [i,v] of now){
  const q=slide.get(place(i));if(!q)continue
  const l=Math.hypot(q[4],q[5],q[6])||1,c=paint.get(i);p.setXYZ(i,q[1]/q[0],q[2]/q[0],q[3]/q[0]);n.setXYZ(i,q[4]/l,q[5]/l,q[6]/l);if(c)uv.setXY(i,c[1]/c[0],c[2]/c[0])
  now.set(i,v>.5?.5001:.4999)
 }
 p.needsUpdate=n.needsUpdate=true;if(uv)uv.needsUpdate=true
 const list=index.array.constructor as Uint32ArrayConstructor;g.setIndex(new T.BufferAttribute(new list(keep),1))
 for(const [i,v] of now){
  const x=p.getX(i),hard=ramp(x,CORNER,FREE);if(!hard||v<=0||v>=1)continue
  const want=v+((v>.5?1:0)-v)*hard,had=of(i);if(had<=0||had>=1)continue
  // The rest of the weight stays with whom it was, skull and nostril.
  for(let k=0;k<4;k++){const b=j.getComponent(i,k),old=w.getComponent(i,k);if(!old)continue;w.setComponent(i,k,b===jaw?old/had*want:old/(1-had)*(1-want))}
 }
 void skull
 w.needsUpdate=true
 const cut={line};cuts.set(w,cut);return cut
}
let inside:T.BufferGeometry|undefined
function build(line:[number,number,number][],bones:{jaw:number,skull:number}){
 const pos:number[]=[],col:number[]=[],idx:number[]=[],si:number[]=[],sw:number[]=[],slack:number[]=[],lifts:number[]=[],furs:number[]=[]
 // The plane of the mouth: t runs ahead and down between the lips, n up and ahead from it.
 const first=line[0],end=line[line.length-1],t=new T.Vector3(end[0]-first[0],end[1]-first[1],0).normalize(),n=new T.Vector3(-t.y,t.x,0)
 const on=(x:number)=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const [a,b]=[line[i-1],line[i]],k=(x-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*clip(k)] as const}
 const put=(x:number,y:number,z:number,c:readonly number[],shade:number,jaw:number,hangs=0,lift=0,fur=0)=>{
  pos.push(x,y,z);slack.push(hangs);lifts.push(lift);furs.push(fur);col.push(c[0]*shade,c[1]*shade,c[2]*shade);si.push(bones.jaw,bones.skull,0,0);sw.push(jaw,1-jaw,0,0);return pos.length/3-1
 }
 const gum=[.150,.070,.058],palate=[.105,.052,.043],tongue=[.205,.112,.100],lip=[.046,.031,.027]
 const own=(x:number,low:boolean)=>{const h=.5+.5*Math.max(ramp(x,CORNER,FREE),ramp(x,1.302,1.275));return low?h:1-h}
 const back=1.225,front=end[0]-.0030
 // Palate and floor, a sheet each, from lip to lip and shut at the back.
 for(const low of [false,true]){
  const nx=26,nz=14,at=pos.length/3
  for(let i=0;i<=nx;i++)for(let k=0;k<=nz;k++){
   const x=back+(front-back)*i/nx,s=2*k/nz-1,[y,z]=on(x),shut=ramp(x,back,back+.05),edge=1-Math.abs(s)**3
   const half=x<CORNER?Math.min(z,.052+.017*ramp(x,1.285,CORNER)):z,h=(low?-(.0095+.0105*ramp(x,1.345,1.300)):.024)*edge*shut*ramp(front-x,-.004,.022)
   // Dark at the back: little light finds its way in between the cheeks.
   const shade=(.05+.95*ramp(x,1.300,1.402)**1.3)*(.26+.58*(1-edge*.85)),rim=Math.max(ramp(Math.abs(s),.80,.93),ramp(x,front-.013,front-.005)),flesh=low||Math.abs(s)>.72?gum:palate,mottle=ramp(Math.sin(x*260+3*Math.sin(s*6))*Math.sin(s*z*330+2*Math.sin(x*190)),.1,.9)*ramp(Math.abs(s),.35,.75)*.55,c=flesh.map((v,q)=>v+(lip[q]-v)*Math.max(rim,mottle))
   put(x+n.x*h,y+n.y*h,half*s*(.905+.050*ramp(x,1.318,1.346)),c,shade*(low?.8:1)*(low?1:1-.16*Math.max(0,Math.sin(x*900))*edge),own(x,low),low?rim:-rim,low?-ramp(Math.abs(s),.72,1)*(1+1.2*ramp(x,1.350,1.378))-ramp(x,front-.010,front):Math.max(rim,ramp(x,front-.030,front-.008)),low?.25*rim*ramp(x,1.345,1.365):0)
  }
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const a=at+i*(nz+1)+k,b=a+nz+1;if(low)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1)}
  // The inner side of the lip goes on behind the skin, all the way round: with the lip
  // hanging or the jaw open there was a slit between the two, and the ground shone through.
  // The rim of the lower one lies behind the skin while the lips are shut. The open jaw lays it over the edge (lipLift).
  // Its front piece, marked -3, goes deeper as soon as the lips part, or daylight stands between the gum and the lip.
  const round=[...Array.from({length:nx+1},(_,i)=>[i,0]),...Array.from({length:nz-1},(_,k)=>[nx,k+1]),...Array.from({length:nx+1},(_,i)=>[nx-i,nz])],skirt=pos.length/3,way=low?-1:1
  for(const [i,k] of round){const q=3*(at+i*(nz+1)+k),x=pos[q],out=k===0||k===nz?1:.6;const ahead=i===nx?(low?-.0060:.0035):0,down=i===nx?(low?.0060:.0010):(low?.0095:.011)*out;put(x+n.x*down*way+t.x*ahead,pos[q+1]+n.y*down*way+t.y*ahead,pos[q+2]*(low?.945-.125*ramp(x,1.338,1.352):.97+.02*(1-ramp(x,1.318,1.346))),lip,low?.8:.45,own(x,low),low?1:-1,low?(i===nx?-3:-1.9*ramp(x,1.338,1.352)):1)}
  if(low)for(const [i,k] of round){const q=3*(at+i*(nz+1)+k),up=.0016*(1-ramp(pos[q],1.336,1.322)),wide=k===0||k===nz?.968-.085*ramp(pos[q],1.350,1.378):1;pos[q]+=n.x*up;pos[q+1]+=n.y*up;pos[q+2]*=wide}
  for(let j=1;j<round.length;j++){const a=at+round[j-1][0]*(nz+1)+round[j-1][1],b=at+round[j][0]*(nz+1)+round[j][1],c=skirt+j-1;idx.push(a,b,c,b,c+1,c)}
 }
 // Six front teeth above and six below, in a bow, side by side like the staves of a barrel:
 // flat in front with a shallow furrow down the face, narrower and stained at the gum, worn
 // straight across where the rows meet, no two of one length. The outer ones are the smaller.
 const wide_=[.0047,.0056,.0061,.0061,.0056,.0047],stain=[.150,.082,.036],table=[.215,.160,.095],ivory=[.42,.355,.250]
 for(const low of [false,true])for(let i=0;i<6;i++){
  const R=.0310,odd=(k:number)=>Math.sin(i*k*7.3+(low?2.6:.4))
  let run=-wide_.reduce((s,v)=>s+v,0);for(let k=0;k<i;k++)run+=2*wide_[k];run+=wide_[i]
  const a=run/R*.96+.012*odd(3.1),cx=front-(low?.0150:.0125)-.62*R*(1-Math.cos(a)),cz=R*Math.sin(a)*1.05,[y]=on(cx),sign=low?-1:1
  const along=new T.Vector3(t.x*Math.cos(a),t.y*Math.cos(a),Math.sin(a)),across=new T.Vector3(-t.x*Math.sin(a),-t.y*Math.sin(a),Math.cos(a)),at=pos.length/3,steps=[0,.20,.38,.66,.93,1],rings=5,sides=12
  // Two rings more at the biting edge: they close the crown without rounding its rim.
  for(let r=0;r<=rings+2;r++){
   const f=steps[Math.min(rings,r)],worn=r>rings,h=sign*((low?.0115:.0150)*(1-f)+(worn&&r===rings+2?.0007:0))+(low?.0010:.0018)+sign*(.0006*odd(5.7)+.0040*(Math.abs(i-2.5)/2.5)**2.6)*f
   const half=wide_[i]*(.90+.11*ramp(f,.05,.55)-(r===rings?.06:0))*(r===rings+2?.30:1),deep=.0046*(1-.12*f)*(r===rings+2?.30:1),ahead=.0024*Math.sin(f*1.9)+.0003*odd(1.9)
   for(let k=0;k<sides;k++){
    const q=k/sides*2*Math.PI,cu=Math.cos(q),su=Math.sin(q),pw=(v:number,e:number)=>Math.sign(v)*Math.abs(v)**e,u=pw(cu,.42)*half,face=su>0?1:0
    const v=pw(su,.40)*deep*(face?1-.10*cu**2:1)-face*.00035*Math.exp(-((cu/.20)**2))*(1-.5*f)+ahead
    // Staves of a barrel: wider in front than behind, or the row has gaps where it is seen.
    const u_=u*(1+Math.max(-.12,v/R));
    // The gum comes down between two teeth in a point.
    const line_=.23+.13*cu*cu,root=1-ramp(f,line_-.07,line_+.02)
    const old=clip(.98*(1-ramp(f,line_,line_+.46))+.42*Math.exp(-((cu/.16)**2))*(1-f*.8)+.62*ramp(Math.abs(cu),.80,.99)+.10*odd(2.3)),tooth=ivory.map((e,c)=>e+(stain[c]-e)*old*.74)
    const shade=(low?.86:.95)*(su<-.3?.72:1)*(1-(worn?.25:.72)*ramp(Math.abs(cu),.84,1.)*(1-root))*(.95+.05*odd(4.1)),c=worn?table.map(v=>v*(r===rings+2?.72:1.1)):tooth
    put(cx+across.x*u_+along.x*v+n.x*h,y+across.y*u_+along.y*v+n.y*h,cz+across.z*u_+along.z*v,c.map((e,q)=>e+(gum[q]-e)*(worn?0:root)),shade,low?1:0)
   }
  }
  const last=rings+2
  for(let r=0;r<last;r++)if(r!==rings)for(let k=0;k<sides;k++){const a_=at+r*sides+k,b=at+r*sides+(k+1)%sides;if(low)idx.push(a_,b,a_+sides,b,b+sides,a_+sides);else idx.push(a_,a_+sides,b,b,a_+sides,b+sides)}
  for(let k=1;k<sides-1;k++){const a_=at+last*sides;if(low)idx.push(a_,a_+k,a_+k+1);else idx.push(a_,a_+k+1,a_+k)}
 }
 // The cheek. In front of the corner a fold of soft skin goes from lip to lip. Shut it lies tucked in
 // behind them; the open jaw draws it out, its edge hangs back in a bow between the two, and it lies round the bit.
 for(const side of [-1,1]){
  const nx=10,rows=10,at=pos.length/3
  for(let i=0;i<=nx;i++)for(let k=0;k<=rows;k++){
   // The first and the last row are a hem that runs on behind the skin, or the day shone in where it is drawn thin.
   const v=clip((k-1)/(rows-2)),hem=k===0?1:k===rows?-1:0,bow=Math.sin(Math.PI*v),u=i/nx,x=1.297+(1.375-.022*bow**.8-1.297)*u,[y,z]=on(x),h=.0034*(1-2*v)+.0095*hem*(k?1-.8*ramp(x,1.312,1.336):1),deep=bow*(.0075+.0045*Math.sin(2.2*Math.PI*v+5*u)*u)
   // Two or three creases run from the edge back into the corner.
   const crease=.0012*Math.sin(v*21+1.2*u)*bow,w=own(x,false)+(own(x,true)-own(x,false))*v
   put(x+n.x*h,y+n.y*h,side*(z*(.962-(hem<0||v>.6?.15*ramp(x,1.338,1.356)*(hem<0?1:v):0)-.022*ramp(x,1.345,1.372)-(.02+.05*ramp(x,1.312,1.336))*Math.abs(hem)-.022*(1-ramp(u,0,.10)))-deep+crease),lip.map((c,q)=>c+(gum[q]*.50-c)*ramp(u,.62,1.)*bow**3),(.34+.50*u)*(1-.45*ramp(Math.sin(v*21+1.2*u),.1,-1)),clip(w-.16*hem*(1-ramp(x,CORNER,FREE))),v>.99&&!hem?1:0,k<2?1:hem<0||v>.6?-1.4*ramp(x,1.338,1.356)*v:0,ramp(x,1.332,1.312))
  }
  for(let i=0;i<nx;i++)for(let k=0;k<rows;k++){const a=at+i*(rows+1)+k,b=a+rows+1;if(side<0)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1)}
 }
 // The tongue: a thick body that fills the lower jaw, bulges over the bars at the sides and narrows between the front
 // teeth to a round end. Its back rises with an open jaw, half with the skull, as it does when he draws it up against the bit.
 {
  const nx=22,ends=8,sides=20,at=pos.length/3,neck=1.232,tip_=front-.0235,round=.017
  for(let i=0;i<=nx;i++){
   // The last rings go over the end like over a ball.
   const over=Math.max(0,i-(nx-ends))/ends*Math.PI/2,x=i<=nx-ends?neck+(tip_-round-neck)*i/(nx-ends):tip_-round+round*Math.sin(over),[y,z]=on(x),tip=Math.max(.06,Math.cos(over)),slim=ramp(x,front-.070,front-.040),wide=Math.min(.0300-.0075*slim,z*.64)*tip**.8,top=(.0165-.0070*slim)*(.30+.70*tip)*ramp(x,1.225,1.262)-(1-tip)*.004,low_=(-.0165+.007*slim)*(.55+.45*tip)
   for(let k=0;k<sides;k++){
    const q=k/sides*2*Math.PI,cu=Math.cos(q),su=Math.sin(q),mid=(top+low_)/2,half=(top-low_)/2*(i===nx?.12:tip**.5),side=Math.sign(cu)*Math.abs(cu)**.72
    // A furrow along the middle, small unevenness of a muscle that is never still.
    const h=mid+half*Math.sign(su)*Math.abs(su)**.80-(su>0?.0016*Math.exp(-((cu/.24)**2)):0)+.0007*Math.sin(x*310+cu*4)*su
    const lifts=ramp(su,-.5,.8)*(.30*ramp(x,1.27,1.31)*(1-.75*slim))
    const grey=.5+.5*Math.sin(i*2.7+k*1.9),c=tongue.map((v,q)=>v*(1-.10*grey)+(q?.012:-.012)*ramp(su,.1,.9))
    put(x+n.x*h,y+n.y*h,wide*side,c,(.05+.95*ramp(x,1.305,1.400)**1.2)*(.22+.78*ramp(su,-.45,.75))*(1-.35*(su>0?Math.exp(-((cu/.16)**2)):0)),1-lifts)
   }
  }
  for(let i=0;i<nx;i++)for(let k=0;k<sides;k++){const a=at+i*sides+k,b=at+i*sides+(k+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides)}
 }
 // Between the inner side of a lip and its skin there is a narrow empty room, and seen from ahead the day shone through it
 // at both corners. Ribs stand across it, edge on from the side, each with the lip it belongs to.
 for(const low of [true,false])for(const side of [-1,1])for(const x of low?[1.334,1.344,1.354,1.364]:[1.346,1.364]){
  const [y,z]=on(x),at=pos.length/3,f=ramp(x,1.352,1.362),rows=low?[[.0022,.955],[.0070,.955],[.0130,.92+.02*f],[.0200,.82+.09*f],[.0270,.62+.16*f],[.0310,.48+.04*f]]:[[-.0015,.955],[-.0060,.99],[-.0110,1]]
  for(const [h,wide] of rows)for(const w of [Math.min(.60,wide-.26),wide])put(x-n.x*h,y-n.y*h,side*z*w,lip,.30,own(x,low),low?1:0,0)
  for(let i=1;i<rows.length;i++){const q=at+2*i;idx.push(q-2,q-1,q,q-1,q+1,q)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('hangs',new T.Float32BufferAttribute(slack,1));g.setAttribute('lifts',new T.Float32BufferAttribute(lifts.map(v=>v===-3?v:Math.max(-2.2,v)),1));g.setAttribute('fur',new T.Float32BufferAttribute(furs,1));g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Parts the lips of this horse and returns what lies behind them.
export function mouth(horse:T.SkinnedMesh,built=false){
 const g=horse.geometry,name=(n:string)=>horse.skeleton.bones.findIndex(b=>b.name===n),jaw=name('Jaw'),skull=name('Poll')
 if(jaw<0||skull<0||!g.index||!g.attributes.skinWeight)return
 const cut=part(g,jaw,skull);if(!cut)return
 inside??=build(cut.line,{jaw,skull})
 const m=new T.SkinnedMesh(inside,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide,envMapIntensity:.22}))
 // Wet, but between two lips there is no sky to be mirrored.
 // At the corner the coat runs on into the fold, so between two shut lips there is hair and no black crack. It lies in the shade
 // of a dark muzzle: with the full light of the coat a buckskin had an ochre line between his lips.
 const film=filmOf(horse.material as T.Material),coat={value:film?.hair??new T.Color(...[.06,.04,.03])}
 ;(m.material as T.Material).onBeforeCompile=shader=>{
  shader.uniforms.coatNow=coat;shader.vertexShader='attribute float fur;uniform vec3 coatNow;\n'+shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb=mix(vColor.rgb,coatNow*min(.80,.05/max(.01,dot(coatNow,vec3(.3,.6,.1)))),fur);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularF90=.03;material.specularColor*=.16;')
 }
 ;(m.material as T.Material).customProgramCacheKey=()=>'mouth-7'
 // The lower lip hangs in a horse that rests (face-skin.ts), and its inner side goes with it.
 if(film)withFace(m.material as T.Material,film,jaw,built,'hangs')
 m.name='Mouth';m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false;m.receiveShadow=true
 return m
}
