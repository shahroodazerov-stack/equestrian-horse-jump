// What stands in the ring of Mexico City besides the fences, after photographs of 2023 to 2026: the painted animals (real/alebrijes.ts), a
// balloon woven of cane with a painted belt and ribbons, and the clocks of the tour. Where they stand is said in real/pots.ts.
import * as T from 'three'
import {lot} from './lived'
import {clock} from './real/craft'
import {alebrijes,type Stands} from './real/alebrijes'
import type {Stage} from './real/stage'
import type {Works} from './real/works'
import {aside} from './real/yard'
import {paint} from './surfaces'

const {PI,sin,cos,round}=Math
type Spot={x:number,z:number,what?:string}
// Its outline from the crown to the mouth, radius and height over the lawn, and how far down the picture a height lies.
const outline:[number,number][]=[[.02,4.96],[.40,4.93],[.74,4.83],[1.02,4.66],[1.24,4.43],[1.37,4.16],[1.42,3.88],[1.41,3.62],[1.34,3.36],[1.18,3.05],[.96,2.74],[.74,2.45],[.55,2.21]]
const runs=outline.reduce<number[]>((a,p,i)=>[...a,i?a[i-1]+Math.hypot(p[0]-outline[i-1][0],p[1]-outline[i-1][1]):0],[]),down=(y:number)=>{let i=1;while(i<outline.length-1&&outline[i][1]>y)i++;const [a,c]=[outline[i-1][1],outline[i][1]];return (runs[i-1]+(runs[i]-runs[i-1])*(a-y)/(a-c))/runs[runs.length-1]}
// Half of the way round. Broad pale straps of palm, and where they cross one sees through to the brown ones behind. Round the middle a belt of
// painted cloth: slanted cushions in five colours with a drop of light on each, black between them, a pink stripe above and a red one below.
function skin(){
 const W=1024,H=1024,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=W;c.height=e.height=H;const g=c.getContext('2d')!,r=e.getContext('2d')!;g.fillStyle='#ddcfab';g.fillRect(0,0,W,H);r.fillStyle='#b0b0b0';r.fillRect(0,0,W,H)
 const rows=64,cols=26,h=H/rows,w=W/cols;
 for(let i=0;i<rows;i++)for(let j=-1;j<=cols;j++){const x=(j+.5*(i%2))*w,y=(i+.5)*h,k=lot([i,(j+cols)%cols,7]);g.fillStyle=k<.5?`rgba(255,248,222,${.10+.30*k})`:`rgba(126,98,52,${.02+.16*(k-.5)})`;g.fillRect(x-w*.5,y-h*.5,w,h);
  // The gap: a flat lozenge, never twice of one size.
  const l=w*(.26+.10*lot([i,j&31,8])),t=h*(.20+.12*lot([i,j&31,9])),o=h*.12*(lot([i,j&31,6])-.5);for(const [q,fill] of [[g,k<.7?'#8d5532':'#74421f'],[r,'#4a4a4a']] as const){q.fillStyle=fill;q.beginPath();q.moveTo(x-l,y+o);q.lineTo(x-l*.3,y-t);q.lineTo(x+l*.4,y-t*.8);q.lineTo(x+l,y+o);q.lineTo(x+l*.3,y+t);q.lineTo(x-l*.4,y+t*.85);q.closePath();q.fill()}
  g.fillStyle='rgba(84,58,26,.16)';g.fillRect(x-w*.5,y+h*.40,w,h*.12)}
 const at=(y:number)=>H*down(y),[p0,y0,y1,p1]=[4.52,4.36,3.62,3.44].map(at),n=7,W5=W/n,dyes=['#c4d92e','#cf1f68','#f1cf1f','#12935a','#1257b4','#cf1f68','#f1cf1f'];g.fillStyle='#17151a';g.fillRect(0,p0,W,p1-p0);g.fillStyle='#ea6d86';g.fillRect(0,p0+5,W,y0-p0-9);g.fillStyle='#cf1f3b';g.fillRect(0,y1+4,W,p1-y1-9);r.fillStyle='#c6c6c6';r.fillRect(0,p0,W,p1-p0)
 for(let i=-1;i<=n;i++){const x=i*W5,k=((i%n)+n)%n,m=(y1+y0)/2,d=y1-y0;g.save();g.beginPath();g.moveTo(x+W5*.02,y1-d*.10);g.bezierCurveTo(x+W5*.04,m+d*.02,x+W5*.22,y0-d*.02,x+W5*.62,y0+3);g.bezierCurveTo(x+W5*1.0,y0+2,x+W5*1.26,y0+d*.04,x+W5*1.20,y0+d*.22);g.bezierCurveTo(x+W5*1.12,m+d*.14,x+W5*.98,y1+d*.01,x+W5*.62,y1-2);g.bezierCurveTo(x+W5*.3,y1+1,x+W5*.06,y1,x+W5*.02,y1-d*.10);g.closePath();g.fillStyle=dyes[k];g.fill();g.clip()
  // It was painted on strips of paper: each took the colour a little differently.
  for(let j=0;j<7;j++){g.fillStyle=`rgba(${lot([k,j,1])<.5?'0,0,0':'255,255,255'},${.03+.07*lot([k,j,2])})`;g.fillRect(x-W5*.1,y0+d*j/7,W5*1.5,d/7-1)}g.restore();g.fillStyle='rgba(250,246,236,.93)';g.beginPath();g.moveTo(x+W5*.60,y0+d*.12);g.bezierCurveTo(x+W5*.42,y0+d*.16,x+W5*.34,y0+d*.34,x+W5*.36,y0+d*.47);g.bezierCurveTo(x+W5*.40,y0+d*.55,x+W5*.47,y0+d*.48,x+W5*.47,y0+d*.40);g.bezierCurveTo(x+W5*.48,y0+d*.28,x+W5*.54,y0+d*.20,x+W5*.60,y0+d*.12);g.fill()}
 for(let j=0;j<6;j++){const y=p0+(p1-p0)*(j+.6)/6;r.fillStyle='#a4a4a4';r.fillRect(0,y,W,3);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,y,W,1.5)}for(let j=0;j<14;j++){const x=(j+.8*lot([j,2,4]))*W/14;r.fillStyle='#a8a8a8';r.fillRect(x,p0,3,p1-p0)}
 // A summer of shows: dust on the shoulders, a drip here and there.
 for(let i=0;i<70;i++){const x=W*lot([i,1,5]),y=H*lot([i,2,5])*.9;g.fillStyle=`rgba(92,72,44,${.03+.06*lot([i,3,5])})`;g.fillRect(x,y,2+3*lot([i,4,5]),30+90*lot([i,5,5]))}
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;for(const t of [map,bump]){t.wrapS=T.RepeatWrapping;t.repeat.x=2;t.anisotropy=8}
 return {map,bump}
}
function balloon(s:Stage,k:Works,x:number,z:number,turn:number){
 const {b,low}=k,n=low?18:44,at:number[]=[],uv:number[]=[],ix:number[]=[],steel=paint('steel',0x3b3f44),rope=paint('canvas',0xcdbb90)
 // Carried on a lorry: it is not quite round, and it hangs a little to one side. The basket is of the same straps.
 const lathe=(P:readonly (readonly [number,number,number])[],odd:number)=>{const from=at.length/3;P.forEach(([r,y,v],i)=>{for(let j=0;j<=n;j++){const a=turn+j/n*2*PI,q=r*(1+odd*(.022*sin(2*a+.6)+.012*sin(3*a+i*.4)));at.push(q*sin(a)+.04*odd*(y-3.6),y,q*cos(a));uv.push(j/n,v)}});for(let i=0;i+1<P.length;i++)for(let j=0;j<n;j++){const a=from+i*(n+1)+j;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}return [from,P.length]}
 const parts=[lathe(outline.map(([r,y],i)=>[r,y,1-runs[i]/runs[runs.length-1]] as const),1),lathe([[.43,1.70,.16],[.42,1.46,.09],[.37,1.16,.01]],0)]
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const N=g.getAttribute('normal');for(const [from,rows] of parts)for(let i=0;i<rows;i++){const a=from+i*(n+1),c=a+n,m=[0,1,2].map(e=>(N.getComponent(a,e)+N.getComponent(c,e))/2);for(const o of [a,c])N.setXYZ(o,m[0],m[1],m[2])}
 const {map,bump}=skin(),o=new T.Mesh(g,new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:low?0:1.4,roughness:.62,side:T.DoubleSide}));o.name='Balloon of cane';o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;g.computeBoundingSphere();aside(s).add(o)
 // The mast that carries it on a round plate, four ropes, the rims of mouth and basket.
 const ring=(r:number,y:number,t:number,m=paint('timber',0x8a6233))=>b.pipe(m,Array.from({length:(low?10:22)+1},(_,i)=>{const a=i/(low?10:22)*2*PI;return [x+r*sin(a),y,z+r*cos(a)] as [number,number,number]}),t,low?3:5)
 b.pipe(steel,[[x,.02,z],[x,4.8,z]],.045,6);b.turn(steel,x,z,[[.62,.02],[.62,.07],[0,.07]],low?8:16);ring(.54,2.21,.022);ring(.435,1.71,.028);ring(.37,1.16,.022);b.turn(paint('timber',0x8a6233),x,z,[[.37,1.18],[0,1.18]],10);for(let i=0;i<4;i++){const a=turn+(i+.5)/4*2*PI;b.pipe(rope,[[x+.43*sin(a),1.70,z+.43*cos(a)],[x+.52*sin(a),2.21,z+.52*cos(a)]],.018,low?3:5)}
 // Ribbons in bunches from the lower edge of the belt, all of them drawn aside by the same air.
 const silk=[0xeee9df,0x5b2f86,0x0f7f4d,0xc3202f,0xe8776b,0xcf3f86].map(c=>paint('canvas',c));for(let i=0;i<7;i++){const a0=turn+(i+.35*lot([i,5,1]))/7*2*PI,m=low?2:3+round(2*lot([i,5,2]));for(let j=0;j<m;j++){const a=a0+.05*(j-m/2),l=.75+.75*lot([i,j,3]),w=.020+.012*lot([i,j,4]),air=.18+.42*lot([i,j,5]),seg=low?3:9,twist=(lot([i,j,6])-.5)*3;let q:[number,number,number][]|undefined
  for(let f=0;f<=seg;f++){const t=f/seg,R=1.37-.02*t+.03*sin(t*3+j),px=R*sin(a)+air*t*t*.9+.015*sin(t*9+i+j),pz=R*cos(a)+air*t*t*.35,y=3.45-l*t*(1-.12*air*t),tw=a+.3+twist*t,c=w*cos(tw),d=-w*sin(tw),e=[[x+px-c,y,z+pz-d],[x+px+c,y,z+pz+d]] as [number,number,number][];if(q)b.leaf(silk[(i*2+j)%6],e[0],e[1],q[1],q[0]);q=e}}}
 // A small one of paper hangs before it.
 {const a=turn+.5,X=x+1.56*sin(a),Z=z+1.56*cos(a),P=[[.03,3.36],[.15,3.33],[.23,3.24],[.26,3.12],[.24,3.00],[.17,2.86],[.10,2.76]],tint=[0xc4d92e,0xf1cf1f,0xc4d92e,0x12935a].map(c=>paint('canvas',c)),m=low?8:16,v=(r:number,y:number,j:number):[number,number,number]=>[X+r*sin(j/m*2*PI),y,Z+r*cos(j/m*2*PI)];for(let j=0;j<m;j++)for(let i=0;i+1<P.length;i++)b.leaf(tint[(j>>1)%4],v(P[i+1][0],P[i+1][1],j),v(P[i+1][0],P[i+1][1],j+1),v(P[i][0],P[i][1],j+1),v(P[i][0],P[i][1],j))
  b.pipe(rope,[[X,3.36,Z],[x+1.40*sin(a),3.52,z+1.40*cos(a)]],.006,3);for(const j of [0,m/4,m/2,m*3/4])b.pipe(rope,[v(.10,2.76,j),v(.07,2.58,j)],.005,3);b.turn(paint('timber',0xb48a52),X,Z,[[.06,2.47],[.075,2.58],[0,2.52]],low?6:10)}
}
export function figures(s:Stage,k:Works,spots:readonly Spot[]){
 // They look towards the red roofs, where most of the public stands, each a little past it.
 const stands:Stands[]=[],wood=paint('timber',0x2d3a31)
 spots.forEach(({x,z,what},i)=>{const to=Math.atan2(-42-x,-8-z)+.5*(lot([i,z,8])-.5)
  if(what==='bird'||what==='coyote'){const h=.30;k.b.slab(wood,x,h/2,z,1.5,h,1.5,'b');stands.push({kind:what,x,y:h,z,yaw:to})}else if(what==='balloon')balloon(s,k,x,z,1.1+i*.7);else if(what==='clock')clock(k,x,z,to+.35)})
 alebrijes(s,stands)
}
