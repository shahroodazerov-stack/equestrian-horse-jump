// Wrought iron of 1900. Every member of the hall is a bar out of one list, so
// what the camera sees and what throws the shadow on the sand is the same iron.
import * as T from 'three'
import {angle,bay,cross,dome,groin,height,mouth,nave,outward,paired,rail,reach,ribs,ring,roofed,start,type P3} from './palais-form'

const {sin,cos,PI,hypot,abs,round,max,min}=Math
export type Bar={a:P3,b:P3,w:number,h:number,n?:P3,tone:number,own?:number}
const sub=(a:P3,b:P3):P3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a:P3,b:P3,k=1):P3=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const times=(a:P3,b:P3):P3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:P3):P3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
const mid=(a:P3,b:P3,t=.5):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// Along the bar, across it, and the way its height points.
export function frame(o:Bar):[P3,P3,P3]{const d=unit(sub(o.b,o.a)),q=o.n??(abs(d[1])>.99?[1,0,0]:[0,1,0]) as P3,s=unit(times(d,q));return [d,s,times(s,d)]}

export class Iron{
 bars:Bar[]=[]
 // The casting it comes from. No two left the foundry in quite one green.
 tone=.5
 own?:number
 bar(a:P3,b:P3,w:number,h:number,n?:P3){if(hypot(...sub(b,a))>.02)this.bars.push({a,b,w,h,n,tone:this.tone,own:this.own})}
 // A flat strip that follows points, for curls and leaves. face: the way its broad side looks.
 ribbon(p:P3[],w:number,t:number,face:P3){for(let i=1;i<p.length;i++)this.bar(p[i-1],p[i],w,t,unit(times(face,sub(p[i],p[i-1]))))}
 // Two rails of flange and web plate with riveted lattice between them.
 girder(o:P3[],i:P3[],q:{flange:number,plate:number,lace:number,skip?:(p:P3)=>boolean,plain?:boolean,n?:P3,single?:boolean}){
  const t=q.plate
  for(let k=1;k<o.length;k++){
   const A=o[k-1],B=o[k],C=i[k-1],D=i[k];if(q.skip?.(mid(mid(A,B),mid(C,D))))continue
   const u=unit(sub(C,A)),v=unit(sub(D,B)),deep=hypot(...sub(C,A))
   this.bar(A,B,q.flange,.07,q.n);this.bar(C,D,q.flange,.07,q.n)
   if(!q.plain){this.bar(add(A,u,t/2),add(B,v,t/2),.07,t,q.n);this.bar(add(C,u,-t/2),add(D,v,-t/2),.07,t,q.n)}
   if(deep<.2)continue
   const a=add(A,u,t*.8),b=add(B,v,t*.8),c=add(C,u,-t*.8),d=add(D,v,-t*.8)
   if(k%2||!q.single)this.bar(a,d,.05,q.lace,q.n);if(!(k%2)||!q.single)this.bar(c,b,.05,q.lace,q.n)
   this.bar(A,C,.10,q.lace*1.25,q.n)
  }
 }
}

