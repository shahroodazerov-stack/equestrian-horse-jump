// The vineyards of the Alban hills. Long rows on both hands that run with the way and lead the eye to the aqueduct and to
// the town on its hill: old stocks, thick as an arm, that split at the lowest wire, shoots tied up along two more, posts of
// split chestnut grey with weather, pale earth under the leaves where the hoe has been, and at the head of a row a rose, for
// mildew comes to the rose first. Where a row may stand is worked out before the woods are planted, so no tree stands in it.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {Kit,L,houseMaterial,type C,type P} from '../wild-houses'
import {riverOf} from '../../content/country'
import type {Field} from '../wild-homes'
import {nearRows} from '../cells'
import {breath,windShader} from './wind'
import {wayOf} from './progress'
import {limb,mix3} from './place-kit'
import {clearOf,hides,sightsOf,type Room} from './rooms'
import {dryWall} from './rooms-build'
import {raiseYard} from './masonry'
import {raiseThings} from './rooms-things'

// From metre to metre, on which hand, how far the first row stands from the middle of the way, how many rows, metres between two.
type Yard=readonly [from:number,to:number,side:-1|1,near:number,rows:number,gap:number]
export const yards:Record<string,readonly Yard[]>={lavender:[[1210,1302,-1,6.4,6,2.3],[1206,1302,1,7.4,7,2.3],[1574,1674,-1,6.2,7,2.3],[1572,1640,1,6.8,6,2.3]]}
// What else stands there: a piece of dry wall before the rows, and the stone roller where somebody unhitched it. Between metre
// 1310 and 1570 there is nothing, so that the aqueduct and the town lie open.
const beside:Record<string,readonly Room[]>={lavender:[
 {kind:'open',name:'Wall of the lower vineyard',from:1232,to:1262,line:[['dry',-1,5.5]],things:[['roller',1305,6.6,.35]]},
 {kind:'open',name:'Wall of the upper vineyard',from:1586,to:1622,line:[['dry',1,5.6]],things:[['roller',1650,6.8,-.4]]}]}
