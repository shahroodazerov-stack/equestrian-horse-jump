// The printed cloth of one show: a single picture holds all its boards, banners and gables, and every quad
// of the place takes its part of it, so that all of it is one draw. The show brings the parts and who draws them.
import * as T from 'three'
import type {P3} from '../body'

export type Pen=CanvasRenderingContext2D
export type Sheets={
 wide:number,high:number,
 // Where each part lies: x, y, width, height in dots, and how many metres a strip is long before it begins again. 0 is a picture that fits.
 at:Record<string,readonly [number,number,number,number,number]>,
 art:Record<string,(c:Pen,w:number,h:number)=>void>,
 // Pictures that a slanted edge cuts instead of squeezing them: the gable of a tent, the side of a stand.
 cut?:readonly string[]
 // Thin cloth with the sun behind it lets light through, and from the shaded side it looks lighter than any board: how much lighter, 1 where nothing is said.
 gain?:number
}
// Capitals of the narrow hand that signwriters use, with a little air between them.
export const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,gap=.16,align:CanvasTextAlign='left',face='600')=>{c.save();c.fillStyle=ink;c.font=`${face} ${h*1.36}px "Barlow Condensed","Archivo Narrow",Arial,sans-serif`;c.textBaseline='alphabetic';c.letterSpacing=h*gap+'px';c.textAlign=align;c.fillText(t,x,y);const w=c.measureText(t).width;c.restore();return w}
export class Cloths{
 private p:number[]=[];private uv:number[]=[];private n:number[]=[]
 constructor(readonly sheets:Sheets,readonly low:boolean){}
 // Corners from the lower left, anticlockwise. A strip runs on by the metre from u0, a picture fits.
 quad(a:P3,b:P3,c:P3,d:P3,what:string,u0=0){
  const {wide:W,high:H,at,cut}=this.sheets,[x,y,w,h,run]=at[what],l=Math.hypot(b[0]-a[0],b[2]-a[2]),u=(m:number)=>run?(u0+m)/run*w/W:(x+2+(w-4)*m/l)/W,foot=Math.min(a[1],b[1]),tall=Math.max(c[1],d[1])-foot||1,v=(p:P3,up:boolean)=>1-(y+h-1-(h-2)*(!run&&cut?.includes(what)?(p[1]-foot)/tall:Number(up)))/H
  const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],k=Math.hypot(...n)||1
  // The gable of a tent is narrower at its top than at its foot.
  const dl=Math.hypot(d[0]-a[0],d[2]-a[2]),cl=Math.hypot(c[0]-a[0],c[2]-a[2]),A:[P3,number,number]=[a,u(0),v(a,false)],B:[P3,number,number]=[b,u(l),v(b,false)],C:[P3,number,number]=[c,u(run?l:Math.min(l,cl)),v(c,true)],D:[P3,number,number]=[d,u(run?0:dl),v(d,true)]
  for(const [p,s,t] of [A,B,C,A,C,D]){this.p.push(...p);this.uv.push(s,t);this.n.push(n[0]/k,n[1]/k,n[2]/k)}
 }
 // A quad that takes only the part of a picture from s0 to s1 across it and t0 to t1 up it: a sign that bends, a flag in the wind.
 slice(a:P3,b:P3,c:P3,d:P3,what:string,s0:number,s1:number,t0=0,t1=1){
  const {wide:W,high:H,at}=this.sheets,[x,y,w,h]=at[what],u=(t:number)=>(x+1+(w-2)*t)/W,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],k=Math.hypot(...n)||1
  for(const [p,s,t] of [[a,s0,t0],[b,s1,t0],[c,s1,t1],[a,s0,t0],[c,s1,t1],[d,s0,t1]] as [P3,number,number][]){this.p.push(...p);this.uv.push(u(s),1-(y+h-1-(h-2)*t)/H);this.n.push(n[0]/k,n[1]/k,n[2]/k)}
 }
 // A picture w by h metres on a wall, cut to an outline given in metres from its lower left corner. way is its right.
 plane(o:P3,way:readonly [number,number],w:number,h:number,what:string,line:readonly (readonly [number,number])[]){
  const {wide:W,high:H,at}=this.sheets,[x,y,a,b]=at[what],P=([u,v]:readonly [number,number]):P3=>[o[0]+way[0]*u,o[1]+v,o[2]+way[1]*u]
  for(let i=1;i<line.length-1;i++)for(const q of [line[0],line[i],line[i+1]]){this.p.push(...P(q));this.uv.push((x+1+(a-2)*q[0]/w)/W,1-(y+b-1-(b-2)*q[1]/h)/H);this.n.push(-way[1],0,way[0])}
 }
 into(g:T.Object3D){
  const {wide:W,high:H,at,art}=this.sheets,c=document.createElement('canvas'),s=this.low?.5:1;c.width=W*s;c.height=H*s;const x=c.getContext('2d')!
  for(const [k,[X,Y,w,h]] of Object.entries(at)){if(!art[k])continue;x.save();x.setTransform(s,0,0,s,X*s,Y*s);x.beginPath();x.rect(0,0,w,h);x.clip();art[k](x,w,h);x.restore()}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(this.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  const m=new T.Mesh(q,new T.MeshStandardMaterial({map,roughness:.78,color:new T.Color().setScalar(this.sheets.gain??1)}));m.name='Printed cloth';m.receiveShadow=true;m.castShadow=!this.low;g.add(m);return m
 }
}
