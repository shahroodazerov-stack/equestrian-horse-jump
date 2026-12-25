// Loose hay on the floor of the barn, forked off the bales. The photograph of the barn has
// round bales there, and from where one grooms they are a third of the picture, green and
// smooth as a stone. These heaps stand in front of them. A heap is a few forkfuls that have
// slid into each other, its foot is trodden flat, and what was dragged to the boxes lies
// along the floor, over the green sweepings of the photograph.
// It is made of three things: a dark body, tufts of drawn stalks laid over it like tiles, and
// a few hundred stalks that are really there, where one sees them against the wall.
import * as T from 'three'
import {clip,mix,rand} from '../../mesh'
import {scanned} from './things'

const {PI,sin,cos,hypot,floor,max,exp}=Math
// The forkfuls in the world: x, z, how wide, how high, in metres. The last ones are what slid down.
const heaps=[
 {at:[1.42,-6.05],half:[2.0,1.9],loads:[[1.22,-6.25,.98,1.46],[2.02,-6.20,.62,1.02],[.52,-5.75,.74,1.16],[1.44,-5.42,.62,.70],[2.52,-5.72,.62,.34],[.95,-4.95,.70,.20],[1.95,-5.00,.66,.17]]},
 {at:[4.62,-7.0],half:[1.75,1.6],loads:[[4.45,-7.35,.92,1.62],[5.20,-7.20,.70,1.12],[3.90,-7.05,.50,.74],[4.60,-6.55,.56,.42],[5.35,-6.35,.56,.16],[3.95,-6.25,.62,.15]]}
] as const
// What fell on the way to the boxes: from, to, how wide.
const trail=[[1.9,-4.85,3.5,-4.55,.95],[3.5,-4.55,5.6,-3.95,.80],[2.9,-5.3,4.6,-6.0,.70],[.2,-4.75,1.9,-4.75,.62],[2.6,-3.55,5.4,-3.05,.80]] as const
const h_=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h_(i,j),h_(i+1,j),u),mix(h_(i,j+1),h_(i+1,j+1),u),v)}
// How high it lies at a place. Round where a forkful came to rest, hollow towards the foot.
export function heaped(x:number,z:number){
 let sum=0;for(const {loads} of heaps)for(const [a,b,r,h] of loads){const q=hypot(x-a,z-b)/r;if(q<2.4)sum+=(h*exp(-1.05*q**2.5))**3}
 const h=Math.cbrt(sum);return max(0,h*(.80+.40*noise(x*2.1+7,z*2.1+3))+.16*(noise(x*4.7,z*4.7+9)-.5)*clip(h*2.2)+.05*(noise(x*12,z*12)-.5)*clip(h*3))
}
const strewn=(x:number,z:number)=>{let d=0;for(const [a,b,c,e,w] of trail){const k=clip(((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2));d=max(d,exp(-1.6*(hypot(x-mix(a,c,k),z-mix(b,e,k))/(w*(.55+.7*noise(x*1.7,z*1.7))))**2))}return d}
// Four tufts, one above the other, each drawn stalk by stalk with the shade of the stalk under it.
export const kinds=4
const wide=512,tall=256
// `fine`: that many times thinner stalks, and more of them, for whoever looks from near by.
export function tufts(fine=1){
 const make=()=>{const c=document.createElement('canvas');c.width=wide;c.height=tall*kinds;return c.getContext('2d',{willReadFrequently:true})!},ink=make(),mask=make(),r=rand(4711),many=Math.round(58*fine**.9)
 ink.fillStyle='#5e4a26';ink.fillRect(0,0,wide,tall*kinds);mask.fillStyle='#000';mask.fillRect(0,0,wide,tall*kinds);for(const c of [ink,mask])c.lineCap='round'
 for(let k=0;k<kinds;k++)for(let i=0;i<many;i++){
  const u=i/many,long=mix(120,470,r()**.8),x=wide/2+(r()-.5)*(wide-long-14),y=tall*(k+.5)+(r()+r()-1)*tall*.40,a=(r()-.5)*(r()<.2?1.5:.55),bow=(r()-.5)*70,w=mix(4.2,9.5,r()**1.6)/fine,dx=cos(a)*long/2,dy=sin(a)*long/2,inside=(v:number)=>clip(v,tall*k+11,tall*(k+1)-11)
  const path=(c:CanvasRenderingContext2D,by:number)=>{c.beginPath();c.moveTo(x-dx,inside(y-dy)+by);c.quadraticCurveTo(x+bow*.3,inside(y+bow)+by,x+dx,inside(y+dy)+by);c.stroke()}
  // The lowest lie in the dark. One in nine is bleached, one in seven brown.
  const lit=mix(.46,1.0,u**.8)*mix(.72,1.12,r()),q=r(),c=q<.11?[205,182,140]:q<.25?[166,118,64]:q<.55?[232,200,136]:[216,174,102]
  ink.strokeStyle='rgb(74,52,24)';ink.lineWidth=w+4/fine;path(ink,3/fine);ink.strokeStyle=`rgb(${c.map(v=>Math.round(v*lit)).join()})`;ink.lineWidth=w;path(ink,0);if(w>2.6/fine){ink.strokeStyle=`rgba(255,240,200,${(.32*lit).toFixed(2)})`;ink.lineWidth=w*.3;path(ink,-w*.25)}
  mask.strokeStyle='#fff';mask.lineWidth=w+2/fine;path(mask,.8)
 }
 const a=ink.getImageData(0,0,wide,tall*kinds),b=mask.getImageData(0,0,wide,tall*kinds);for(let i=0;i<a.data.length;i+=4)a.data[i+3]=b.data[i]
 const t=new T.DataTexture(new Uint8Array(a.data.buffer),wide,tall*kinds,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t
}
export function haystacks(few=false){
 const root=new T.Group(),r=rand(907),bin:{dispose():void}[]=[],dark=new T.MeshStandardMaterial({map:scanned('straw'),vertexColors:true,roughness:.95,color:new T.Color(.50,.40,.24)});root.name='Haystacks';bin.push(dark)
 const n=new T.Vector3(),along=new T.Vector3(),side=new T.Vector3(),down=new T.Vector3(),p=new T.Vector3()
 const normal=(x:number,z:number,d=.06)=>n.set(heaped(x-d,z)-heaped(x+d,z),2*d,heaped(x,z-d)-heaped(x,z+d)).normalize()
 // Light comes down into the hollows less than onto the shoulders.
 const open=(x:number,z:number,y:number)=>{let a=0;for(let i=0;i<6;i++)a+=max(0,heaped(x+.22*cos(i*PI/3),z+.22*sin(i*PI/3))-y);return 1/(1+1.5*a)}
 // --- The body ---
 for(const {at,half} of heaps){
  const k=few?24:40,g=new T.PlaneGeometry(2*half[0],2*half[1],k,k).rotateX(-PI/2),q=g.attributes.position as T.BufferAttribute,uv=g.attributes.uv as T.BufferAttribute,tone=new Float32Array(3*q.count)
  for(let i=0;i<q.count;i++){const x=at[0]+q.getX(i),z=at[1]+q.getZ(i),y=heaped(x,z),c=.80*open(x,z,y);q.setXYZ(i,x,y-.055,z);uv.setXY(i,(x+y*.6)/.7,(z+y*.8)/.7);tone.set([c,c*.96,c*.88],3*i)}
  g.setAttribute('color',new T.BufferAttribute(tone,3));g.computeVertexNormals();bin.push(g);root.add(new T.Mesh(g,dark))
 }
 // --- The tufts. They follow the heap, and their ends stand off it a little. ---
 const spots:[number,number,number][]=[],floors=few?330:1150,many=few?700:2100
 for(let i=0;spots.length<many&&i<9e4;i++){const {at,half}=heaps[r()<.62?0:1],x=at[0]+(2*r()-1)*half[0],z=at[1]+(2*r()-1)*half[1],y=heaped(x,z);if(y>.05+.05*r()&&r()<.45+.55*Math.hypot(1,.5/max(.2,normal(x,z).y)-.5))spots.push([x,z,1])}
 for(let i=0,c=0;c<floors&&i<9e4;i++){const x=mix(-.6,6.4,r()),z=mix(-6.6,-2.6,r());const v=strewn(x,z);if(v>.16&&r()<v*(heaped(x,z)<.10?1:.2)){spots.push([x,z,0]);c++}}
 const at:number[]=[],to:number[]=[],uv:number[]=[],tone:number[]=[],idx:number[]=[]
 for(const [x,z,on] of spots){
  const y=heaped(x,z);normal(x,z);const long=mix(.26,.56,r())*(on?1:.86),deep=long*mix(.42,.66,r()),kind=floor(r()*kinds),turn=r()<.5?1:-1
  // Mostly downhill, as it slides.
  down.set(n.x,0,n.z);along.set(r()-.5,0,r()-.5).normalize();if(on&&down.lengthSq()>.03)along.addScaledVector(down.normalize(),1.1*r());along.addScaledVector(n,-along.dot(n)).normalize();side.crossVectors(along,n).normalize()
  const b=at.length/3,shade=open(x,z,y)*mix(1.05,1.75,on)*mix(.62,1.10,r())*mix(.62,1,clip(y/.5+.75*(1-on))),warm=mix(.93,1.05,r())
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const u=i-1,v=2*j-1;p.set(x,y,z).addScaledVector(along,u*long/2).addScaledVector(side,v*deep/2);const h=heaped(p.x,p.z),off=.012+(on?.030:.010)*r()+(u?(on?.060:.016)*r()**2:0);p.y=mix(p.y,h,.75);p.addScaledVector(n,off);p.y=max(p.y,.004+.004*r());at.push(p.x,p.y,p.z);to.push(n.x+.25*along.x*u,n.y+.2,n.z+.25*along.z*u);uv.push(turn>0?i/2:1-i/2,(kind+(turn>0?j:1-j))/kinds);tone.push(shade*warm,shade,shade*mix(1.0,1.16,r()))}
  for(let i=0;i<2;i++){const a=b+2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 }
 const cards=new T.BufferGeometry();cards.setAttribute('position',new T.Float32BufferAttribute(at,3));cards.setAttribute('normal',new T.Float32BufferAttribute(to,3));cards.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cards.setAttribute('color',new T.Float32BufferAttribute(tone,3));cards.setIndex(idx);cards.normalizeNormals()
 const map=tufts(),drawn=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.86});bin.push(cards,map,drawn);const tiles=new T.Mesh(cards,drawn);tiles.name='Tufts';root.add(tiles)
 // --- Stalks: three faces round, a little bent. ---
 const s=new T.BufferGeometry(),a0:number[]=[],n0:number[]=[],i0:number[]=[];for(let i=0;i<=2;i++){const u=i/2-.5,y=.16*(.25-u*u);for(let j=0;j<3;j++){const a=j*2*PI/3+PI/2;a0.push(u,y+.010*sin(a),.010*cos(a));n0.push(0,.6+.6*sin(a),.7*cos(a))}}
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){const a=3*i+j,b=3*i+(j+1)%3;i0.push(a,b,a+3,b,b+3,a+3)}
 s.setAttribute('position',new T.Float32BufferAttribute(a0,3));s.setAttribute('normal',new T.Float32BufferAttribute(n0,3));s.setIndex(i0)
 const count=few?420:1250,dry=new T.MeshStandardMaterial({color:0xffffff,roughness:.80}),stalks=new T.InstancedMesh(s,dry,count),o=new T.Object3D(),c=new T.Color(),basis=new T.Matrix4();bin.push(s,dry,stalks)
 for(let i=0;i<count;){
  const loose=i%5<2,x=loose?mix(-.6,6.4,r()):mix(-.4,6.2,r()),z=loose?mix(-6.6,-2.5,r()):mix(-7.9,-4.6,r()),y=heaped(x,z);if(loose?r()>strewn(x,z)+.04||y>.2:y<.12)continue
  normal(x,z);along.set(r()-.5,r()-.5,r()-.5).addScaledVector(n,-along.dot(n)).normalize().addScaledVector(n,loose?.05*r():mix(.10,.75,r()**2)).normalize();side.crossVectors(along,n).normalize();n.crossVectors(side,along)
  basis.makeBasis(along,n,side);const long=mix(.10,.40,r()**1.4),thick=mix(.13,.32,r());o.quaternion.setFromRotationMatrix(basis);o.position.set(x,max(.008,y+.015),z).addScaledVector(along,loose?0:.25*long);o.scale.set(long,thick,thick);o.updateMatrix();stalks.setMatrixAt(i,o.matrix)
  const lit=mix(.55,1,clip(y+.6*Number(loose)))*mix(.6,1.05,r()),q=r();stalks.setColorAt(i++,q<.12?c.setRGB(.30*lit,.180*lit,.080*lit):q<.40?c.setRGB(.72*lit,.56*lit,.32*lit):c.setRGB(.58*lit,.415*lit,.195*lit))
 }
 stalks.frustumCulled=false;stalks.name='Stalks';root.add(stalks);root.visible=false
 return {root,show(on:boolean){root.visible=on},dispose(){root.removeFromParent();for(const x of bin)x.dispose()}}
}
