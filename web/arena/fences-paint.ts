// What a brush or a kiln has to do and a saw cannot: painted tiles, mosaic,
// signs. One sheet of 1024 pixels for a ring, laid out in eighths, y upwards.
import {canvasTexture,rand} from '../mesh'
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos,floor,min}=Math
const fill=(c:Pen,k:string|CanvasGradient,p:P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a,t=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fill()}
const line=(c:Pen,k:string,w:number,p:P[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const ring=(c:Pen,k:string,w:number,x:number,y:number,r:number,a=0,b=2*PI)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
const wave=(n:number,f:(t:number)=>P):P[]=>Array.from({length:n+1},(_,i)=>f(i/n))
// Four times round the middle of a tile.
const four=(c:Pen,fn:(i:number)=>void)=>{for(let i=0;i<4;i++){c.save();c.translate(.5,.5);c.rotate(i*PI/2);fn(i);c.restore()}}
// A tile fired by hand: a joint, a rounded edge that shades, uneven glaze.
const fired=(c:Pen,r:()=>number,joint='#b9b1a0')=>{
 for(let i=0;i<26;i++){c.globalAlpha=.035;disc(c,r()<.5?'#20304a':'#ffffff',r(),r(),.05+.2*r(),.04+.1*r(),r()*3)}
 c.globalAlpha=.22;line(c,'#1b2230',.02,[[.018,.985],[.018,.018],[.985,.018]]);c.globalAlpha=.5;line(c,'#ffffff',.012,[[.03,.972],[.972,.972],[.972,.03]]);c.globalAlpha=1
 c.strokeStyle=joint;c.lineWidth=.022;c.strokeRect(0,0,1,1)
}
// Broken plate set in lime: shards round points that keep their distance.
const shards=(c:Pen,r:()=>number,n:number,ink:(x:number,y:number)=>string,lime='#ddd5c2',w=1,h=1)=>{
 c.fillStyle=lime;c.fillRect(0,0,w,h)
 const s=1/n
 for(let j=-1;j<=n*h;j++)for(let i=-1;i<=n*w;i++){
  const x=(i+.5+.28*(r()-.5)+(j&1)*.5)*s,y=(j+.5+.28*(r()-.5))*s,m=4+floor(r()*3),a=r()*6
  const p=Array.from({length:m},(_,k):P=>{const t=a+(k+.35*(r()-.5))*2*PI/m,q=s*(.50+.12*r());return [x+q*cos(t),y+q*sin(t)]})
  fill(c,ink(x,y),p);c.globalAlpha=.25;fill(c,r()<.5?'#ffffff':'#101820',[p[0],p[1],[x,y]]);c.globalAlpha=1
 }
}
const sail=(c:Pen,k:string,ink:string,x:number,y:number,w:number,h:number)=>{const p:P[]=[[x-w,y],...wave(8,t=>[x-w+.22*w*sin(PI*t)-.12*w*t,y+h*t]),[x+w*.8,y+h],...wave(8,t=>[x+w*(.8+.2*t)+.24*w*sin(PI*t),y+h*(1-t)])];fill(c,k,p);line(c,ink,.008,[...p,p[0]])}

// Column, row, width and height in eighths of the sheet, then the brush in a
// unit square.
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
const sheets:Record<number,Record<string,Cell>>={
 17:{
  tile:[0,0,2,2,(c,r)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,1,1);const b='#24509c',l='#7f9fd0'
   four(c,()=>{line(c,b,.028,[[-.44,.30],[-.40,.40],[-.30,.44]]);disc(c,b,-.40,.40,.035);for(const s of [-1,1])line(c,b,.02,wave(6,t=>s>0?[-.40+.14*t,.34+.02*sin(PI*t)]:[-.34-.02*sin(PI*t),.40-.14*t]))})
   // A mill on its dyke, two birds.
   for(let i=0;i<5;i++)line(c,i%2?l:b,.012,wave(10,t=>[.2+.6*t,.27-.022*i+.008*sin(t*20+i)]));fill(c,l,[[.42,.30],[.46,.56],[.56,.56],[.60,.30]]);line(c,b,.014,[[.42,.30],[.46,.56],[.56,.56],[.60,.30],[.42,.30]]);for(let i=0;i<4;i++){const a=.5+i*PI/2,q:P=[.51,.57];line(c,b,.016,[q,[q[0]+.2*cos(a),q[1]+.2*sin(a)]]);for(let k=1;k<5;k++)line(c,b,.006,[[q[0]+.045*k*cos(a),q[1]+.045*k*sin(a)],[q[0]+.045*k*cos(a)-.045*sin(a),q[1]+.045*k*sin(a)+.045*cos(a)]])}
   for(const [x,y] of [[.25,.66],[.33,.72]])line(c,b,.01,[[x-.035,y+.01],[x-.012,y+.022],[x,y],[x+.014,y+.022],[x+.036,y+.012]]);fired(c,r)}],
  vine:[2,0,2,1,(c,r)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,1,1);const b='#24509c';line(c,b,.03,wave(30,t=>[t,.5+.22*sin(t*4*PI)]));for(let i=0;i<8;i++){const t=(i+.5)/8,y=.5+.22*sin(t*4*PI),s=i%2?1:-1;disc(c,i%2?'#5c83c2':b,t+.02,y+s*.2,.028,.10,s*.4);disc(c,b,t-.03,y-s*.16,.018,.06,-s*.5)}for(const y of [.05,.95])line(c,b,.05,[[0,y],[1,y]])}]},
 22:{
  tile:[0,0,2,2,(c,r)=>{c.fillStyle='#f4ecd6';c.fillRect(0,0,1,1);const b='#1c3f94',y='#eeb02c',o='#d9602a',g='#2f8a57'
   four(c,()=>{disc(c,b,-.5,.5,.2);disc(c,y,-.5,.5,.14);disc(c,o,-.5,.5,.07);line(c,g,.024,wave(8,t=>[-.10-.2*t,.12+.2*t+.03*sin(PI*t)]));disc(c,g,-.24,.17,.07,.028,.4);disc(c,g,-.17,.25,.07,.028,1.2);disc(c,b,0,.22,.06,.13);disc(c,y,0,.24,.032,.085)})
   for(let i=0;i<8;i++){const a=i*PI/4+PI/8;disc(c,i%2?o:'#e0762f',.5+.11*cos(a),.5+.11*sin(a),.075,.04,a)}disc(c,y,.5,.5,.062);disc(c,b,.5,.5,.026);fired(c,r)}],
  fret:[2,0,2,1,(c,r)=>{c.fillStyle='#1c3f94';c.fillRect(0,0,1,1);for(let i=0;i<4;i++){const x=i/4;fill(c,'#eeb02c',[[x,.12],[x+.125,.86],[x+.25,.12]]);fill(c,'#d9602a',[[x+.06,.12],[x+.125,.54],[x+.19,.12]]);disc(c,'#f4ecd6',x,.7,.03,.12)}}]},
 23:{
  // Portuguese pavement: small cut stones, black waves in white.
  wave:[0,0,4,4,(c,r)=>{c.fillStyle='#5f5a50';c.fillRect(0,0,1,1);const n=34;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,y=(j+.5)/n,black=((y+.085*sin(x*4*PI))*3%1+1)%1<.48,k=r()*28|0,q=.47/n
   fill(c,black?`rgb(${22+k},${23+k},${25+k})`:`rgb(${214+k},${208+k},${192+k})`,[[x-q*(.8+.3*r()),y-q*(.8+.3*r())],[x+q*(.8+.3*r()),y-q*(.8+.3*r())],[x+q*(.8+.3*r()),y+q*(.8+.3*r())],[x-q*(.8+.3*r()),y+q*(.8+.3*r())]])}}],
  white:[4,0,2,2,(c,r)=>{c.fillStyle='#6b655a';c.fillRect(0,0,1,1);const n=17;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n,y=(j+.5)/n,k=r()*30|0,q=.46/n;fill(c,`rgb(${212+k},${206+k},${190+k})`,[[x-q,y-q*(.7+.4*r())],[x+q*(.7+.4*r()),y-q],[x+q,y+q*(.7+.4*r())],[x-q*(.7+.4*r()),y+q]])}}]},
 29:{
  ship:[0,0,4,6,(c,r)=>{const b='#1d4a9a',l='#7ea0d6',p='#b7c9e8',H=1.5
   c.fillStyle='#f3f1e7';c.fillRect(0,0,1,H);for(let i=0;i<9;i++){c.globalAlpha=.5;line(c,p,.02,wave(12,t=>[.1+.8*t,1.02+.05*i+.02*sin(t*7+i*1.9)]))}c.globalAlpha=1
   for(const [x,y,s] of [[.24,1.22,.8],[.74,1.27,1],[.52,1.33,.6]] as number[][])for(let i=0;i<4;i++)disc(c,i%2?p:l,x+(i-1.5)*.05*s,y+.012*(i%2),.045*s,.028*s)
   fill(c,l,[[.13,.52],[.22,.36],[.72,.36],[.86,.60],[.74,.56],[.70,.50],[.28,.48]]);fill(c,b,[[.15,.49],[.22,.36],[.72,.36],[.80,.46]]);line(c,b,.012,[[.13,.52],[.22,.36],[.72,.36],[.86,.60],[.74,.56],[.70,.50],[.28,.48],[.13,.52]]);for(let i=0;i<7;i++)disc(c,'#f3f1e7',.27+i*.065,.425,.012)
   for(const [x,h] of [[.34,1.05],[.54,1.17],[.71,.94]])line(c,b,.014,[[x,.48],[x,h]]);for(const [x,y,w,h] of [[.34,.54,.10,.22],[.34,.80,.075,.17],[.54,.54,.13,.27],[.54,.86,.09,.2],[.71,.56,.08,.2]]){sail(c,'#e6edf8',b,x,y,w,h);line(c,b,.014,[[x+.02,y+h*.25],[x+.02,y+h*.75]]);line(c,b,.014,[[x-.03,y+h*.5],[x+.07,y+h*.5]])}
   for(const [x,h] of [[.34,1.05],[.54,1.17],[.71,.94]])fill(c,l,wave(5,t=>[x-.1*t,h+.012*sin(t*9)]).concat([[x-.1,h-.03],[x,h-.028]]));line(c,b,.008,[[.86,.60],[.71,.90]]);line(c,b,.008,[[.13,.52],[.34,.98]])
   for(let i=0;i<8;i++){line(c,i%2?l:b,.014,wave(40,t=>[.08+.84*t,.34-.03*i+.014*sin(t*26+i*2.1)]))}
   // Border of scrolls, then the joints of the tiles over all of it.
   for(const [u,q] of [[.0,.10],[.90,.10]]){c.fillStyle='#f3f1e7';c.fillRect(u,0,q,H);for(let i=0;i<12;i++){const y=(i+.5)*H/12;ring(c,b,.014,u+.05,y,.03,i%2?0:PI,i%2?PI*1.5:PI*2.5);disc(c,l,u+.05+(i%2?.022:-.022),y+.034,.02,.012,.6)}for(const x of [u+.006,u+q-.006])line(c,b,.012,[[x,0],[x,H]])}
   for(const y of [0,H-.10]){c.fillStyle='#f3f1e7';c.fillRect(0,y,1,.10);for(let i=0;i<8;i++)disc(c,i%2?b:l,(i+.5)/8,y+.05,.045,.018,i%2?.5:-.5);for(const q of [y+.008,y+.092])line(c,b,.012,[[0,q],[1,q]])}
   c.globalAlpha=.75;for(let i=0;i<=6;i++)line(c,'#bdb7a6',.005,[[i/6,0],[i/6,H]]);for(let j=0;j<=9;j++)line(c,'#bdb7a6',.005,[[0,j*H/9],[1,j*H/9]]);c.globalAlpha=1
   for(let i=0;i<54;i++){c.globalAlpha=.06*r();c.fillStyle=r()<.5?'#203050':'#fff';c.fillRect((i%6)/6,floor(i/6)*H/9,1/6,H/9)}c.globalAlpha=1}],
  tile:[4,0,2,2,(c,r)=>{c.fillStyle='#f3f1e7';c.fillRect(0,0,1,1);const b='#1d4a9a',l='#7ea0d6'
   four(c,()=>{ring(c,b,.03,-.5,.5,.30);ring(c,l,.05,-.5,.5,.22);disc(c,b,-.5,.5,.12);disc(c,'#e5b444',-.5,.5,.05);disc(c,b,0,.20,.055,.15);disc(c,'#f3f1e7',0,.20,.02,.09);disc(c,l,-.13,.13,.03,.10,.78)});disc(c,'#e5b444',.5,.5,.06);ring(c,b,.018,.5,.5,.075);fired(c,r)}],
  rope:[4,2,2,1,(c)=>{c.fillStyle='#1d4a9a';c.fillRect(0,0,1,1);for(let i=-1;i<8;i++)fill(c,i%2?'#f3f1e7':'#e5b444',[[i/8+.03,.2],[i/8+.10,.2],[i/8+.15,.8],[i/8+.08,.8]])}]},
 31:{
  shards:[0,0,4,4,(c,r)=>{const k=['#1f7fa8','#36a6a0','#f0b63c','#d9502f','#f4ecd9','#2a559c','#7fb56a','#ffffff','#e8902f'];shards(c,r,17,(x,y)=>{const h=.5+.5*sin(x*7+y*5+1.4*sin(y*9));return k[min(8,floor(h*6)+(r()<.3?floor(r()*3):0))]})}],
  blue:[4,0,2,2,(c,r)=>shards(c,r,11,()=>['#174f86','#1f6a9c','#123c6e','#2a7fae','#1a5a8f'][floor(r()*5)],'#c9c0ac')],
  sun:[6,0,2,2,(c,r)=>shards(c,r,11,()=>['#f0b63c','#e8902f','#f6cf6a','#d9702f','#fff3d6'][floor(r()*5)])],
  scale:[4,2,2,2,(c,r)=>{c.fillStyle='#ded6c4';c.fillRect(0,0,1,1);for(let j=6;j>=-1;j--)for(let i=-1;i<6;i++){const x=(i+(j&1)*.5+.5)/5,y=(j+.3)/6,k=['#2f9c8f','#1f7f95','#58b7a0','#2d6d9c','#8fcf9a'][floor(r()*5)];disc(c,'#ded6c4',x,y,.108,.128);disc(c,k,x,y,.098,.118);c.globalAlpha=.35;disc(c,'#ffffff',x-.02,y+.04,.05,.03,.3);c.globalAlpha=1}}],
  white:[6,2,2,2,(c,r)=>shards(c,r,10,()=>['#fbf8ef','#efe9da','#ffffff','#e4ddcb'][floor(r()*4)],'#c2b9a4')]},
}
const S=1024
export const hasArt=(site:number)=>!!sheets[site]
export function artwork(site:number,low=false){
 const px=low?512:S
 const t=canvasTexture(px,px,c=>{
  for(const [i,[x,y,w,h,paint]] of Object.values(sheets[site]).entries()){
   c.save();c.setTransform(px/8*w,0,0,-px/8*w,px/8*x,px-px/8*y);c.beginPath();c.rect(0,0,1,h/w);c.clip()
   if(h<w)c.transform(1,0,0,h/w,0,0)
   paint(c,rand(site*97+i*13+3),w,h);c.restore()
  }
 })
 t.anisotropy=8;return t
}
// Where a picture lies on the sheet, half a pixel inside its edge.
export function pic(site:number,name:string,part:readonly [number,number,number,number]=[0,0,1,1]):[number,number,number,number]{
 const [x,y,w,h]=sheets[site][name],e=.7/S,u=(a:number)=>x/8+a*w/8,v=(a:number)=>y/8+a*h/8
 return [u(part[0])+e,v(part[1])+e,u(part[2])-e,v(part[3])-e]
}
