// Chrysanthemums shorn to a ball: hundreds of small yellow daisies with dark eyes, seven centimetres across, so close
// together that only here and there one sees into the dark between them. A core with daisies painted on it closes the ball,
// and over it lie tufts of daisies that turn every way and break its outline. Drawn once, for all the balls on the lawn.
import * as T from 'three'

const {PI,cos,sin,max,min,round,floor}=Math
type Pen=CanvasRenderingContext2D
// One flower: two rows of narrow petals, the lower one darker, with a groove of shade at each root and an olive eye.
function daisy(g:Pen,x:number,y:number,R:number,lit:number,r:()=>number,lean=.74+.26*r()){
 const many=13+floor(5*r()),turn=6.3*r(),hue=r();g.save();g.translate(x,y);g.rotate(6.3*r());g.scale(1,lean);g.rotate(turn)
 for(const [row,dim] of [[1,.72],[.84,1]] as const)for(let j=0;j<many;j++){const b=(j+(row<1?.5:0))*2*PI/many+.12*(r()-.5),long=R*row*(.88+.2*r()),l=lit*dim*(.88+.16*r()),q=g.createLinearGradient(0,0,long,0),c=(k:number)=>`rgb(${round(min(255,(250+5*hue)*k))},${round((222+18*hue)*k)},${round((10+34*hue)*k)})`
  q.addColorStop(.18,c(l*.62));q.addColorStop(.5,c(l*.95));q.addColorStop(1,c(l*1.04));g.save();g.rotate(b);g.fillStyle=q;g.beginPath();g.ellipse(long*.58,0,long*.44,R*.145,0,0,2*PI);g.fill();g.restore()}
 g.fillStyle=`rgb(${round(92*lit)},${round(76*lit)},${round(14*lit)})`;g.beginPath();g.arc(0,0,R*.25,0,2*PI);g.fill();g.fillStyle=`rgb(${round(146*lit)},${round(124*lit)},${round(26*lit)})`;g.beginPath();g.arc(-R*.04,-R*.04,R*.13,0,2*PI);g.fill();g.restore()
}
const sheet=(S:number)=>{const c=document.createElement('canvas');c.width=c.height=S;return c}
const texture=(c:HTMLCanvasElement,low:boolean)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;return t}
function closed(low:boolean,r:()=>number){
 const S=low?256:512,k=S/512,n=low?420:640,c=sheet(S),g=c.getContext('2d')!;g.fillStyle='#141a06';g.fillRect(0,0,S,S)
 // What was drawn first lies below: smaller, darker, half hidden. A sheet is 80 cm wide and runs on into itself.
 for(let i=0;i<n;i++){const f=i/n,x=S*r(),y=S*r(),R=(19+6*r())*k*(.86+.14*f);let seed=1+floor(1e6*r());const own=()=>{seed=seed*48271%2147483647;return seed/2147483647},s0=seed
  for(const u of [-S,0,S])for(const v of [-S,0,S]){if(x+u<-R||x+u>S+R||y+v<-R||y+v>S+R)continue;seed=s0;daisy(g,x+u,y+v,R,.40+.52*f**.8,own)}}
 const t=texture(c,low);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
// Four tufts of six to eight daisies on one sheet, cut out petal by petal.
function tufts(low:boolean,r:()=>number){
 const S=low?256:512,c=sheet(S),g=c.getContext('2d')!,h=S/2
 for(let q=0;q<4;q++){const X=(q%2+.5)*h,Y=(floor(q/2)+.5)*h,n=8;for(let i=0;i<n;i++){const a=i*2.39996+q,d=h*.30*Math.sqrt((n-1-i+.3)/n);daisy(g,X+d*cos(a),Y+d*sin(a),h*(.175+.03*r()),.80+.20*i/n,r)}}
 // Petals keep their yellow where the sheet is empty, or their rims turn grey.
 const d=g.getImageData(0,0,S,S);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]<8){d.data[i]=214;d.data[i+1]=176;d.data[i+2]=14;d.data[i+3]=1}g.putImageData(d,0,0)
 return texture(c,low)
}
export type Ball=readonly [x:number,y:number,z:number,radius:number]
export function mums(balls:readonly Ball[],low:boolean,r:()=>number){
 const N=low?5:9,geo=()=>({at:[] as number[],nor:[] as number[],uv:[] as number[],col:[] as number[],ix:[] as number[]}),core=geo(),skin=geo(),m=new T.Matrix4(),p=new T.Vector3(),e=new T.Euler(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),up=new T.Vector3(0,1,0)
 for(const [x,y,z,R] of balls){m.makeRotationFromEuler(e.set(6.3*r(),6.3*r(),6.3*r()));const s=[6.3*r(),6.3*r(),6.3*r()]
  // Never quite round: it grew faster where the sun is, and the shears took a little more at the foot.
  const wide=(d:T.Vector3)=>R*(1+.035*sin(d.x*3.1+s[0])*sin(d.y*2.7+s[1])+.025*sin(d.z*5.3+s[2]+d.x*3.1))*(d.y<-.55?1-.30*(-.55-d.y):1),shade=(d:T.Vector3)=>.58+.42*min(1,max(0,(d.y+1)/1.15))
  // Six faces of a cube blown up to a ball, each ball turned another way.
  for(let f=0;f<6;f++){const o=core.at.length/3,shift=r()
   for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=Math.tan((i/N-.5)*PI/2),b=Math.tan((j/N-.5)*PI/2),v=f<4?[[a,b,1],[1,b,-a],[-a,b,-1],[-1,b,a]][f]:f===4?[a,1,-b]:[a,-1,b];p.set(v[0],v[1],v[2]).normalize().applyMatrix4(m)
    const q=wide(p)*(low?1:.955),k=shade(p);core.at.push(x+p.x*q,y+p.y*q,z+p.z*q);core.nor.push(p.x,p.y,p.z);core.uv.push(i/N*(R/.45)+shift,j/N*(R/.45)+shift*.7);core.col.push(k,k,k)}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=o+j*(N+1)+i;core.ix.push(u,u+1,u+N+2,u,u+N+2,u+N+1)}}
  const n=low?26:250;for(let i=0;i<n;i++){
   const c=1-2*(i+.5)/n,t=i*2.39996+.7*r(),q=Math.sqrt(1-c*c);p.set(q*cos(t),c+.05*(r()-.5),q*sin(t)).normalize();const k=shade(p)*(.86+.18*r()),d=wide(p)*(.972+.045*r()),w=(low?.11:.082)*(.9+.3*r())
   Z.copy(p).add(X.set(r()-.5,r()-.5,r()-.5).multiplyScalar(.75)).normalize();X.crossVectors(Math.abs(Z.y)>.95?X.set(1,0,0):up,Z).normalize();Y.crossVectors(Z,X);const a=6.3*r(),ca=cos(a)*w,sa=sin(a)*w,o=skin.at.length/3,cell=floor(4*r()),U=cell%2*.5,V=floor(cell/2)*.5
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const A=u*ca-v*sa,B=u*sa+v*ca;skin.at.push(x+p.x*d+X.x*A+Y.x*B,y+p.y*d+X.y*A+Y.y*B,z+p.z*d+X.z*A+Y.z*B);skin.nor.push(p.x*.8+Z.x*.2,p.y*.8+Z.y*.2,p.z*.8+Z.z*.2);skin.uv.push(U+(u+1)/4,V+(v+1)/4);skin.col.push(k,k,k)}
   skin.ix.push(o,o+1,o+2,o,o+2,o+3)}}
 const mesh=(d:ReturnType<typeof geo>,mat:T.Material,shadow:boolean)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.at,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(d.col,3));g.setIndex(d.ix);const o=new T.Mesh(g,mat);o.name='Yellow chrysanthemums';o.castShadow=shadow;o.receiveShadow=true;return o}
 // Petals this thin let some of the light through to the side one sees.
 const under=closed(low,r),over=tufts(low,r),thin=(map:T.Texture,o:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({name:'Chrysanthemums',map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.18,roughness:.9,vertexColors:true,...o})
 // In a group of its own: what hangs straight in the ring with colours in its corners is taken for a bare grandstand and painted over.
 return new T.Group().add(mesh(core,thin(under),true),mesh(skin,thin(over,{alphaTest:.42,side:T.DoubleSide}),false))
}
