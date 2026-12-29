// Chrysanthemums shorn to a ball: hundreds of small yellow daisies with dark eyes, each as wide as a thumb is long, so close
// together that only here and there one sees into the dark between them. Drawn once, for all the balls on the lawn.
import * as T from 'three'

const {PI,cos,sin,max,min}=Math
function daisies(low:boolean,r:()=>number){
 const S=low?256:640,k=S/640,n=low?800:1650,sheet=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c},a=sheet(),h=sheet(),g=a.getContext('2d')!,q=h.getContext('2d')!
 g.fillStyle='#171c06';g.fillRect(0,0,S,S);q.fillStyle='#000';q.fillRect(0,0,S,S)
 for(let i=0;i<n;i++){
  // What was drawn first lies below: smaller, darker, half hidden.
  const f=i/n,x=S*r(),y=S*r(),R=(17+8*r())*k*(.84+.16*f),many=11+Math.floor(4*r()),turn=6.3*r(),lean=.72+.28*r(),way=6.3*r(),lit=.50+.50*f**.75,hue=r()
  for(const u of [-S,0,S])for(const v of [-S,0,S]){if(x+u<-R||x+u>S+R||y+v<-R||y+v>S+R)continue
   for(const c of [g,q]){c.save();c.translate(x+u,y+v);c.rotate(way);c.scale(1,lean);c.rotate(turn)}
   for(let j=0;j<many;j++){const b=j*2*PI/many,long=R*(.86+.2*sin(j*7.3+turn*9)),l=lit*(.86+.14*sin(j*4.1+turn*5));g.fillStyle=`rgb(${Math.round((248+7*hue)*l)},${Math.round((214+24*hue)*l)},${Math.round((18+44*hue)*l)})`;q.fillStyle=`rgb(${[0,0,0].map(()=>Math.round(120*f+70+40*sin(j*4.1))).join()})`
    for(const c of [g,q]){c.beginPath();c.ellipse(long*.58*cos(b),long*.58*sin(b),long*.46,R*.185,b,0,2*PI);c.fill()}}
   g.fillStyle=`rgb(${Math.round(104*lit)},${Math.round(66*lit)},${Math.round(6*lit)})`;g.beginPath();g.arc(0,0,R*.29,0,2*PI);g.fill();g.fillStyle=`rgb(${Math.round(150*lit)},${Math.round(104*lit)},${Math.round(10*lit)})`;g.beginPath();g.arc(-R*.05,-R*.05,R*.13,0,2*PI);g.fill()
   q.fillStyle=`rgb(${[0,0,0].map(()=>Math.round(110*f+40)).join()})`;q.beginPath();q.arc(0,0,R*.235,0,2*PI);q.fill()
   g.restore();q.restore()}
 }
 const map=new T.CanvasTexture(a),bumpMap=new T.CanvasTexture(h);map.colorSpace=T.SRGBColorSpace;for(const t of [map,bumpMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:8}
 return new T.MeshStandardMaterial({name:'Chrysanthemums',map,bumpMap,bumpScale:low?1.2:2.2,roughness:.86,vertexColors:true})
}
export type Ball=readonly [x:number,y:number,z:number,radius:number]
// Six faces of a cube blown up to a ball, each ball turned another way, a little flat below where the shears came last.
export function mums(balls:readonly Ball[],low:boolean,r:()=>number){
 const N=low?5:12,at:number[]=[],nor:number[]=[],uv:number[]=[],col:number[]=[],ix:number[]=[],m=new T.Matrix4(),p=new T.Vector3(),e=new T.Euler()
 for(const [x,y,z,R] of balls){m.makeRotationFromEuler(e.set(6.3*r(),6.3*r(),6.3*r()));const s=[6.3*r(),6.3*r(),6.3*r()]
  for(let f=0;f<6;f++){const o=at.length/3,shift=r()
   for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=Math.tan((i/N-.5)*PI/2),b=Math.tan((j/N-.5)*PI/2),v=f<4?[[a,b,1],[1,b,-a],[-a,b,-1],[-1,b,a]][f]:f===4?[a,1,-b]:[a,-1,b];p.set(v[0],v[1],v[2]).normalize().applyMatrix4(m)
    const q=R*(1+.030*sin(p.x*4.1+s[0])*sin(p.y*3.7+s[1])+.022*sin(p.z*9.3+s[2]+p.x*5.1)+.016*sin(p.y*17+p.z*13+s[0])),shade=.66+.34*min(1,max(0,(p.y+.9)/1.1))
    at.push(x+p.x*q,y+p.y*q*(p.y<0?.90:.97),z+p.z*q);nor.push(p.x,p.y,p.z);uv.push(i/N*(R/.40)+shift,j/N*(R/.40)+shift*.7);col.push(shade,shade*(.94+.06*shade),shade*.9)}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=o+j*(N+1)+i;ix.push(u,u+1,u+N+2,u,u+N+2,u+N+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix)
 const mesh=new T.Mesh(g,daisies(low,r));mesh.name='Yellow chrysanthemums';mesh.castShadow=mesh.receiveShadow=true;
 // In a group of its own: what hangs straight in the ring with colours in its corners is taken for a bare grandstand and painted over.
 return new T.Group().add(mesh)
}
