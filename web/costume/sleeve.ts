// The sleeves one looks down on from the saddle. The coat of the rider was made for eyes that
// stand ten metres away; the lens before his face sees its cuffs from sixty centimetres. For that
// one picture they are changed for these: cloth that found its folds itself (sleeve.py), in two
// states, elbow bent and arm reaching forward, with a turned hem, a slit and three buttons.
import * as T from 'three'
import {layer,weaves} from '../cloth'
import {bumpOf} from './fabrics'
import {dress} from './leather'

export type Folds={round:number,along:number,long:number,fore:number,states:{at:Float32Array,to:Float32Array,light:Float32Array}[]}
export function readFolds(b:ArrayBuffer):Folds{
 const [round,along,count]=new Uint32Array(b,0,4),[size,long,fore]=new Float32Array(b,16,4),n=round*along;let from=32
 const states=Array.from({length:count},()=>{
  const p=new Int16Array(b,from,3*n);from+=6*n;const q=new Int8Array(b,from,4*n);from+=4*n
  return {at:Float32Array.from(p,v=>v/32767*size),to:Float32Array.from({length:3*n},(_,i)=>q[(i/3|0)*4+i%3]/127),light:Float32Array.from({length:n},(_,i)=>(q[4*i+3]/127+1)/2)}
 })
 return {round,along,long,fore,states}
}
// Where the hem lies up the arm from the wrist: a finger's breadth of shirt looks out of it.
const HEM=.021,SLIT=.080,FIRST=.024,APART=.0165,STUD=.0072 // metres: slit, first button, from one to the next, half a button
// The cloth ends a hand's breadth above the elbow. Where the arm reaches far forward, at a pat on the neck or at a landing with
// reduced motion, that end came into the picture as an open tube. So above the elbow it goes on to the shoulder, and from there
// behind the lens and down: metres back and down.
const ON=[.42,.30],END=.436
const SEAM=.84 // the seam behind, on which the buttons sit, in turns round the arm from above over the body side
const made=new WeakMap<Folds,Map<string,T.BufferGeometry>>()
// The cloth in both states, the hem turned in, and the buttons on the cloth.
function cut(f:Folds,low:boolean,buttons:boolean){
 const kept=made.get(f)??made.set(f,new Map()).get(f)!,key=+low+','+buttons,had=kept.get(key);if(had)return had
 const step=low?2:1,cols=Math.floor(f.round/step),rows=Math.floor((f.along-1)/step)+1,out:number[][]=[[],[],[],[]],uv:number[]=[],tint:number[]=[],index:number[]=[];let n=0
 const p=new T.Vector3(),q=new T.Vector3(),put=(s:number,x:number,y:number,z:number,d:T.Vector3)=>{out[s*2].push(x,y,z);out[s*2+1].push(d.x,d.y,d.z)}
 const girth=.225,read=(s:number,i:number,j:number)=>{const k=3*(i*f.round+j%f.round),{at,to}=f.states[s];p.set(at[k],at[k+1],at[k+2]);q.set(to[k],to[k+1],to[k+2])}
 // kind of a ring: 0 the outside, 1 and 2 the hem that is turned in, dark further up.
 const ring=(i:number,kind:number)=>{for(let j=0;j<=cols;j++){
  const c=j*step
  for(let s=0;s<2;s++){read(s,i,c);const r=Math.hypot(p.y,p.z),k=kind?1-[0,.0019,.0032][kind]/r:1;put(s,p.x+[0,.0004,.016][kind],p.y*k,p.z*k,kind?q.set(kind===1?-.9:0,-p.y/r*.5,-p.z/r*.5).normalize():q)}
  uv.push(j/cols*girth,kind===2?-.016:kind?-.002:i/(f.along-1)*f.long);tint.push(0,(f.states[1].light[i*f.round+c%f.round]),kind===2?.12:f.states[0].light[i*f.round+c%f.round],0);n++}}
 ring(0,2);ring(0,1);for(let i=0;i<rows;i++)ring(i*step,0)
 for(let i=0;i<rows+1;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;index.push(a,a+1,b,a+1,b+1,b)}
 if(buttons)for(let b=0;b<3;b++){
  const i=Math.round((FIRST+b*APART)/f.long*(f.along-1)),j=Math.round((SEAM-.028)*f.round),from=n,spokes=low?8:18,rings=[[0,.0021],[.62,.0019],[.80,.0027],[.96,.0024],[1,.0014],[.94,-.0006]]
  const frame=[0,1].map(s=>{read(s,i,j);const y=q.clone(),x=new T.Vector3(1,0,0).addScaledVector(y,-y.x).normalize();return {o:p.clone(),x,y,z:new T.Vector3().crossVectors(x,y)}})
  rings.forEach(([r,h],k)=>{for(let a=0;a<=spokes;a++){
   const w=a/spokes*2*Math.PI,c=Math.cos(w),d=Math.sin(w),out_=[0,0,-.5,.45,1.6,3][k]
   for(let s=0;s<2;s++){const {o,x,y,z}=frame[s];p.copy(o).addScaledVector(x,c*r*STUD).addScaledVector(z,d*r*STUD).addScaledVector(y,h);q.copy(y).addScaledVector(x,c*out_).addScaledVector(z,d*out_).normalize();put(s,p.x,p.y,p.z,q)}
   uv.push(c*r,d*r);tint.push(1,.9,k>4?.3:.9,0);n++
  }})
  for(let k=0;k<rings.length-1;k++)for(let a=0;a<spokes;a++){const u=from+k*(spokes+1)+a,v=u+spokes+1;index.push(u,u+1,v,u+1,v+1,v)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out[0],3));g.setAttribute('normal',new T.Float32BufferAttribute(out[1],3));g.setAttribute('reaching',new T.Float32BufferAttribute(out[2],3));g.setAttribute('reachingTo',new T.Float32BufferAttribute(out[3],3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(tint,4));g.setIndex(index);kept.set(key,g);return g
}
export type SleeveLook={tone:T.Color,cloth:'wool'|'silk',pipe?:T.Color,stud?:readonly [number,number,number,number,number]}
function cloth({tone,cloth,pipe,stud=[.60,.43,.17,.30,1]}:SleeveLook,reach:{value:number},on:{value:T.Vector4}){
 const silk=cloth==='silk',pale=tone.clone().lerp(new T.Color(1,1,1),.25)
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:silk?.46:.80,sheen:silk?.30:.12,sheenRoughness:silk?.32:.55,sheenColor:pale,side:T.DoubleSide,specularIntensity:silk?.8:.55})
 dress(m,'sleeve-'+cloth,{weaves_:weaves,dye:{value:tone},pipe:{value:pipe??tone},piped:{value:pipe?1:0},stud:{value:new T.Vector4(...stud.slice(0,4) as [number,number,number,number])},studMetal:{value:stud[4]},strain_:{value:new T.Vector4()},stood_:{value:new T.Vector3()},arms_:{value:new T.Vector2()}},`
  uniform vec3 dye,pipe;uniform vec4 stud,strain_;uniform vec3 stood_;uniform vec2 arms_;uniform float piped,studMetal;vec3 tl_;float relief_,rub_,knot_,near_;
 `+bumpOf,`
  knot_=step(.5,trim.r);rub_=0.;relief_=0.;near_=exp(-length(fwidth(at))*560.);
  if(knot_>.5){
   // Buttons: a rim and a horseshoe struck in metal, or four holes with thread in them.
   float r_=length(at),p_=max(fwidth(at.x),1e-4),in_=step(r_,.80),a_=atan(at.x,at.y);diffuseColor.rgb=stud.rgb;tl_=vec3(.5);
   if(studMetal>.5){float shoe=smoothstep(.10+p_,.10-p_,abs(length(at*vec2(1.12,1.))-.42))*step(abs(a_),2.55);diffuseColor.rgb*=1.-.42*in_*shoe-.45*smoothstep(.05+p_,.0,abs(r_-.72));}
   else{vec2 h_=abs(at)-.19;diffuseColor.rgb*=1.-.8*in_*smoothstep(.10+p_,.10-p_,length(h_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.085,.08),in_*smoothstep(.055+p_,.055-p_,abs(abs(at.y)-.19))*step(abs(at.x),.20));}
  }else{
   float up=at.y,round_=at.x/.225,px_=max(length(fwidth(at)),1e-5);
   tl_=woven(${layer(silk?'linen':'wool')},at*${silk?'19.':'23.'}).rgb;
   float back_=(round_-${SEAM})*.225,front_=(round_-.30)*.225,row_=0.,seam_=min(abs(back_+.004*sin(up*31.)),abs(front_));
   // Two seams, the slit behind with one side over the other, and a row of stitches round the hem.
   float slit_=${silk?'0.':`step(up,${SLIT})`},lap_=slit_*smoothstep(-.0006,.0003,-back_)*smoothstep(-.030,-.004,back_),line_=smoothstep(.0011+px_,.0002,seam_)*min(1.,.0016/px_);
   float sew_=min(abs(up-${silk?'.021':'.0075'}),mix(1.,abs(back_+.0052),slit_)),on_=smoothstep(.00045+px_*.6,.00008,sew_)*min(1.,.0011/px_),way_=abs(up-${silk?'.021':'.0075'})<sew_+1e-5?at.x:up,stitch_=on_*mix(smoothstep(.40,.28,abs(fract(way_/.0029)-.5)),.6,smoothstep(.0005,.0013,px_));
   float broad=nn(vec3(at*vec2(26.,17.),2.))-.5,fine=nn(vec3(at*vec2(210.,150.),5.))-.5,un=nn(vec3(at*vec2(38.,24.),7.));
   // Small creases that the cloth of a morning's wear keeps, besides the folds it has now.
   float c1=folds(at.y/.0125+at.x*22.+2.6*un),c2=folds(at.y/.017-at.x*31.+2.2*un+.4),worn_=smoothstep(.015,.06,up);
   float set_=(.00042*c1*smoothstep(.45,.75,un)+.00034*c2*smoothstep(.55,.25,un))*worn_;
   rub_=smoothstep(.72,1.,trim.b)*.5;
   ${silk?'float rib_=step(up,.019);relief_+=rib_*.0006*(.5+.5*sin(at.x*1500.))*near_;':''}
   relief_+=set_+.0010*lap_-.0010*line_-.0006*exp(-seam_*seam_/.00002)-.0004*on_+.0003*stitch_;
   diffuseColor.rgb=dye*(1.+.50*(tl_.b-.5)+.12*broad+.10*fine*near_)*(1.-.34*line_)*(1.-.16*on_*(1.-stitch_))*(1.+.12*stitch_)*(1.-.55*slit_*smoothstep(.0016+px_,.0,abs(back_)));
   diffuseColor.rgb+=.012*dot(dye,vec3(.3,.6,.1))*rub_;
   float cord_=piped*smoothstep(.0032+px_,.0028,up)*step(-.004,up);diffuseColor.rgb=mix(diffuseColor.rgb,pipe*(1.+.3*(tl_.b-.5)),cord_);relief_+=.0009*cord_;
   if(up<-.006)diffuseColor.rgb*=.4;
  }
 `,'if(knot_>.5)roughnessFactor=stud.a;else roughnessFactor+=.12*(tl_.b-.5)-.06*rub_;','if(knot_>.5)metalnessFactor=studMetal;else{normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl_.xy*2.-1.)*.42*near_);}')
 const sewn=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
  sewn(s,r);s.uniforms.reach_=reach;s.uniforms.on_=on
  s.vertexShader='attribute vec3 reaching,reachingTo;uniform float reach_;uniform vec4 on_;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=normalize(mix(objectNormal,reachingTo,reach_));')
   .replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed=mix(position,reaching,reach_);{float up_=clamp((transformed.x-on_.w)/(${END}-on_.w),0.,1.);transformed+=on_.xyz*up_*up_;}`)
   // How much light a place gets goes with the state, too.
   .replace('trim=color;','trim=color;if(color.r<.5&&color.b>.121)trim.b=mix(color.b,color.g,reach_);')
 }
 return m
}
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),U=new T.Vector3(),back=new T.Matrix4()
export type Sleeves=ReturnType<typeof sleeves>
export function sleeves(folds:Folds,look:SleeveLook,low:boolean,fore:number){
 const root=new T.Group();root.name='Saddle sleeves';root.visible=false
 const wide=.93+1.5*Math.max(-.02,fore-.231),long=fore/folds.fore
 const pair=[0,1].map(i=>{
  const reach={value:0},on={value:new T.Vector4(0,0,0,folds.fore)},m=new T.Mesh(cut(folds,low,look.cloth==='wool'),cloth(look,reach,on));m.name='Saddle sleeve';m.matrixAutoUpdate=false;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;root.add(m)
  m.userData.on=on.value;return {m,reach,on:on.value,side:i?1:-1}
 })
 return {
  root,
  // From the wrist along the forearm. It turns with the arm and half with the hand.
  lay(i:number,wrist:T.Vector3,elbow:T.Vector3,shoulder:T.Vector3,hand:T.Quaternion){
   const {m,reach,on,side}=pair[i];X.subVectors(elbow,wrist).normalize();U.subVectors(shoulder,elbow).normalize()
   reach.value=T.MathUtils.smoothstep(X.dot(U),.05,.80)
   Y.set(0,1,0).applyQuaternion(hand).addScaledVector(U,.7);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y).multiplyScalar(side)
   m.matrix.makeBasis(X.multiplyScalar(long),Y.multiplyScalar(wide),Z.multiplyScalar(wide)).setPosition(U.copy(X).multiplyScalar(HEM/long).add(wrist));m.matrixWorldNeedsUpdate=true
   U.copy(shoulder);U.x-=ON[0];U.y-=ON[1];U.applyMatrix4(back.copy(m.matrix).invert());on.set(U.x-END,U.y,U.z,on.w)
  }
 }
}
