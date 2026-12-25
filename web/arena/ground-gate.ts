// The ground where every horse of the day has gone in and out: turf trodden down to the
// earth, prints one over the other, the ruts of the tractor, a wet place under the tap,
// straw from the boxes. It is one thin sheet on the ground that is there, painted for the
// place, and a few droppings beside the way. Metres from the middle of the gate.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {canvasTexture,rand} from '../mesh'
import {M,type Craft} from './fences-craft'
const {PI,sin,cos,atan2,sqrt,round,max,min}=Math
// worn: how far the turf is gone, or how deep the sand is. wheels: a tractor came through,
// to the right 1 or to the left -1, 2 twice. wet: where water stands. straw: how much.
// fall: what lies there from a tree or a pot. left: where a horse has left something.
type Row={worn:number,wheels?:number,wet?:[number,number,number][],straw?:number,fall?:string,left?:[number,number][]}
const rows:Row[]=[
 {worn:.75,wheels:1,fall:'#b8487e',left:[[2.35,-1.6]]},{worn:.45,wheels:-1,straw:.2},{worn:.8,wheels:2,straw:.9,left:[[-2.3,-1.2],[1.9,1.3]]},{worn:.95,wheels:1,wet:[[1.9,-1.5,.75],[-.6,-3.1,.5]],straw:.3,left:[[2.2,.5]]},{worn:.55,fall:'#7d5a34'},
 {worn:.35,straw:.12},{worn:.45,wheels:-1,fall:'#c03a78',left:[[-2.4,-.9]]},{worn:.3,wheels:1},{worn:.4,wheels:2,straw:.15},{worn:.6,wheels:-1,straw:.35,left:[[2.3,-2.3]]},
 {worn:1,wheels:2,straw:.6,left:[[2.25,-.8],[-1.7,-4.2]]},{worn:.35,wheels:1},{worn:.6,straw:.8,left:[[-2.2,.7]]},{worn:.45,wheels:-1,fall:'#e7ddc8'},{worn:.9,wheels:1,wet:[[3.7,-2.6,.95],[2.2,-1.1,.45]],straw:.35,left:[[-2.3,-1.9]]},
 {worn:.5,wheels:2,straw:.2},{worn:.6,wheels:-1,straw:.5,left:[[2.3,-1.3]]},{worn:.85,wheels:1,straw:.25},{worn:1,wheels:-1,straw:.3,left:[[2.1,.9]]},{worn:.4,wheels:2,left:[[-2.35,-2.4]]},
 {worn:.3,fall:'#e98ba4'},{worn:.65,wheels:1,straw:.5,left:[[2.3,-.7]]},{worn:.6,straw:.45,fall:'#d8452f'},{worn:.7,wet:[[.7,-1.8,.8],[-1.7,-.7,.55],[2.6,-3.4,.6]],fall:'#7f8a3a'},{worn:.35,wheels:-1,fall:'#efe6da'},
 {worn:.25},{worn:.8,wheels:1,straw:.4,fall:'#a08a5e',left:[[2.2,-1.9]]},{worn:.45,wheels:-1},{worn:.5,fall:'#d14a86',left:[[-2.3,-1.4]]},{worn:.45,wheels:2,straw:.2},{worn:.9,straw:.6,left:[[2.3,-1.1],[-2.1,1.6]]},{worn:.55,wheels:-1,fall:'#e2a53c'}
]
const W=14,Z0=-13,Z1=6,D=Z1-Z0
// The ground of the lane as it dries, where no stone parts it from the ring (web/venue/ring.ts).
const lanes:Record<number,number>={2:0xb08e6a,4:0xe6cca2,10:0xcfc0a4,12:0xe2cfa6,14:0xa58c6c,15:0xb7ab98,16:0xa99476,21:0xaeaaa0,22:0xd9a97a,23:0xd9c3a2,25:0xd2cdc0,26:0xc2915f,27:0xdb9c68,30:0xd6a272,31:0xd9bd94}
// The way he takes: straight in, then to the start.
const track=(tx:number,tz:number,z:number)=>{const t=max(0,min(1,-z/max(8,-tz)));return tx*t*t*(1.6-.6*t)}
export function gateGround(sc:T.Object3D,c:Course,entry:number,k:Craft,low:boolean,stone:boolean){
 const site=c.circuit?.site;if(site===undefined)return
 const q=rows[site]??rows[0],sand=stops[site].sand,r=rand(site*977+13),start=c.g[0]?.p??[entry,30],tx=max(-9,min(9,start[0]-entry)),tz=min(-9,-start[1]-60),hall=stops[site].scene==='hall'||stops[site].scene==='glass'
 const px=low?44:84,gauss=()=>(r()+r()+r()-1.5)/1.5
 const art=canvasTexture(W*px,D*px,x=>{
  x.scale(px,px);x.translate(W/2,-Z0)
  // Outside the way the public walks on stone.
  x.beginPath();x.rect(-W/2,Z0,W,-Z0-.02);x.rect(-2.72,-.03,5.44,stone?.05:Z1+.03);if(stone)x.rect(-2.72,1.06,5.44,Z1);x.clip()
  const soft=(u:number,v:number,a:number,b:number,turn:number,col:string,alpha:number)=>{x.save();x.translate(u,v);x.rotate(turn);x.scale(a,b);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col},${alpha.toFixed(3)})`);g.addColorStop(.55,`rgba(${col},${(alpha*.62).toFixed(3)})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}
  // Bare earth in patches that run into each other, widest between the posts.
  const dry=sand?'74,54,34':q.wet?'70,54,36':'118,92,60',n=sand?120:230
  for(let i=0;i<n;i++){const v=1.5-(-Z0+.2)*(((i+.5)/n)**1.25),w=v>-1?2.5:max(.55,2.6+v*.17),u=track(tx,tz,v)+gauss()*w,fade=max(0,1+(v+2)/12)*(1-(u/6.2)**2);if(fade<=0)continue;soft(u,v,.30+.62*r(),.35+1.0*r(),.4*gauss(),r()<.25?(sand?'214,186,140':'150,122,84'):dry,(sand?.085:.20)*q.worn*fade)}
  // Crumbs of turf and clods, light and dark.
  for(let i=0;i<(low?500:1500);i++){const v=2.5+(Z0-1)*r()**1.4,u=track(tx,tz,v)+gauss()*(2.5+v*.10),s=.006+.026*r()*r();x.fillStyle=r()<.5?`rgba(${sand?'46,32,20':'62,46,28'},${.30*q.worn+.1*r()})`:sand?`rgba(232,208,166,${.30*q.worn})`:r()<.4?`rgba(86,104,44,${.5*q.worn})`:`rgba(168,140,100,${.34*q.worn})`;x.beginPath();x.ellipse(u,v,s,s*(.5+.5*r()),r()*3,0,7);x.fill()}
  // Nobody has ever kept the sand of a lane behind a line: hooves carry it in, turf comes out.
  if(!stone){const p=lanes[site]??0xe8e0d0,L=[(p>>16)*.86,(p>>8&255)*.74,(p&255)*.57].map(round).join(),R=sand?'132,122,104':'74,96,44'
   for(let i=0;i<34;i++){const u=-2.6+5.2*(i+r())/34,v=-.03-.34*r()*r();soft(u,v,.16+.34*r(),.09+.24*r(),gauss()*.5,L,.30+.42*r());if(i%3===0)soft(u+.3*gauss(),.06+.12*r(),.14+.22*r(),.05+.12*r(),gauss()*.5,R,sand?.5:.72)}
   for(let i=0;i<(low?260:900);i++){const e=r()<.72,u=5.36*r()-2.68,v=e?-.02-.95*r()**2.4:.02+.42*r()**2,s=.006+.022*r()*r();x.fillStyle=`rgba(${e?L:R},${.45+.4*r()})`;x.beginPath();x.ellipse(u,v,s*(e?1:.55),s*(e?.6:1.7),gauss()*.6,0,7);x.fill()}}
  // Two wheels, one like the other, with the bars of a tractor tyre, over what was there.
  const wheels=q.wheels??0;for(let t=0;t<Math.abs(wheels);t++){
   const side=wheels===2?(t?-1:1):wheels,off=.35*side+.5*t,R=17+4*t,at=(s:number)=>{const a=max(0,s-3)/R;return s<3?[off,5.5-s,0]:[off+side*R*(1-cos(a)),2.5-R*sin(a),side*a]}
   for(const g of [-.78,.78])for(let s=0;s<17;s+=.085){const [u,v,a]=at(s),p=.10+.10*r();if(r()<.12)continue;x.save();x.translate(u+g*cos(a),v+g*sin(a));x.rotate(a);for(const e of [-1,1]){x.strokeStyle=`rgba(40,28,18,${(p*(sand?1:.8)*(1-s/19)).toFixed(3)})`;x.lineWidth=.030;x.beginPath();x.moveTo(e*.015,((s/.085)&1)*.02);x.lineTo(e*.15,.055+((s/.085)&1)*.02);x.stroke()}x.strokeStyle=`rgba(${sand?'240,216,176':'150,128,92'},.10)`;x.lineWidth=.02;x.beginPath();x.moveTo(-.17,0);x.lineTo(-.17,.085);x.moveTo(.17,0);x.lineTo(.17,.085);x.stroke();x.restore()}}
  // Prints: a horse has a shoe, open at the heel, and goes in more upright than out.
  const N=round((low?90:210)*(.45+.6*q.worn));for(let i=0;i<N;i++){
   const v=4.8+(Z0-3)*r()**1.15,u=track(tx,tz,v)+gauss()*(v>-1.5?2.0:2.4+v*.09),a=atan2(track(tx,tz,v-1)-track(tx,tz,v),1)*(r()<.6?1:-1)+(r()<.38?PI:0)+.35*gauss(),s=.058+.012*r(),f=max(.12,1+v/14)*(.45+.55*r());if(v>0&&Math.abs(u)>2.4)continue
   x.save();x.translate(u,v);x.rotate(a);x.fillStyle=`rgba(${sand?'52,36,22':'54,40,24'},${(.13*f).toFixed(3)})`;x.beginPath();x.ellipse(0,0,s*(.9+.2*r()),s*(1+.25*r()),.5*gauss(),0,7);x.fill();x.lineCap='round';if(r()<.5)soft(.03*gauss(),.05,s*2.1,s*1.7,0,sand?'60,42,26':'64,48,30',.24*f);x.strokeStyle=`rgba(${sand?'34,22,14':'36,27,16'},${(.26*f).toFixed(3)})`;const heavy=r()<.5?0:.5;for(const [b0,b1,w] of [[.76,2.24,.022],[1.08+heavy*.2,1.62+heavy*.5,.040]] as const){x.lineWidth=w;x.beginPath();x.ellipse(0,0,s*.80,s*.95,0,PI*b0,PI*b1);x.stroke()};x.strokeStyle=`rgba(${sand?'246,224,186':'172,150,108'},${(.20*f).toFixed(3)})`;x.lineWidth=.016;x.beginPath();x.arc(0,-.006,s*1.25,PI*1.25,PI*1.62);x.stroke();if(r()<.5){x.fillStyle=`rgba(${sand?'92,68,44':'96,76,48'},${(.5*f).toFixed(3)})`;for(let j=0;j<4;j++)x.fillRect((r()-.5)*.16,s*1.3+.09*r(),.014+.012*r(),.012+.01*r())}x.restore()}
  // Round standing water the ground has drunk its fill, further on one side than on the other.
  for(const [u,v,R] of q.wet??[])for(let i=0;i<14;i++){const a=r()*6.3,e=R*(.5+1.1*r());soft(u+e*cos(a),v+.7*e*sin(a),R*(.35+.45*r()),R*(.25+.30*r()),r()*3,sand?'74,56,38':'48,37,24',sand?.075:.10)}
  const straw=(u:number,v:number)=>{const a=r()*PI,l=.03+.07*r();x.strokeStyle=['#e0c778','#c8a955','#f0dc9c','#a88a48'][(r()*4)|0];x.globalAlpha=.55+.4*r();x.lineWidth=.005+.004*r();x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+l*cos(a)*.6+.01*gauss(),v+l*sin(a)*.6,u+l*cos(a),v+l*sin(a));x.stroke();x.globalAlpha=1}
  // Straw drops where a barrow tips a little, so it lies in heaps with a trail between.
  for(let h=0,n=round((q.straw??0)*9);h<n;h++){const u0=2.6*gauss(),v0=3.5-7*r();for(let i=0;i<(low?22:52);i++)straw(u0+.42*gauss(),v0+.34*gauss())}for(let i=0;i<(q.straw??0)*160;i++)straw(2.5*gauss(),4.5-11*r())
  // Petals and dry leaves gather along the edge of the way.
  if(q.fall)for(let i=0;i<(low?110:300);i++){const e=r()<.68,u=e?(r()<.7?1:-1)*(2.55-.55*r()**2):gauss()*5,v=e?4.5-6*r():-6*r(),s=.010+.010*r();x.fillStyle=q.fall;x.globalAlpha=.45+.5*r();x.beginPath();x.ellipse(u,v,s,s*.62,r()*3,0,7);x.fill();if(r()<.3){x.globalAlpha=.25;x.fillStyle='#2a1c14';x.beginPath();x.ellipse(u+.004,v+.004,s*.8,s*.4,r()*3,0,7);x.fill()}}x.globalAlpha=1
 })
 art.anisotropy=low?2:8
 const root=new T.Group();root.name='Gate ground';root.position.set(entry,0,60);sc.add(root)
 const flat=(g:T.BufferGeometry,m:T.Material,y:number,order:number)=>{const o=new T.Mesh(g.rotateX(-PI/2),m);o.position.y=y;o.receiveShadow=true;o.castShadow=false;o.renderOrder=order;root.add(o);return o}
 const thin={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}
 flat(new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:art,roughness:.96,...thin}),.012,1).position.z=(Z0+Z1)/2
 // Where water stands every horse has stepped in it: the shore runs in and out of the prints,
 // the rims stand dry, and what is only soaked has a dull gloss. It shows the sky at a flat
 // angle and the ground under it from above.
 if(q.wet){const pos:number[]=[],nor:number[]=[],col:number[]=[],idx:number[]=[],rings=[0,.35,.7,1.05,1.5,2];for(const [u,v,R] of q.wet){const o=pos.length/3,n=low?16:30,ph=r()*6,L=rings.length;for(let ring=0;ring<L;ring++)for(let j=0;j<n;j++){const a=2*PI*j/n,e=rings[ring]*R*(1+.20*sin(a*2+ph)+.10*sin(a*3-ph*2));pos.push(u+e*cos(a),-(v+.66*e*sin(a)),0);nor.push(0,0,1);col.push(1,1,1,1-rings[ring]/2)}for(let ring=0;ring<L-1;ring++)for(let j=0;j<n;j++){const a=o+ring*n+j,b=o+ring*n+(j+1)%n;if(ring)idx.push(a,b,a+n,b,b+n,a+n);else idx.push(o,b+n,a+n)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx)
  const m=new T.MeshStandardMaterial({color:sand?0x5f4a33:0x3b2e1e,roughness:.07,metalness:0,envMapIntensity:1,vertexColors:true,...thin})
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 lies_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlies_=position;')
   s.fragmentShader=`varying vec3 lies_;float gh_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float gn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh_(i),gh_(i+vec2(1.,0.)),f.x),mix(gh_(i+vec2(0.,1.)),gh_(i+1.),f.x),f.y);}
   // A print: deep where the hoof stood, the earth pushed up round it.
   float prints_(vec2 p){float h=0.;vec2 c=floor(p);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 e=c+vec2(i,j);float q=gh_(e+3.1);if(q<.52)continue;vec2 d=p-e-vec2(gh_(e+7.7),gh_(e+1.3));float t=q*40.;d=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t))*vec2(1.12,.92);float l=length(d);h+=.9*(1.-smoothstep(.17,.26,l))-.8*smoothstep(.20,.30,l)*(1.-smoothstep(.31,.46,l))*(.5+.5*gh_(e));}return h;}\n`+s.fragmentShader.replace('#include <opaque_fragment>',`{
    vec2 p=lies_.xy;float steps_=${low?'0.':'prints_(p*2.7+1.3*vec2(gn_(p*1.3),gn_(p*1.3+9.)))'},shore=vColor.a+.40*(gn_(p*1.7)-.5)+.30*(gn_(p*4.6+4.)-.5)+.16*(gn_(p*13.)-.5)+.12*steps_;
    float wet_=smoothstep(.52,.74,shore)*smoothstep(0.,.2,vColor.a),damp_=smoothstep(.10,.58,shore)*smoothstep(0.,.25,vColor.a);
    float f=pow(1.-saturate(dot(normalize(vViewPosition),normal)),5.);
    vec3 own=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,sky=reflectedLight.indirectSpecular+reflectedLight.directSpecular;
    // A white sky in it would lie on the grass like a sheet of paper: earth stirred up takes half.
    sky*=vec3(1.05,1.,.92)/(1.+3.2*max(sky.r,max(sky.g,sky.b)));
    outgoingLight=own*mix(1.,.62,wet_)+sky*(wet_*(.72+.28*gn_(p*3.1+9.))+(.02+.12*gn_(p*23.))*damp_*(1.-wet_));
    diffuseColor.a=mix(damp_*(${sand?'.50':'.62'}-.10*steps_),clamp(.62+1.4*f,0.,.94),wet_);}
   #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'gate-water'+low+sand;flat(g,m,.016,2)}
 // Beside the way, because the crew has a shovel only for what lies in it.
 for(const [u,v] of q.left??[]){const m=M('bark',0x6d5a32,{wear:0,rough:.95});if(hall)continue;for(let i=0;i<(low?6:11);i++){const a=i*2.4,e=.022*sqrt(i),y=i<7?.020:.052;k.ball(m,u+e*1.5*cos(a),y,v+e*1.3*sin(a),[.030+.004*r(),.023,.027],low?5:8)}}

}