// The iron of the roof shows its back to the sky, that of the great stair to the street. A face is
// left out if there is no place in the hall, up to fourteen metres over the sand and eight behind
// the far rail, from which an eye could look at it.
const away=(o:Bar,q:P3,e:number)=>{const n=[e*q[0],e*q[1],e*q[2]],one=(p:P3)=>abs(n[0])*37+max(0,n[1]*14)+(n[2]>0?80*n[2]:-50*n[2])-n[0]*p[0]-n[1]*p[1]-n[2]*p[2]<max(o.w,o.h)*-.5;return one(o.a)&&one(o.b)}
// Corner points of a bar for the display and the shadow alike.
export function forge(list:Bar[],low=false,hidden=false,strips=0):T.BufferGeometry{
 const n=list.length,P=new Float32Array(48*n),N=new Int8Array(64*n),U=new Float32Array(64*n),I=new Uint8Array(64*n),X=new Uint32Array(24*n);let v=0,x=0
 for(const o of list){
  const [d,s,u]=frame(o),len=hypot(o.b[0]-o.a[0],o.b[1]-o.a[1],o.b[2]-o.a[2]),seed=round(255*((o.tone*7.13+len*.317)%1))
  const c=new T.Color(o.own??0x5d745f);if(o.own===undefined){const t=o.tone-.5;c.r*=1+.14*t;c.g*=1+.10*t;c.b*=1-.10*t}
  const rgb=[c.r,c.g,c.b].map(q=>round(255*Math.sqrt(min(1,max(0,q)))))
  // On Performance a flat bar is its two broad faces, and so is a strip of the stair or of the roof, thirty metres off.
  const flat=(low?min(o.w,o.h)<.13:min(o.w,o.h)<strips)&&min(o.w,o.h)<.55*max(o.w,o.h),faces=[[s,u,1,o.w,o.h],[s,u,-1,o.w,o.h],[u,s,1,o.h,o.w],[u,s,-1,o.h,o.w]] as [P3,P3,number,number,number][]
  for(const [m,q,e,w,h] of flat?faces.filter(f=>(f[3]>f[4])):faces){
   if(hidden&&away(o,q,e))continue
   const k=v
   for(let c=0;c<4;c++){
    const i=c===1||c===2,j=c<2?-1:1,from=i?o.b:o.a
    for(let n=0;n<3;n++){P[3*v+n]=from[n]+m[n]*(j*w/2)+q[n]*(e*h/2);N[4*v+n]=round(127*e*q[n]);I[4*v+n]=rgb[n]}
    U[4*v]=i?len:0;U[4*v+1]=j*w/2;U[4*v+2]=w/2;U[4*v+3]=max(o.w,o.h);I[4*v+3]=seed;v++
   }
   // Anticlockwise seen from outside.
   const out=times(d,m),flip=(out[0]*q[0]+out[1]*q[1]+out[2]*q[2])*e<0
   X.set(flip?[k,k+2,k+1,k,k+3,k+2]:[k,k+1,k+2,k,k+2,k+3],x);x+=6
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(P.slice(0,3*v),3));g.setAttribute('normal',new T.BufferAttribute(N.slice(0,4*v),4,true));g.setAttribute('at',new T.BufferAttribute(U.slice(0,4*v),4));g.setAttribute('ink',new T.BufferAttribute(I.slice(0,4*v),4,true));g.setIndex(new T.BufferAttribute(X.slice(0,x),1))
 return g
}

// Oil paint in many coats: chipped along the edges down to red lead and to the
// coat before, dust on every level flange, heads of rivets in rows beside the
// edges. Near the eye they stand out, further off they only darken the seam.
let coat:T.MeshStandardMaterial|undefined
export function ironwork(){
 if(coat)return coat
 // Behind the far rail, as the shader counts it.
 const f=(o:number)=>(ring.far+o).toFixed(2),m=coat=new T.MeshStandardMaterial({roughness:.52,metalness:0});m.name='Painted iron';m.userData.kept=true
 m.onBeforeCompile=s=>{
  s.vertexShader=`attribute vec4 at,ink;varying vec4 vAt,vInk;varying vec3 vIn,vUp;\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vAt=at;vInk=vec4(ink.rgb*ink.rgb,ink.a);vIn=position;vUp=normal;`)
  s.fragmentShader=`varying vec4 vAt,vInk;varying vec3 vIn,vUp;
   float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
   vec2 bump_;float dust_,bare_,air_,stage_,gild_;\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    vec2 p=vec2(vAt.x+vInk.a*37.,vAt.y);float edge=vAt.z-abs(vAt.y),px=max(fwidth(vAt.x)+fwidth(vAt.y),1e-4),near=1.-smoothstep(.010,.034,px);
    diffuseColor.rgb*=vInk.rgb;
    // Brush marks, a coat that went on twice, soot of a hundred winters.
    float broad=ns(p*vec2(.23,1.7)+vInk.a*91.),fine=ns(p*vec2(3.1,11.)+7.);
    diffuseColor.rgb*=.80+.26*broad+.14*fine;
    float soot=ns(vIn.xz*.13+vIn.y*.21);diffuseColor.rgb*=mix(1.,.74,smoothstep(.45,.85,soot));
    // Rivets, a hand apart, in a row beside either edge.
    bump_=vec2(0.);float row=.062,step_=.21,size=.031;
    if(vAt.z>.075){
     vec2 q=vec2(mod(vAt.x,step_)-step_*.5,abs(vAt.y)-(vAt.z-row));float r=length(q)/size;
     float head=1.-smoothstep(.86,1.05,r);bump_=head*near*q/size*vec2(1.,sign(vAt.y))*.95;
     diffuseColor.rgb*=1.-near*.42*smoothstep(1.55,1.05,r)*(1.-head);diffuseColor.rgb*=1.+.16*head*near;
     float seam=1.-smoothstep(size,size*2.2,abs(q.y));diffuseColor.rgb*=1.-.20*seam*(1.-near);
     // Rust has run from one head in nine.
     float bad=step(.89,hs(vec2(floor(vAt.x/step_),vInk.a*50.+sign(vAt.y))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.075,.035),bad*near*.65*smoothstep(3.2,.9,r));
    }
    // Chips.
    float c=ns(p*21.)*.6+ns(p*57.)*.4,worn_=smoothstep(.030,.0,edge)*.26+.02;bare_=smoothstep(.80,.84,c+worn_)*near;
    vec3 under=mix(vec3(.27,.10,.055),vec3(.34,.36,.27),step(.5,ns(p*4.3)));diffuseColor.rgb=mix(diffuseColor.rgb,under,bare_);
    // Dust lies where a hand would.
    dust_=smoothstep(.35,.95,normalize(vUp).y)*(.55+.45*ns(vIn.xz*2.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.345,.30),dust_*.72);
    // Up in the vault every bar stands before the panes. An eye that is set for the sky sees it
    // nearly black, and only the flanges that look down at the sand keep their green.
    float high_=smoothstep(15.,27.,vIn.y);diffuseColor.rgb*=mix(1.,.50+.16*smoothstep(-.2,-.9,normalize(vUp).y),high_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.30*high_);
    // Low between wall and stand little of the sky is seen.
    air_=mix(.42,1.,smoothstep(3.,25.,vIn.y));
    // The great stair stands free before the end light. What leans forward gets most of
    // it, the undersides and the ribs behind the first row of columns little.
    stage_=smoothstep(${f(2)},${f(-2)},vIn.z)*smoothstep(24.,20.5,abs(vIn.x))*smoothstep(12.6,11.6,vIn.y);
    vec3 n_=normalize(vUp);float fore=smoothstep(${f(-14.5)},${f(-7.5)},vIn.z);
    air_=mix(air_,(.20+.62*fore)*(.62+.38*n_.y)*(.72+.28*smoothstep(0.,7.,vIn.y)),stage_);
    // Bronze paint of the stair: greener where hands never come, darker where the brush did not reach.
    float hand_=ns(p*vec2(.8,3.3)+vInk.a*53.)*.55+ns(vIn.xy*1.7+vIn.z)*.45;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.64,.62)+vec3(.0,.006,.003),.62*stage_*smoothstep(.46,.78,hand_));
    // Leaf on red bole. Sleeves and dusters have rubbed the edges through, here to the bole, there to
    // the iron; beside that the edge is burnished, and in the hollows the smoke of the lamps stays.
    gild_=stage_*step(vInk.g*1.12,vInk.r);
    if(gild_>.01){
     float lip_=1.-smoothstep(.0,.026,edge),rub_=ns(p*vec2(1.3,4.7)+3.)*.58+ns(p*vec2(8.7,21.)+vInk.a*19.)*.42,gone_=gild_*smoothstep(.70,.86,rub_*.70+lip_*.34),deep_=gild_*smoothstep(.88,1.0,rub_*.72+lip_*.36);
     diffuseColor.rgb*=1.+gild_*(.42*lip_-.10);diffuseColor.rgb*=mix(1.,.50,gild_*smoothstep(.15,-.75,n_.y));diffuseColor.rgb*=mix(1.,.72,gild_*smoothstep(.40,.75,ns(vIn.xy*.9+vIn.z*.7+5.)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.135,.044,.022),gone_*.82);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.060,.052),deep_);
     bare_=max(bare_,gone_);gild_*=1.-gone_;
    }
   }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(.46,.60,vInk.a),.34,gild_),.94,max(dust_,bare_));').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness+.60*gild_*(1.-.7*dust_);')
   .replace('#include <normal_fragment_maps>',`if(dot(bump_,bump_)>0.){vec3 a=normalize(dFdx(vViewPosition)*dFdy(vAt.y)-dFdy(vViewPosition)*dFdx(vAt.y)),b=normalize(cross(normal,a));float g=sign(dFdx(vAt.x)*dFdy(vAt.y)-dFdy(vAt.x)*dFdx(vAt.y));vec3 tx=-a*g;vec3 ty=cross(normal,tx);if(dot(-dFdx(vViewPosition),ty)*dFdx(vAt.y)+dot(-dFdy(vViewPosition),ty)*dFdy(vAt.y)<0.)ty=-ty;normal=normalize(normal+tx*bump_.x+ty*bump_.y);}`)
   .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=air_;reflectedLight.indirectSpecular*=air_;
   // Two floods on the rig are turned to it all week, warm, from the left of the ring.
   {vec3 n_=normalize(vUp);float key_=max(0.,dot(n_,normalize(vec3(-.42,.38,.82)))),fill_=max(0.,dot(n_,normalize(vec3(.75,.1,.5))));
    reflectedLight.directDiffuse+=stage_*diffuseColor.rgb*(vec3(.96,.81,.58)*key_*key_*.98+vec3(.20,.25,.32)*fill_*.55)*(.35+.65*smoothstep(${f(-14)},${f(-8)},vIn.z));}`)
   // Its gold is not given to the hundred metres of dust before it.
   .replace('#include <fog_fragment>',`vec3 near_=gl_FragColor.rgb;
   #include <fog_fragment>
   gl_FragColor.rgb=mix(gl_FragColor.rgb,near_,.75*stage_);`)
 }
 m.customProgramCacheKey=()=>'palais-iron-8'
 return m
}

