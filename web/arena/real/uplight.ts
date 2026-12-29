// Light that stays under a tent. The sun shader knows only the lamps of the ring, so what the caterers hang up is drawn as a
// thin sheet of light on the cloth: strongest over each lamp, uneven like lamps that were clamped on by hand.
import * as T from 'three'
import type {P3} from '../body'
import {lot} from '../lived'
import type {Stage} from './stage'

const {exp,abs}=Math
type Hue=readonly [number,number,number]
// at(i,j) lies on the cloth for i along it and j across, both from 0 to 1; light(i,j) is how much falls there.
function sheet(s:Stage,name:string,m:number,n:number,at:(i:number,j:number)=>P3,light:(i:number,j:number)=>number,hue:Hue){
 const pos:number[]=[],col:number[]=[],idx:number[]=[]
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
  const a=light(i/m,j/n)*(.86+.14*lot([i,j,9]));pos.push(...at(i/m,j/n));col.push(a*hue[0],a*hue[1],a*hue[2])
  if(i&&j){const q=(i-1)*(n+1)+j-1;idx.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));mesh.name=name
 // In a group: the bake of the stands' shade must not take it.
 s.root.add(new T.Group().add(mesh))
}
const near=(u:number,every:number)=>abs(((u/every+.5)%1+1)%1-.5)*every
type Roof={u0:number,u1:number,d:number,every:number,hue:Hue,share?:number,
 // Over how many metres the light dies away towards u1, where no lamp stands any more.
 fade?:number,top:(u:number,o:number)=>number,point:(u:number,v:number,o:number)=>P3}
// Lamps that stand on the floor and shine up into the roof.
export function litRoof(s:Stage,r:Roof){
 const {u0,u1,d,every,hue,top,point,share=1,fade=0}=r,w=u1-u0,m=s.low?10:Math.min(90,Math.round(w/1.1)),n=s.low?5:10
 const U=(i:number)=>u0+.15+(w-.3)*i,O=(j:number)=>-.15-(d-.3)*j
 sheet(s,'Light in the cloth',m,n,(i,j)=>point(U(i),top(U(i),O(j))-.12,O(j)),(i,j)=>{const q=near(U(i)-u0,every),o=O(j),left=fade?Math.max(0,Math.min(1,(u1-U(i))/fade)):1;return share*left*left*(3-2*left)*(.05+.62*exp(-(q*q)/2.2-((o+d*.55)**2)/16)+.26*exp(-(q*q)/9)*j)},hue)
}
// Lamps that hang under the roof and shine down a curtain.
export function litWall(s:Stage,r:{u0:number,u1:number,v0:number,v1:number,o:number,every:number,hue:Hue,share?:number,point:Roof['point']}){
 const {u0,u1,v0,v1,o,every,hue,point,share=1}=r,w=u1-u0,h=v1-v0,m=s.low?12:Math.min(110,Math.round(w/.6)),n=s.low?3:6
 sheet(s,'Light on the curtain',m,n,(i,j)=>point(u0+w*i,v0+h*j,o),(i,j)=>{const u=w*i,q=near(u,every),y=h*(1-j),wide=.35+.55*y,own=.6+.5*lot([Math.round(u/every),7,31]);return share*(.05+own*.8*exp(-(q*q)/(wide*wide))/(1+.30*y*y))},hue)
}
// A strip of red diodes along a line, and what it throws on the cloth beside it. `wide` is how far that reaches to both sides.
export function litLine(s:Stage,line:readonly P3[],across:P3,hue:Hue,share=1,wide=.9){
 const m=s.low?8:line.length*4,n=s.low?6:16,at=(i:number):P3=>{const t=i*(line.length-1),j=Math.min(line.length-2,Math.floor(t)),u=t-j,[a,b]=[line[j],line[j+1]];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]}
 // More of the points lie close to the strip, where the light falls away fast.
 const off=(j:number)=>{const q=2*j-1;return wide*q*abs(q)}
 sheet(s,'Red strip',m,n,(i,j)=>{const p=at(i),o=off(j);return [p[0]+across[0]*o,p[1]+across[1]*o,p[2]+across[2]*o]},(i,j)=>{const o=abs(off(j));return share*(o<.06?1.6:.70*exp(-o/.12)+.34*exp(-o/(wide*.42)))},hue)
}

