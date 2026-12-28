// The printed cloth of the Etoile Royale: one picture for all boards along the ring, the walls below the seats, the
// big sheets that close the ends of the stands, the foot of the screens and the gable of the glass house. Teal,
// petrol and a little pink in quarter circles, stripes and dots, as the summer of 2024 had it, with the name of the
// place where the name of the Games was.
import * as T from 'three'
import {rand} from '../mesh'
import type {P3} from './body'

type Pen=CanvasRenderingContext2D
const teal='#138a97',petrol='#0d5876',navy='#123a5e',aqua='#7ccfd4',pale='#cfe9ea',pink='#e7a9dc',lilac='#b9a5e2',white='#f4f7f7'
const W=4096,H=1024
// Where each picture lies: x, y, width, height in dots, and how many metres a strip is long before it begins again.
const at:Record<string,readonly [number,number,number,number,number]>={
 ring:[0,0,4096,248,32.2],wall:[0,252,4096,160,36.3],blue:[0,416,4096,56,38.4],plain:[0,416,4096,56,38.4],
 big:[0,480,1500,540,0],gable:[1510,480,720,300,0],name:[2240,480,1180,420,0],pink:[3430,480,200,150,0],aqua:[3640,480,200,150,0]}
// One square field of the pattern.
function motif(c:Pen,k:number,s:number,a:string,b:string,r:()=>number){
 c.fillStyle=a;c.fillRect(0,0,s,s);c.fillStyle=b
 const q=Math.floor(r()*4)*Math.PI/2;c.save();c.translate(s/2,s/2);c.rotate(q);c.translate(-s/2,-s/2);c.beginPath()
 if(k===0){c.moveTo(0,0);c.arc(0,0,s,0,Math.PI/2);c.fill()}
 else if(k===1){c.moveTo(0,0);c.arc(0,0,s,0,Math.PI/2);c.fill();c.fillStyle=a;c.beginPath();c.moveTo(0,0);c.arc(0,0,s*.5,0,Math.PI/2);c.fill()}
 else if(k===2)for(let i=0;i<5;i++)c.fillRect(0,s*(i+.25)/5,s,s*.1)
 else if(k===3)for(let i=0;i<5;i++)for(let j=0;j<5;j++){c.beginPath();c.arc(s*(i+.5)/5,s*(j+.5)/5,s*.045,0,7);c.fill()}
 else if(k===4){c.moveTo(0,s);c.lineTo(s*.5,0);c.lineTo(s,s);c.fill()}
 else if(k===5){c.arc(s*.5,s*.5,s*.34,0,7);c.fill();c.fillStyle=a;c.beginPath();c.arc(s*.5,s*.5,s*.17,0,7);c.fill()}
 else if(k===6){c.moveTo(0,0);c.lineTo(s,0);c.lineTo(0,s);c.fill()}
 c.restore()
}
const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,gap=.16,align:CanvasTextAlign='left')=>{c.save();c.fillStyle=ink;c.font=`600 ${h*1.36}px "Barlow Condensed","Archivo Narrow",Arial,sans-serif`;c.textBaseline='alphabetic';c.letterSpacing=h*gap+'px';c.textAlign=align;c.fillText(t,x,y);c.restore()}
function strip(c:Pen,h:number,ground:readonly string[],ink:readonly string[],every:number,r:()=>number){
 for(let x=0,i=0;x<W;i++){
  // Runs of pattern, a quiet field with the name between them.
  if(i%every===every-1){const w=h*4.6,g=ground[i%2];c.fillStyle=g;c.fillRect(x,0,w,h);word(c,'VERSAILLES',x+h*.45,h*.66,h*.33,white);x+=w}
  else{const n=3+Math.floor(r()*4);for(let k=0;k<n;k++){c.save();c.translate(x,0);const a=ground[Math.floor(r()*ground.length)],b=ink[Math.floor(r()*ink.length)];motif(c,Math.floor(r()*7),h,a,b===a?white:b,r);c.restore();x+=h}}
 }
}
const art:Record<string,(c:Pen,w:number,h:number)=>void>={
 ring:(c,_,h)=>strip(c,h,[teal,petrol,teal,navy],[aqua,petrol,pale,teal,navy,pink],3,rand(5)),
 wall:(c,_,h)=>strip(c,h,[petrol,navy,petrol],[teal,aqua,lilac,petrol,pink],4,rand(9)),
 blue:(c,w,h)=>{const r=rand(3);c.fillStyle='#0f5b88';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=`rgba(${r()<.5?'255,255,255':'0,20,50'},${.05*r()})`;c.fillRect(i*w/16,0,w/16,h);c.fillStyle='rgba(220,240,250,.30)';c.fillRect(i*w/16,0,5,h);c.fillStyle='rgba(0,20,40,.30)';c.fillRect(i*w/16+5,0,4,h)}},
 big:(c,w,h)=>{
  c.fillStyle='#0f5b88';c.fillRect(0,0,w,h);c.fillStyle=aqua;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.44,-Math.PI/2,0);c.fill();c.fillStyle=pale;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.27,-Math.PI/2,0);c.fill();c.fillStyle=lilac;c.beginPath();c.moveTo(0,h);c.arc(0,h,w*.13,-Math.PI/2,0);c.fill()
  c.fillStyle='rgba(18,58,94,.55)';for(let i=0;i<7;i++)c.fillRect(w*.44,h*(.50+i*.075),w*.2,h*.034);word(c,'VERSAILLES',w*.955,h*.46,h*.125,white,.12,'right');word(c,'ÉTOILE ROYALE',w*.955,h*.60,h*.062,pale,.12,'right')
  for(let x=0;x<w;x+=w/7){c.fillStyle='rgba(225,240,250,.22)';c.fillRect(x,0,4,h);c.fillStyle='rgba(0,20,40,.22)';c.fillRect(x+4,0,3,h)}},
 gable:(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1597a0');g.addColorStop(1,'#1c7fa6');c.fillStyle=g;c.fillRect(0,0,w,h);word(c,'VERSAILLES',w/2,h*.62,h*.17,white,.14,'center');word(c,'ÉTOILE ROYALE',w/2,h*.82,h*.09,pale,.14,'center')},
 name:(c,w,h)=>{c.fillStyle='#10656f';c.fillRect(0,0,w,h);c.fillStyle='#0d5460';for(let i=0;i<14;i++)c.fillRect(0,h*i/14,w,h/28);c.fillStyle='rgba(124,207,212,.8)';c.fillRect(0,0,w,h*.035);word(c,'VERSAILLES',w/2,h*.60,h*.21,white,.16,'center')},
 pink:(c,w,h)=>{c.fillStyle=pink;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.arc(w*.5,h*.5,h*.30,0,7);c.fill();c.fillStyle=navy;c.beginPath();c.moveTo(w*.40,h*.36);c.lineTo(w*.64,h*.5);c.lineTo(w*.40,h*.64);c.fill()},
 aqua:(c,w,h)=>{c.fillStyle=aqua;c.fillRect(0,0,w,h);c.save();motif(c,1,h,aqua,teal,rand(2));c.translate(h,0);motif(c,6,w-h,aqua,petrol,rand(4));c.restore()}
}
export class Cloths{
 private p:number[]=[];private uv:number[]=[];private n:number[]=[]
 constructor(readonly low:boolean){}
 // Corners from the lower left, anticlockwise. A strip runs on by the metre from u0, a picture fits.
 quad(a:P3,b:P3,c:P3,d:P3,what:string,u0=0){
  const [x,y,w,h,run]=at[what],l=Math.hypot(b[0]-a[0],b[2]-a[2]),u=(m:number)=>run?(u0+m)/run:(x+2+(w-4)*m/l)/W,foot=Math.min(a[1],b[1]),tall=Math.max(c[1],d[1])-foot||1,v=(p:P3,up:boolean)=>1-(y+h-1-(h-2)*(run?Number(up):what==='big'||what==='gable'?(p[1]-foot)/tall:Number(up)))/H
  const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],k=Math.hypot(...n)||1
  // The gable of a tent is narrower at its top than at its foot.
  const dl=Math.hypot(d[0]-a[0],d[2]-a[2]),cl=Math.hypot(c[0]-a[0],c[2]-a[2]),A:[P3,number,number]=[a,u(0),v(a,false)],B:[P3,number,number]=[b,u(l),v(b,false)],C:[P3,number,number]=[c,u(run?l:Math.min(l,cl)),v(c,true)],D:[P3,number,number]=[d,u(run?0:dl),v(d,true)]
  for(const [p,s,t] of [A,B,C,A,C,D]){this.p.push(...p);this.uv.push(s,t);this.n.push(n[0]/k,n[1]/k,n[2]/k)}
 }
 into(g:T.Object3D){
  const c=document.createElement('canvas'),s=this.low?.5:1;c.width=W*s;c.height=H*s;const x=c.getContext('2d')!
  for(const [k,[X,Y,w,h]] of Object.entries(at)){if(k==='plain')continue;x.save();x.setTransform(s,0,0,s,X*s,Y*s);x.beginPath();x.rect(0,0,w,h);x.clip();art[k](x,w,h);x.restore()}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(this.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  const m=new T.Mesh(q,new T.MeshStandardMaterial({map,roughness:.78}));m.name='Printed cloth';m.receiveShadow=true;m.castShadow=!this.low;g.add(m);return m
 }
}