// ---------------------------------------------------------------- the frame of the roof
const kept=new Map<boolean,Bar[]>()
// Ribs, purlins, the crossing and the dome. Nothing here depends on what stands in the hall.
export function roofIron(low=false):Bar[]{
 const was=kept.get(low);if(was)return was
 const k=new Iron(),gone=(m:number)=>(p:P3)=>roofed(p[0],p[1],p[2])<m
 // One rib from the stone at the foot of one wall to the other.
 const rib=(z:number,n:number,more:number,flange:number,plate:number,lace:number)=>{
  const o:P3[]=[],i:P3[]=[]
  const both=(a:number,y?:number)=>{const p=rail('outer',a),q=rail('inner',a,more*sin(a)**.5);o.push([p[0],y??p[1],z]);i.push([q[0],y??q[1],z])}
  const legs=low?2:4;for(let j=0;j<legs;j++)both(0,ribs.foot+(nave.spring-ribs.foot)*j/legs)
  for(let j=0;j<=n;j++)both(PI*j/n);for(let j=legs-1;j>=0;j--)both(PI,ribs.foot+(nave.spring-ribs.foot)*j/legs)
  k.girder(o,i,{flange,plate,lace,skip:gone(-1),plain:low});return [o,i]
 }
 // The slender ribs in between have no foot. They end where another roof begins: at the ring of the dome, at the groin of a side barrel.
 const light=(z:number)=>{
  const on=(a:number)=>{const [x,y]=rail('outer',a);return roofed(x,y,z)>-.75},m=low?160:480,a0=start*.72,at=(j:number)=>a0+(PI-2*a0)*j/m;let from=-1
  for(let j=0;j<=m+1;j++){const y=j<=m&&on(at(j));if(y&&from<0)from=j;if(y||from<0)continue
   const A=at(from),B=at(j-1),n=round((B-A)*(low?4:7));from=-1;if(n<1)continue
   const o:P3[]=[],i:P3[]=[];for(let q=0;q<=n;q++){const p=rail('outer',A+(B-A)*q/n);o.push([p[0],p[1],z]);i.push([p[0]*(1-1.25/ribs.outer[0]),p[1]-1.25*sin(A+(B-A)*q/n),z])}
   k.girder(o,i,{flange:.38,plate:.26,lace:.12,plain:low,single:true})}
 }
 const N=low?12:28,end=nave.length/2
 for(const [j,z] of paired.entries()){const great=abs(z)===cross.pier,e=great?1.15:.85,deep=great?2.2:0;let last:P3[]=[]
  for(const s of [-1,1]){k.tone=((j*5+s+3)*.137)%1;const [,i]=rib(z+s*e,N,deep,great?1.0:.64,great?.70:.46,great?.27:.18)
   // The pair is laced together underneath, where the rider sees it.
   if(s>0&&!low)for(let q=1;q<i.length;q++){k.bar(last[q-1],i[q],.10,.03);if(great)k.bar(i[q-1],last[q],.10,.03);k.bar(last[q],i[q],.13,.05)}else if(s>0)for(let q=2;q<i.length;q+=2)k.bar(last[q],i[q],.16,.06)
   last=i}}
 for(const s of [-1,1]){k.tone=.4+.2*s;rib(s*(end-5.7),N,0,.64,.46,.18);for(const j of [1,3]){k.tone=(j*.21+s*.1+1)%1;light(s*(cross.pier+j*bay))}}
 for(const j of [-2,-1,0,1,2]){k.tone=.5+.12*j;light(j*bay)}
 // Purlins along the nave, lattice again, each square to the glass.
 const every=low?4:2,pitch=nave.length/(low?20:40);for(let i=0;i<=nave.chords;i+=every){
  const a=angle(i/nave.chords),x=nave.half*cos(a),y=nave.spring+nave.rise*sin(a),[u,v]=outward(x,y),deep=i===0||i===nave.chords?1.5:.95,q=(d:number,z:number):P3=>[x-u*d,y-v*d,z];k.tone=(i*.173)%1
  // In lengths from one meeting of roofs to the next.
  const fine=low?180:560,at=(j:number)=>-end+2*end*j/fine;let from=-1
  for(let j=0;j<=fine+1;j++){const on=j<=fine&&roofed(x,y,at(j))>-.05;if(on&&from<0)from=j;if(on||from<0)continue
   const A=at(from),B=at(j-1),m=max(1,round((B-A)/pitch));from=-1;if(B-A<.5)continue
   const run=(d:number)=>Array.from({length:m+1},(_,s)=>q(d,A+(B-A)*s/m));k.girder(run(.16),run(deep),{flange:.26,plate:.12,lace:.09,plain:true,n:[u,v,0],single:true})}}
 // Slim bars carry the panes in between.
 for(let i=1;i<nave.chords;i+=2){const a=angle(i/nave.chords),x=nave.half*cos(a),y=nave.spring+nave.rise*sin(a),[u,v]=outward(x,y),m=low?10:34,on=(z:number)=>roofed(x,y,z)>-.1
  for(let j=0;j<m;j++){let A=-end+j*2*end/m,B=A+2*end/m;const from=on(A),to=on(B);if(!from&&!to)continue
   // The last piece is sawn off at the groin, wherever that falls.
   if(from!==to){let p=A,q=B;for(let h=0;h<7;h++){const t=(p+q)/2;if(on(t)===from)p=t;else q=t}if(from)B=p;else A=q}
   k.bar([x-u*.1,y-v*.1,A],[x-u*.1,y-v*.1,B],.09,.14,[u,v,0])}}
 // Rolled ribs, two in every bay, hold the glass itself.
 const thin=low?8:24,fields=Math.round(nave.length/bay);for(let j=0;j<fields;j++)for(const f of low?[.5]:[1/3,2/3]){const z=-end+(j+f)*2*end/fields;k.tone=(j*.31+f)%1;for(let i=0;i<thin;i++){const P=(q:number):P3=>{const a=angle(q/thin),x=nave.half*cos(a),y=nave.spring+nave.rise*sin(a),[u,v]=outward(x,y);return [x-u*.16,y-v*.16,z]},a=P(i),b=P(i+1);if(roofed((a[0]+b[0])/2,height((a[0]+b[0])/2),z)>-.3)k.bar(a,b,.10,.26)}}
 // Two dark gangways run along the crown to the dome. They give the nave its direction.
 for(const s of [-1,1])for(const e of [-1,1]){k.tone=.12;k.own=0x3c4d40;const m=low?7:15;for(const x of [3.6,5.2]){const o=Array.from({length:m+1},(_,j):P3=>[s*x,height(x)-.5,e*(dome.radius+1+(end-1-dome.radius)*j/m)]),i=o.map(([X,,Z]):P3=>[X,height(x)-2.7,Z]);k.girder(o,i,{flange:.24,plate:.22,lace:.10,plain:low})}
  for(let j=0;j<m;j++){const z=dome.radius+1+(end-1-dome.radius)*j/m,y=height(4.4)-2.68;k.bar([s*4.4,y,e*z],[s*4.4,y,e*(z+(end-1-dome.radius)/m)],1.5,.05)}k.own=undefined}
 // The side barrels: a groin where they meet the nave, an arch in the window, ribs between.
 const b0=Math.asin((nave.eave-nave.spring)/cross.radius)
 for(const s of [-1,1]){
  const n=low?13:28,V=(b:number):P3=>{const y=nave.spring+cross.radius*sin(b);return [s*reach(y),y,cross.radius*cos(b)]}
  const inn=(p:P3,d:number):P3=>{const [u,v]=outward(p[0],p[1]),w=unit([0,(p[1]-nave.spring),p[2]]),m=unit([u+w[0],v+w[1],w[2]]);return [p[0]-m[0]*d,p[1]-m[1]*d,p[2]-m[2]*d]}
  const g=Array.from({length:n+1},(_,i)=>V(b0+(PI-2*b0)*i/n));k.tone=.3;k.girder(g.map(p=>inn(p,.15)),g.map(p=>inn(p,2.1)),{flange:.7,plate:.46,lace:.18,plain:low})
  const arch=(x:number,r:number,d:number,m:number,from:number,f:number,skip?:(p:P3)=>boolean,w=false)=>{const at=(r:number)=>Array.from({length:m+1},(_,i):P3=>{const b=from+(PI-2*from)*i/m;return [s*x,nave.spring+r*sin(b),r*cos(b)]});k.girder(at(r),at(r-d),{flange:f,plate:.3,lace:.13,plain:low||w,skip,single:w})}
  k.tone=.62;arch(cross.plane-.9,cross.radius-.2,2.2,low?18:40,0,.8);if(!low){k.tone=.7;arch(cross.plane-3.1,cross.radius-.2,1.3,30,b0,.4)}
  for(const x of [cross.plane-7.8,cross.plane-13])arch(x,cross.radius-.15,.9,low?10:22,Math.asin((height(x)-nave.spring)/cross.radius)-.02,.24,undefined,true)
  for(let i=1;i<14;i++){const b=b0+(PI-2*b0)*i/14,y=nave.spring+(cross.radius-.2)*sin(b),z=(cross.radius-.2)*cos(b);k.bar([s*reach(y),y,z],[s*cross.plane,y,z],.14,i%2?.16:.42,[0,sin(b),cos(b)])}
  // Mullions of the window, tall and few.
  for(let i=-5;i<=5;i++){const z=i*4.05,h=nave.spring+Math.sqrt(max(0,(cross.radius-2)**2-z*z));k.tone=.5+.05*i;k.bar([s*(cross.plane-.35),nave.spring-.4,z],[s*(cross.plane-.35),h,z],.16,.42);if(i%5===0&&!low)k.bar([s*(cross.plane-.62),nave.spring-.4,z],[s*(cross.plane-.62),h,z],.42,.07)}
  for(const [y,h] of [[14.2,.16],[19.4,.5],[24.6,.16],[29.8,.16]])k.bar([s*(cross.plane-.35),y,-mouth(y)+2],[s*(cross.plane-.35),y,mouth(y)-2],.3,h)
 }
 // Eight girders lean from the great piers and from the crowns of the side barrels to
 // the ring of the dome. Between them the crossing reads as one great star.
 for(const s of [-1,1])for(const [x0,z0,q] of [[34,cross.pier-1.2,.76],[34,1.2-cross.pier,-.76],[groin-.8,0,0]]){const n=low?6:13,R=dome.radius-.4,x1=R*cos(q),z1=R*sin(q),P=(t:number,d:number):P3=>{const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t+(q?Math.sign(q)*2.2*sin(PI*t):0),y=height(x),[u,v]=outward(x,y);return [s*(x-u*d),y-v*d,z]},o=Array.from({length:n+1},(_,i)=>P(i/n,.35)),e=Array.from({length:n+1},(_,i)=>P(i/n,2.0+.9*sin(PI*i/n)));k.tone=(q+1.2)*.4;k.girder(o,e,{flange:q?.7:.5,plate:.44,lace:.17,plain:low})}
 // The crown of the crossing: a lattice ring as deep as a house, hung from the ribs, and the dome on top.
 {
  const n=low?24:48,R=dome.radius,at=(r:number,y:number)=>(_:unknown,i:number):P3=>[r*cos(2*PI*i/n),y,r*sin(2*PI*i/n)],ring=(r:number,y:number)=>Array.from({length:n+1},at(r,y)),y0=height(0)-3.9
  k.tone=.25;k.girder(ring(R-.2,y0+2.7),ring(R-.2,y0),{flange:.6,plate:.4,lace:.14,plain:low});k.girder(ring(R-1.7,y0+2.7),ring(R-1.7,y0),{flange:.4,plate:.3,lace:.12,plain:true,single:true})
  for(let i=0;i<n;i++){const [a,b]=[ring(R-.2,y0),ring(R-1.7,y0)];k.bar(a[i],b[i],.14,.10);if(!low)k.bar(a[i],b[i+1],.09,.05)}
  // Upstand from the back of the nave to the foot of the dome.
  const foot=(i:number):P3=>{const [x,,z]=ring(R,0)[i];return [x,height(x)-.2,z]},E=1.36,shell=(a:number,t:number,d=0):P3=>{const e=t*E;return [(R-d)*cos(e)*cos(a),dome.spring+(dome.height-d)*sin(e),(R-d)*cos(e)*sin(a)]}
  const rows=low?3:9;for(let i=0;i<24;i++){const a=2*PI*i/24,f=foot(i*n/24),top=shell(a,0),l=Array.from({length:rows+1},(_,j)=>shell(a,j/rows,.1)),m=Array.from({length:rows+1},(_,j)=>shell(a,j/rows,.1+.95*(1-.55*j/rows)));k.tone=(i*.29)%1;k.bar(f,top,.3,.36);k.girder(l,m,{flange:.22,plate:.14,lace:.08,plain:true,single:true})}
  for(let j=0;j<=rows;j++){const m=low?16:48;for(let i=0;i<m;i++)k.bar(shell(2*PI*i/m,j/rows,.1),shell(2*PI*(i+1)/m,j/rows,.1),j%3?.10:.26,j%3?.14:.34)}
  for(let i=0;i<n;i++){const o=ring(R,0);k.bar([o[i][0],dome.spring,o[i][2]],[o[i+1][0],dome.spring,o[i+1][2]],.5,.6);k.bar(foot(i),foot((i+1)%n),.4,.5)}
  const r=hypot(shell(0,1)[0],shell(0,1)[2]),Y=shell(0,1)[1];for(let i=0;i<12;i++){const q=(j:number,y:number,m=1):P3=>[r*m*cos(j*PI/6),y,r*m*sin(j*PI/6)];k.bar(q(i,Y),q(i,Y+3),.2,.2);k.bar(q(i,Y+3),q(i+1,Y+3),.3,.3);k.bar(q(i,Y),q(i+1,Y),.3,.4);k.bar(q(i,Y+3),[0,Y+5,0],.14,.14)}
 }
 // All of it was drawn round the crossing.
 const to=(p:P3):P3=>[p[0],p[1],p[2]+nave.z],all=k.bars.map(o=>({...o,a:to(o.a),b:to(o.b)}));kept.set(low,all);return all
}

// Two or three meshes along the nave, so that what lies behind the camera is not drawn.
export function hang(root:T.Object3D,bars:Bar[],name:string,cuts=[nave.z-cross.pier,nave.z+cross.pier],low=false){
 const lots:Bar[][]=Array.from({length:cuts.length+1},()=>[]);for(const o of bars){const z=(o.a[2]+o.b[2])/2;let i=0;while(i<cuts.length&&z>cuts[i])i++;lots[i].push(o)}
 for(const l of lots)if(l.length){const g=forge(l,low,name==='Vault iron'||name==='Stair iron',name==='Stair iron'?.052:name==='Vault iron'?.075:0),m=new T.Mesh(g,ironwork());m.name=name;m.castShadow=false;m.receiveShadow=true;root.add(m)}
}