// Street lamps and lamps in the grass before a wall: each one a pool of light on it, bright where the lamp stands and gone after `reach`
// metres. `lamps`: how far along, how high, reach, how strong.
export function pools(s:Stage,r:{u0:number,u1:number,v0:number,v1:number,hue:Hue,lamps:readonly (readonly [number,number,number,number])[],point:(u:number,v:number)=>P3}){
 const {u0,u1,v0,v1,hue,lamps,point}=r,w=u1-u0,h=v1-v0
 sheet(s,'Street light on the wall',s.low?10:Math.min(70,Math.round(w/1.3)),s.low?4:9,(i,j)=>point(u0+w*i,v0+h*j),(i,j)=>{let a=0;for(const [u,v,reach,share] of lamps){const q=((u0+w*i-u)**2+((v0+h*j-v)*.85)**2)/(reach*reach);a+=share/(1+q*3)**2*Math.max(0,1-q*.45)}return a},hue)
}

// Lamps let into the ground at the foot of pillars: full below, fading up the shaft, and once more bright where the head of the pillar comes out.
export function uplit(s:Stage,pillars:readonly {at:(e:number,v:number)=>P3,h:number,share:number}[],hue:Hue){
 const n=pillars.length,m=s.low?6:14
 for(let i=0;i<n;i++){const {at,h,share}=pillars[i];sheet(s,'Light on a pillar',4,m,(a,b)=>at(a,h*b),(a,b)=>{const v=h*b,e=2*a-1;return share*(1-.35*e*e)*(.30+.85*exp(-v/.9)+.55*exp(-(h-v)/.32))},hue)}
}
// A sign that is lit from behind: its own colours, whatever the hour.
export function litSign(s:Stage,q:readonly [P3,P3,P3,P3],w:number,h:number,draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void,power:number){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d')!,w,h);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,color:new T.Color().setScalar(power)}));mesh.name='Lit sign';s.root.add(new T.Group().add(mesh))
}
// The blue hour on a sail that stands behind the first one, out of reach of the masts: the sky lights its slopes, the one that looks up most the best.
// `at` has the cloth of one side, e from edge to edge (-1 to 1) and t from the hem to the point.
export function skyOn(s:Stage,at:(side:number,t:number,e:number)=>P3,sides:readonly number[],hue:Hue,share:number){
 for(const i of sides)sheet(s,'Blue hour on the cloth',s.low?4:10,s.low?3:8,(x,t)=>at(i,t*.985,-1+2*x),(x,t)=>share*(i?.72:1)*(1-.35*t)*(.88+.12*Math.cos((x-.5)*5)),hue)
}
// Work lamps under a floor: what they give to the ground, to the cloth at its end and to the boards over them, as one sheet. `us` are the
// places across it, `path` goes from the open end over the ground, up the wall and back along the ceiling; each of its points says which way
// it looks. `share` 0 leaves a point dark, where there is an opening.
export function workLight(s:Stage,r:{us:readonly number[],path:readonly (readonly [v:number,o:number,looks:'up'|'out'|'down'])[],lamps:readonly (readonly [u:number,v:number,o:number])[],hue:Hue,lift?:(u:number)=>number,share?:(u:number,i:number)=>number,point:Roof['point']}){
 const {us,path,lamps,hue,point,lift=()=>0,share=()=>1}=r,m=us.length-1,n=path.length-1
 sheet(s,'Work light',m,n,(i,j)=>{const u=us[Math.round(i*m)],[v,o,w]=path[Math.round(j*n)];return point(u,w==='up'?v+lift(u):v,o)},(i,j)=>{
  const q=Math.round(j*n),u=us[Math.round(i*m)],[v,o,w]=path[q];let a=0
  for(const [U,V,O] of lamps){const x=u-U,y=V-v,z=o-O,d=x*x+y*y+z*z;a+=w==='up'?.42*y*y*3.4/(d*d):w==='out'?.36*Math.max(0,y)*abs(z)*3.4/(d*d):.034+.30*exp(-(x*x*.5+z*z)/.42)}
  return a*share(u,q)},hue)
}