type Spot={x:number,v:number,r:number,field?:boolean}
const stock=1.15,span=5
export type Vines={at:T.Matrix4[],tone:number[],posts:{at:P,end:boolean,out:readonly [number,number]}[][],heads:T.Matrix4[],bare:Field[]}
export function plantVines(r:Relief,firm:readonly Spot[],keep:Spot[],taken:readonly Field[]):Vines|undefined{
 const list=yards[r.c.land??''];if(!list)return
 const way=wayOf(r),clear=clearOf(r),sights=sightsOf(r.c),{f,r:river,l}=riverOf(r.c)!,out:Vines={at:[],tone:[],posts:[],heads:[],bare:[]},a:[number,number,number]=[0,0,0],b:[number,number,number]=[0,0,0],held=firm.filter(k=>!k.field),q=rand(4711),fresh:Spot[]=[]
 const inField=(x:number,v:number)=>taken.some(o=>Math.abs((x-o.x)*o.c+(v-o.v)*o.s)<o.l+1.4&&Math.abs(-(x-o.x)*o.s+(v-o.v)*o.c)<o.w+1.4)
 const free=(x:number,v:number)=>{const [s,t]=f.local(x,v);void l;return clear(x,v)>5.6&&!inField(x,v)&&Math.abs(t-river.centre(s))>river.wide(s)+5&&held.every(k=>Math.hypot(k.x-x,k.v-v)>k.r+.4)&&sights.every(s=>!hides(s,x,v,.5))}
 for(const [from,to,side,near,rows,gap] of list)for(let row=0;row<rows;row++){
  // No two rows end at the same metre: the land falls, and the plough has to turn.
  const off=side*(near+row*gap),m0=from+7*noise(row*1.7+from,side*3),m1=to-9*noise(row*2.3+to,side*5);let run:Vines['posts'][number]=[],n=0
  const end=()=>{if(run.length>1){run[run.length-1].end=true;out.posts.push(run)}run=[];n=0}
  for(let m=m0;m<m1;m+=stock){way.point(m,off,a);way.point(m+stock,off,b)
   if(!free(a[0],a[1])||!free(b[0],b[1])){end();continue}
   const y0=r.height(a[0],a[1]),y1=r.height(b[0],b[1]),x=new T.Vector3(b[0]-a[0],y1-y0,a[1]-b[1]),long=x.length()/stock,z=new T.Vector3(-x.z,0,x.x).normalize(),turn=q()<.5?-1:1
   if(n%span===0){const e=!n;run.push({at:[a[0],y0,-a[1]],end:e,out:[-x.x/x.length(),-x.z/x.length()]});if(e&&row<4)out.heads.push(new T.Matrix4().makeRotationY(q()*6.28).scale(new T.Vector3(1,1,1).multiplyScalar(.8+.35*q())).setPosition(a[0]-x.x*.7,y0-.03,-a[1]-x.z*.7))}n++
   // One stock in eighteen has died, and a young one stands in its place.
   const dead=noise(m*.71+row*13.7,row*3.1+side)>.86,s=(dead?.34:.86+.24*q())
   out.at.push(new T.Matrix4().makeBasis(x.clone().normalize().multiplyScalar(turn*long),new T.Vector3(0,s,0),z.multiplyScalar(turn*(dead?.4:.88+.28*q()))).setPosition((a[0]+b[0])/2,(y0+y1)/2-.02,-(a[1]+b[1])/2));out.tone.push(.82+.34*q())
  }
  end()
 }
 for(const [from,to,side,near,rows,gap] of list)for(let m=from;m<to-1;m+=8){const w=rows*gap/2+.5;way.point(m+4,side*(near+w-1.4),a);if(inField(a[0],a[1]))continue;out.bare.push({x:a[0],v:a[1],c:Math.cos(a[2]),s:Math.sin(a[2]),w,l:4.4});for(const e of [-.6,0,.6])fresh.push({x:a[0]-e*w*Math.sin(a[2]),v:a[1]+e*w*Math.cos(a[2]),r:w*.55+2,field:true})}
 keep.push(...fresh);return out
}
// Shapes of a leaf with five lobes and teeth, of a cluster of berries, of a rose in bloom, cut out of plain squares.
const cutShader=`
 // cut_: x and y within the square, z what it is: 0 wood, 1 leaf, 2 grapes, 3 rose.
 vec3 shapeOf(vec3 c,vec3 ink,float d,out float solid,out vec2 bend){
  solid=1.;bend=vec2(0.);if(c.z<.5)return ink;
  if(c.z<1.5){vec2 p=vec2(c.x,c.y+.28);float a=atan(p.x,p.y),r=length(p),w=abs(cos(a*2.5)),R=(.60+.52*pow(w,.75))*(1.-.18*smoothstep(1.6,3.1,abs(a)))*(1.+.07*sin(a*21.));solid=step(r,R*.93);
   float v=abs(fract(a/1.25664+.5)-.5)*1.25664*r,near_=1.-smoothstep(6.,14.,d);bend=p*.30+vec2(sign(p.x)*.10,0.);return ink*(1.+near_*(.55*smoothstep(.045,.0,v)*smoothstep(1.,.2,r)-.12*smoothstep(.0,.22,v)))*mix(1.10,.86,smoothstep(.2,1.,r));}
  if(c.z<2.5){vec2 p=c.xy;float wide=mix(.95,.22,smoothstep(.55,-1.,p.y))*smoothstep(1.,.75,p.y);vec2 g=vec2(p.x*3.4,p.y*3.4);g.x+=.5*mod(floor(g.y),2.);vec2 o=fract(g)-.5;float l=length(o);solid=step(abs(p.x),wide)*step(l,.56);bend=o*1.5;return ink*(.55+.9*smoothstep(.5,.0,length(o-vec2(-.14,.16))));}
  float r=length(c.xy),a=atan(c.y,c.x);solid=step(r,.86+.10*sin(a*5.));bend=c.xy*.6;return ink*(.55+.6*fract(r*2.7+.12*sin(a*3.+r*9.)))*mix(.62,1.1,smoothstep(.0,.5,r));
 }
`
export function vines(root:T.Object3D,r:Relief,made:Vines|undefined,clock:T.IUniform<number>,low:boolean){
 if(!made?.at.length)return
 const form=(full:number,rose=false)=>{
  const pos:number[]=[],nor:number[]=[],col:number[]=[],cut:number[]=[],index:number[]=[],q=rand(rose?88:77),k=full>.6?1:full>.25?.55:0
  const v=(p:readonly number[],n:readonly number[],c:readonly number[],e:readonly number[])=>{pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);col.push(c[0],c[1],c[2]);cut.push(e[0],e[1],e[2]);return pos.length/3-1}
  // A square of the given half width that looks along n, turned by a.
  const card=(x:number,y:number,z:number,h:number,n:readonly number[],a:number,c:readonly number[],what:number,stretch=1)=>{const N=new T.Vector3(...n as [number,number,number]).normalize(),X=new T.Vector3(0,1,0).cross(N);if(X.lengthSq()<.01)X.set(1,0,0);X.normalize();const Y=N.clone().cross(X),ca=Math.cos(a)*h,sa=Math.sin(a)*h,at=(i:number,j:number)=>v([x+X.x*(i*ca-j*sa*stretch)+Y.x*(i*sa+j*ca*stretch),y+X.y*(i*ca-j*sa*stretch)+Y.y*(i*sa+j*ca*stretch),z+X.z*(i*ca-j*sa*stretch)+Y.z*(i*sa+j*ca*stretch)],n,c,[i,j,what]);const A=at(-1,-1),B=at(1,-1),D=at(1,1),E=at(-1,1);index.push(A,B,D,A,D,E)}
  const tube=(p:readonly P[],r0:number,r1:number,n:number,c:C)=>{let was:number[]|undefined;p.forEach((e,i)=>{const u=i/(p.length-1),R=(r0+(r1-r0)*u)*(1+.25*Math.sin(i*2.4+e[0]*9)),b=p[Math.min(p.length-1,i+1)],a=p[Math.max(0,i-1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),X=new T.Vector3(.3,.1,1).cross(d).normalize(),Y=d.clone().cross(X),ring=Array.from({length:n},(_,j)=>{const t=j/n*6.2832,N=X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y,Math.sin(t)),g=.8+.4*q();return v([e[0]+N.x*R,e[1]+N.y*R,e[2]+N.z*R],[N.x,N.y,N.z],[c[0]*g,c[1]*g,c[2]*g],[0,0,0])});if(was)for(let j=0;j<n;j++){const s=(j+1)%n;index.push(was[j],was[s],ring[j],was[s],ring[s],ring[j])}was=ring})}
  const bark:C=[.105,.078,.055]
  if(rose){for(let i=0;i<7;i++){const t=i/7*6.28;tube([[.05*Math.cos(t),0,.05*Math.sin(t)],[.18*Math.cos(t),.5,.18*Math.sin(t)],[.30*Math.cos(t+.3),.95,.30*Math.sin(t+.3)]],.012,.006,3,[.10,.12,.04])}
   for(let i=0;i<Math.round(110*full);i++){const t=q()*6.28,u=q(),R=(.16+.30*Math.sin(u*2.6))*(.55+.5*q()),g=.6+.7*q();card(R*Math.cos(t),.22+.95*u,R*Math.sin(t),.050+.02*q(),[Math.cos(t),.8,Math.sin(t)],q()*6.28,[.050*g,.105*g,.030*g],1)}
   for(let i=0;i<17;i++){const t=i*2.4,u=.25+.75*((i*.618)%1),R=.16+.34*Math.sin(u*2.5),g=.8+.4*q();card(R*Math.cos(t),.26+.95*u,R*Math.sin(t),.062+.02*q(),[Math.cos(t),.55,Math.sin(t)],q()*6,[.56*g,.030*g,.045*g],3)}
  }else{
   if(k)tube([[-.02,-.12,0],[.03,.16,.03],[-.04,.38,-.02],[.02,.60,.02]],.052,.036,full>.6?7:4,bark);else tube([[0,-.1,0],[0,.62,0]],.045,.035,3,bark)
   for(const s of [-1,1])if(k)tube([[.02,.58,.02],[s*.20,.67,.01],[s*.58,.66,0]],.026,.013,full>.6?5:3,bark)
   const many=Math.round(150*full),grow=Math.sqrt(1/full)**.86
   for(let i=0;i<many;i++){
    // Shoots stand side by side, each a hand from the next, full in the middle, thin where they top the last wire.
    const shoot=Math.floor(q()*8),x=(shoot-3.5)*.155+.09*(q()-.5),u=q()**.85,y=.60+1.26*u+(u>.9?.14*q():0),side=q()<.5?-1:1,thick=.25*(1-.62*u)*(.55+.55*q())+.03,z=side*thick,deep=Math.min(1,thick/.20),young=u>.80?1:0,g=(.55+.60*q())*(.52+.48*deep)*(.74+.34*u),old=q()
    const c=young?[.150*g,.235*g,.055*g]:old<.045?[.30*g,.21*g,.045*g]:[.070*g+.02*q()*g,.150*g,.036*g];card(x,y,z,(.064+.030*q())*(young?.68:1)*grow,[.55*(q()-.5),.38+.5*q(),side*(.75+.4*q())],(q()-.5)*1.5+3.14,c,1)}
   if(full>.25)for(let i=0;i<(full>.6?5:3);i++){const s=i%2?1:-1,x=-.48+.24*i+.06*q(),y=.60+.10*q(),z=s*(.17+.06*q()),c=q()<.3?[.075,.035,.095]:[.125,.165,.050];card(x,y,z,.058,[.15,.05,s],0,c,2,1.75);card(x,y,z,.055,[1,.05,s*.3],0,c,2,1.75)}
   // Shoots that nobody has tied up yet.
   if(k)for(let i=0;i<5;i++){const x=-.5+.25*i+.1*q(),z=.18*(q()-.5),h=1.95+.22*q();tube([[x,1.6,z*.5],[x+.03,1.8,z],[x+.10*(q()-.5),h,z*2.2]],.005,.002,3,[.16,.21,.06]);for(let j=0;j<4;j++)card(x+.05*(q()-.5),1.7+(h-1.7)*(j/3),z+.06*(q()-.5),.040-.006*j,[q()-.5,.6,q()-.5],q()*6,[.17,.24,.065],1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('cut',new T.Float32BufferAttribute(cut,3));g.setIndex(index);return g}
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Vine'})
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,breath})
  s.vertexShader=`attribute vec3 cut;varying vec3 cut_;uniform float clock;${windShader}\n`+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;cut_=cut;
   #ifdef USE_INSTANCING
   {vec2 at=vec2(instanceMatrix[3].x,instanceMatrix[3].z);float g=gustAt(at,clock),up=max(0.,position.y-.6),own=dot(position,vec3(17.,9.,23.))+at.x*3.;transformed.z+=up*(.10*g+.012*sin(clock*2.3+own));transformed.x+=up*.05*g*sin(clock*1.7+own);if(cut.z>.5&&cut.z<1.5)transformed.y+=.006*cut.y*sin(clock*4.1+own*2.)*(.4+g);}
   #endif`)
  s.fragmentShader='varying vec3 cut_;vec2 bend_;'+cutShader+s.fragmentShader.replace('#include <color_fragment>',`{float solid;diffuseColor.rgb=shapeOf(cut_,vColor,length(vViewPosition),solid,bend_);if(solid<.5)discard;}`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    {vec3 X_=normalize(dFdx(-vViewPosition)),Y_=normalize(cross(normal,X_));normal=normalize(normal+(cut_.z>.5?1.:0.)*(X_*bend_.x+Y_*bend_.y));}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    // Against the sun every leaf is a small green window.
    if(cut_.z>.5&&cut_.z<1.5)reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.55,1.45,.55)*directionalLights[0].color*RECIPROCAL_PI*.85*max(0.,.10-dot(normal,directionalLights[0].direction));
    #endif`)}
 mat.customProgramCacheKey=()=>'vines'
 // What throws the shade: a hedge with holes.
 const shade=()=>{const q=rand(5),p:number[]=[];for(let i=0;i<26;i++){const x=-.6+1.2*q(),y=.62+1.15*q(),z=.34*(q()-.5),w=.10+.06*q(),d=.5*(q()-.5);p.push(x-w,y-w,z-d*w,x+w,y-w,z+d*w,x+w*.3,y+w,z+d*w,x-w,y-w,z-d*w,x+w*.3,y+w,z+d*w,x-w*.8,y+w*.7,z)}p.push(-.05,-.1,0,.05,-.1,0,.04,.65,0,-.05,-.1,0,.04,.65,0,-.04,.65,0);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
 const tones=made.tone.map(t=>new T.Color().setScalar(t))
 nearRows(root,mat,made.at,'Vines',low?[{g:form(.16),to:26},{g:form(.06),from:26,to:110}]:[{g:form(1),to:13},{g:form(.34),from:13,to:36},{g:form(.10),from:36,to:240}],{g:shade(),to:low?40:80,near:36},tones)
 nearRows(root,mat,made.heads,'Rose at the head of a row',[{g:form(1,true),to:low?12:34},{g:form(.35,true),from:low?12:34,to:low?50:110}])
 // Posts and wire, the first and the last of a row leaning away from it against the pull.
 const k=new Kit(),q=rand(612),grey:C=[.30,.27,.225],silver:C=[.40,.375,.33],wire:C=[.17,.165,.155]
 for(const row of made.posts)row.forEach((o,i)=>{const [x,y,z]=o.at,lean=o.end?(i?-.34:.34):0,h=1.72+.14*q(),top:P=[x+o.out[0]*lean,y+h,z+o.out[1]*lean];limb(k,[[x,y-.4,z],[x+o.out[0]*lean*.5,y+h*.5,z+o.out[1]*lean*.5],top],o.end?.062:.044,o.end?.055:.038,low?4:6,mix3(grey,silver,q()),.13,L.boards,true)
  if(o.end&&!low)k.beam([top[0],top[1]-.12,top[2]],[x+o.out[0]*(i?-1.2:1.2),y,z+o.out[1]*(i?-1.2:1.2)],.012,L.plain,wire)
  const next=row[i+1];if(next)for(const f of low?[.66]:[.66,1.10,1.52]){const [a,b,c]=next.at,e=next.end?(-.34):0;k.beam([x+o.out[0]*lean*f/1.7,y+f,z+o.out[1]*lean*f/1.7],[a+next.out[0]*e*f/1.7,b+f,c+next.out[1]*e*f/1.7],.009,L.plain,wire)}})
 const g=k.geometry();g.computeBoundingSphere();const e=new T.Mesh(g,houseMaterial(0));e.name='Posts of the vineyard';e.castShadow=e.receiveShadow=true;e.userData.far=low?130:260;root.add(e)
 // Under each row the earth is open: as pale as the road, full of small stones, with a ragged edge where the grass comes in.
 const p:number[]=[],u:number[]=[],idx:number[]=[];for(const row of made.posts)row.forEach((o,i)=>{const next=row[i+1];if(!next)return;const n=5;for(let j=0;j<=n;j++){const s=j/n,x=o.at[0]+(next.at[0]-o.at[0])*s,z=o.at[2]+(next.at[2]-o.at[2])*s,ox=o.out[1],oz=-o.out[0];for(const w of [-.78,0,.78]){const X=x+ox*w,Z=z+oz*w;p.push(X,r.height(X,-Z)+(w?.012:.055),Z);u.push(w/.78,Math.min(i+s,row.length-1-i-s)*3)}if(j){const c=p.length/3-3;for(const d of [0,1])idx.push(c+d-3,c+d,c+d-2,c+d-2,c+d,c+d+1)}}})
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));b.setAttribute('uv',new T.Float32BufferAttribute(u,2));b.setIndex(idx);b.computeBoundingSphere()
 const soil=new T.MeshLambertMaterial({side:T.DoubleSide,name:'Hoed earth'});soil.onBeforeCompile=s=>{s.vertexShader='varying vec2 edge_;varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nedge_=uv;at3=position;');s.fragmentShader='varying vec2 edge_;varying vec3 at3;'+noiseShader+s.fragmentShader.replace('#include <color_fragment>',`{vec2 q=at3.xz;float n1=noise(q*3.1),n2=noise(q*13.),px=length(fwidth(q));if(max(abs(edge_.x),1.-edge_.y)+.62*(n1-.5)+.30*(n2-.5)>.72)discard;
   vec2 c=floor(q*9.);float s_=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec3 col=vec3(.36,.285,.19)*(.62+.40*n1+.34*n2);col=mix(col,vec3(.50,.455,.375)*(.7+.5*n1),step(.76,s_)*smoothstep(.44,.2,length(fract(q*9.)-.5))*(1.-smoothstep(.02,.08,px)));diffuseColor.rgb=col;}`)};soil.customProgramCacheKey=()=>'hoed earth'
 const m=new T.Mesh(b,soil);m.name='Earth under the vines';m.receiveShadow=true;m.userData.far=low?60:170;root.add(m)
 const clear=clearOf(r);for(const [i,o] of (beside[r.c.land??'']??[]).entries()){raiseThings(root,r,o,90+i,clear,clock,low);for(const [,side,off] of o.line??[])dryWall(root,r,{...o,sides:[side as -1|1]},90+i,clear,low,off)}
 raiseYard(root,r)
}
