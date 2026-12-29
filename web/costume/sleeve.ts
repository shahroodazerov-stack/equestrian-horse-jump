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
// Under a jersey there is no shirt: its cuff ends at the glove.
const HEM=.021,KNIT=-.004,SLIT=.080,FIRST=.024,APART=.0165,STUD=.0072 // metres: slit, first button, from one to the next, half a button
const SEAM=.84 // the seam behind, on which the buttons sit, in turns round the arm from above over the body side
// The cloth was laid straight. It bends round the elbow over this many metres to either side, and beyond
// what was laid it goes on to the shoulder and closes over it: no lens can look into an open end.
const LAID=.44,CROOK=.056,ENDS=.54,ON=6,ROUND=5,OVER=.052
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
 // The upper arm, a little wider towards the shoulder, and half a ball at the end.
 const top=(rows-1)*step,on=low?3:ON,ball=low?3:ROUND
 for(let k=1;k<=on+ball;k++){
  const u=Math.min(1,k/on),turn=Math.max(0,k-on)/ball*Math.PI/2,x=f.long+(ENDS-f.long)*u+OVER*Math.sin(turn),wide=(1+.17*u)*Math.max(.02,Math.cos(turn))
  for(let j=0;j<=cols;j++){
   const c=j*step
   for(let s=0;s<2;s++){read(s,top,c);const r=Math.hypot(p.y,p.z);put(s,x,p.y*wide,p.z*wide,q.set(Math.sin(turn)-.05*Math.cos(turn),p.y/r*Math.cos(turn),p.z/r*Math.cos(turn)).normalize())}
   uv.push(j/cols*girth,x);tint.push(0,f.states[1].light[top*f.round+c%f.round],f.states[0].light[top*f.round+c%f.round],0);n++
  }
 }
 for(let i=0;i<rows+1+on+ball;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;index.push(a,a+1,b,a+1,b+1,b)}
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
// 'knit' is the jersey for the country: ribbed cuffs and a hoop round the upper arm in a second colour (country.ts).
export type SleeveLook={tone:T.Color,cloth:'wool'|'silk'|'knit',second?:T.Color,pipe?:T.Color,stud?:readonly [number,number,number,number,number]}
type Bend={reach:{value:number},elbow:{value:T.Vector3},upper:{value:T.Vector3}}
function cloth({tone,cloth,second,pipe,stud=[.60,.43,.17,.30,1]}:SleeveLook,{reach,elbow,upper}:Bend){
 const knit=cloth==='knit',silk=cloth!=='wool',cuff=knit?.030:.019,pale=tone.clone().lerp(new T.Color(1,1,1),.25)
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:knit?.86:silk?.46:.80,sheen:silk&&!knit?.30:.12,sheenRoughness:silk&&!knit?.32:.55,sheenColor:pale,side:T.DoubleSide,specularIntensity:silk&&!knit?.6:.3})
 dress(m,'sleeve-'+cloth,{weaves_:weaves,dye:{value:tone},pipe:{value:pipe??second??tone},piped:{value:pipe?1:0},stud:{value:new T.Vector4(...stud.slice(0,4) as [number,number,number,number])},studMetal:{value:stud[4]},strain_:{value:new T.Vector4()},stood_:{value:new T.Vector3()},arms_:{value:new T.Vector2()}},`
  uniform vec3 dye,pipe${knit?',elbow_':''};uniform vec4 stud,strain_;uniform vec3 stood_;uniform vec2 arms_;uniform float piped,studMetal;vec3 tl_;float relief_,rub_,knot_,near_;
 `+bumpOf,`
  knot_=step(.5,trim.r);rub_=0.;relief_=0.;near_=exp(-length(fwidth(at))*560.);
  if(knot_>.5){
   // Buttons: a rim and a horseshoe struck in metal, or four holes with thread in them.
   float r_=length(at),p_=max(fwidth(at.x),1e-4),in_=step(r_,.80),a_=atan(at.x,at.y);diffuseColor.rgb=stud.rgb;tl_=vec3(.5);
   if(studMetal>.5){float shoe=smoothstep(.10+p_,.10-p_,abs(length(at*vec2(1.12,1.))-.42))*step(abs(a_),2.55);diffuseColor.rgb*=1.-.42*in_*shoe-.45*smoothstep(.05+p_,.0,abs(r_-.72));}
   else{vec2 h_=abs(at)-.19;diffuseColor.rgb*=1.-.8*in_*smoothstep(.10+p_,.10-p_,length(h_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.085,.08),in_*smoothstep(.055+p_,.055-p_,abs(abs(at.y)-.19))*step(abs(at.x),.20));}
  }else{
   float up=at.y,round_=at.x/.225,px_=max(length(fwidth(at)),1e-5);
   tl_=woven(${layer(knit?'knit':silk?'linen':'wool')},at*${silk?'19.':'23.'}).rgb;
   float back_=(round_-${SEAM})*.225,front_=(round_-.30)*.225,row_=0.,seam_=min(abs(back_+.004*sin(up*31.)),abs(front_));
   // Two seams, the slit behind with one side over the other, and a row of stitches round the hem.
   float slit_=${silk?'0.':`step(up,${SLIT})`},lap_=slit_*smoothstep(-.0006,.0003,-back_)*smoothstep(-.030,-.004,back_),line_=smoothstep(.0011+px_,.0002,seam_)*min(1.,.0016/px_);
   float sew_=min(abs(up-${silk?(cuff+.002).toFixed(4):'.0075'}),mix(1.,abs(back_+.0052),slit_)),on_=smoothstep(.00045+px_*.6,.00008,sew_)*min(1.,.0011/px_),way_=abs(up-${silk?(cuff+.002).toFixed(4):'.0075'})<sew_+1e-5?at.x:up,stitch_=on_*mix(smoothstep(.40,.28,abs(fract(way_/.0029)-.5)),.6,smoothstep(.0005,.0013,px_));
   float broad=nn(vec3(at*vec2(26.,17.),2.))-.5,fine=.6*nn(vec3(at*vec2(210.,150.),5.))+.4*nn(vec3(at*vec2(520.,430.),9.))-.5,un=nn(vec3(at*vec2(38.,24.),7.));
   // Creases that the cloth keeps, few and none like the next: some over the cuff, most in the crook of the
   // elbow, next to none between. In even rows they made a hose of the arm.
   vec2 way2_=at+.014*(vec2(nn(vec3(at*27.,1.)),nn(vec3(at*27.,8.)))-.5);
   float c1=nn(vec3(way2_*vec2(15.,41.),3.))*2.-1.,c2=nn(vec3(mat2(.86,.5,-.5,.86)*way2_*vec2(17.,46.),6.))*2.-1.;
   float bent_=smoothstep(.13,.21,up),cuff_=smoothstep(.022,.034,up)*smoothstep(.085,.05,up),worn_=.10+.90*max(bent_,.55*cuff_);
   float set_=(.00055*exp(-c1*c1*26.)*smoothstep(.40,.72,un)+.00048*exp(-c2*c2*26.)*smoothstep(.60,.30,un))*worn_;
   rub_=smoothstep(.72,1.,trim.b)*.5;
   ${silk?`float rib_=smoothstep(${cuff}+px_,${cuff}-px_,up),ribs_=.5+.5*sin(at.x*${knit?'1920.':'1500.'});relief_+=rib_*.0006*ribs_*near_;`:''}
   relief_+=set_+.0010*lap_-.0010*line_-.0006*exp(-seam_*seam_/.00002)-.0004*on_+.0003*stitch_;
   vec3 dyed_=dye;
   ${knit?`// Knitted in: the second colour, on the cuff and in three hoops that go round behind the elbow.
   float at_=up-elbow_.x-.075,hoop_=max(smoothstep(.0205+px_*.5,.0205-px_*.5,abs(at_)),smoothstep(.0030+px_*.5,.0030-px_*.5,abs(abs(at_)-.0315)));dyed_=mix(dye,pipe,max(rib_,hoop_))*(1.-.24*rib_*(1.-ribs_)*near_);`:''}
   diffuseColor.rgb=dyed_*(1.+.50*(tl_.b-.5)+.12*broad+.20*fine*near_)*(1.-.34*line_)*(1.-.16*on_*(1.-stitch_))*(1.+.12*stitch_)*(1.-.55*slit_*smoothstep(.0016+px_,.0,abs(back_)));
   diffuseColor.rgb+=.012*dot(dye,vec3(.3,.6,.1))*rub_;
   float cord_=piped*smoothstep(.0032+px_,.0028,up)*step(-.004,up);diffuseColor.rgb=mix(diffuseColor.rgb,pipe*(1.+.3*(tl_.b-.5)),cord_);relief_+=.0009*cord_;
   if(up<-.006)diffuseColor.rgb*=.4;
  }
 `,'if(knot_>.5)roughnessFactor=stud.a;else roughnessFactor+=.12*(tl_.b-.5)-.06*rub_;','if(knot_>.5)metalnessFactor=studMetal;else{normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl_.xy*2.-1.)*.42*near_);}')
 const sewn=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
  sewn(s,r);s.uniforms.reach_=reach;s.uniforms.elbow_=elbow;s.uniforms.upper_=upper
  s.vertexShader='attribute vec3 reaching,reachingTo;uniform float reach_;uniform vec3 elbow_,upper_;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    objectNormal=normalize(mix(objectNormal,reachingTo,reach_));
    vec3 lies_=mix(position,reaching,reach_);
    {
     // Along the forearm, round the elbow, along the upper arm. What was not laid is as long as this arm needs.
     float far_=length(upper_),s_=lies_.x-elbow_.x,laid_=${LAID}-elbow_.x;vec3 to_=upper_/far_;
     if(s_>laid_)s_=laid_+min((s_-laid_)/${(ENDS-LAID).toFixed(3)},1.)*max(.02,far_-laid_)+max(0.,lies_.x-${ENDS});
     float u_=clamp((s_+${CROOK})/${2*CROOK},0.,1.);
     vec3 on_=s_<-${CROOK}?vec3(lies_.x,elbow_.yz*smoothstep(-.20,0.,s_)):s_>${CROOK}?elbow_+to_*s_:elbow_+${CROOK}*(to_*u_*u_-vec3((1.-u_)*(1.-u_),0.,0.));
     vec3 way_=normalize(mix(vec3(1.,0.,0.),to_,u_)),axis_=vec3(0.,-way_.z,way_.y),v_=vec3(0.,lies_.yz);
     // The turn that takes the forearm into the way of this place.
     #define TURNED(a) (way_.x*(a)+cross(axis_,a)+axis_*(dot(axis_,a)/(1.+way_.x)))
     lies_=on_+TURNED(v_);objectNormal=TURNED(objectNormal);
    }`)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=lies_;')
   // How much light a place gets goes with the state, too.
   .replace('trim=color;','trim=color;if(color.r<.5&&color.b>.121)trim.b=mix(color.b,color.g,reach_);')
 }
 return m
}
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),U=new T.Vector3(),P=new T.Vector3(),back=new T.Matrix4(),lens=new T.Matrix4()
// The lens sits a hand's breadth behind his eyes, so his shoulders would stand in the picture, and
// trunk and head are left out of it. So for the lens the upper arm goes past it: `behind` metres
// behind the glass, `below` it and `beside` it. Wherever the lens is taken, no end of an arm is seen.
export const past={behind:.10,below:.27,beside:.21}
export type Sleeves=ReturnType<typeof sleeves>
export function sleeves(folds:Folds,look:SleeveLook,low:boolean,fore:number){
 const hem=look.cloth==='knit'?KNIT:HEM,root=new T.Group();root.name='Saddle sleeves';root.visible=false
 const wide=.93+1.5*Math.max(-.02,fore-.231),long=fore/folds.fore
 const pair=[0,1].map(i=>{
  const reach={value:0},elbow={value:new T.Vector3(folds.fore,0,0)},upper={value:new T.Vector3(.3,0,0)},m=new T.Mesh(cut(folds,low,look.cloth==='wool'),cloth(look,{reach,elbow,upper}));m.name='Saddle sleeve';m.geometry.userData.held=true;m.matrixAutoUpdate=false;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;root.add(m)
  const side=i?1:-1,own=new T.Vector3()
  m.onBeforeRender=(_r,_s,camera)=>{
   lens.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld);P.copy(own).add(elbow.value).applyMatrix4(lens)
   P.set(side*Math.max(side*P.x,past.beside),Math.min(P.y,-past.below),Math.max(P.z,past.behind))
   upper.value.copy(P.applyMatrix4(back.copy(lens).invert())).sub(elbow.value)
  }
  return {m,reach,elbow,upper,own,side}
 })
 return {
  root,hem,
  // The left sleeve as it lies: from the hem along to the elbow, and up. Its points `up` metres from the hem, for what is worn over it.
  // The frame of the left one is a mirror, and is turned round here.
  frame(out:T.Matrix4){out.copy(pair[0].m.matrix);for(let i=8;i<11;i++)out.elements[i]*=-1;return out},
  cloth(up:number,half:number){const {round,along,long:l,states}=folds,q:T.Vector3[]=[];for(const {at} of states)for(let i=0;i<round*along;i++){const x=Math.floor(i/round)/(along-1)*l;if(Math.abs(x-up)<half+.003)q.push(new T.Vector3(up,at[3*i+1],-at[3*i+2]))}return q},
  // Where an arm goes to in the last picture, in the world.
  end:(i:number)=>{const {m,elbow,upper}=pair[i];return new T.Vector3().copy(elbow.value).add(upper.value).applyMatrix4(m.matrixWorld)},
  // From the wrist along the forearm. It turns with the arm and half with the hand.
  lay(i:number,wrist:T.Vector3,elbow:T.Vector3,shoulder:T.Vector3,hand:T.Quaternion){
   const {m,reach,elbow:bends,own,side}=pair[i];X.subVectors(elbow,wrist).normalize();U.subVectors(shoulder,elbow).normalize()
   reach.value=T.MathUtils.smoothstep(X.dot(U),.05,.80)
   Y.set(0,1,0).applyQuaternion(hand).addScaledVector(U,.7);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y).multiplyScalar(side)
   m.matrix.makeBasis(X.multiplyScalar(long),Y.multiplyScalar(wide),Z.multiplyScalar(wide)).setPosition(U.copy(X).multiplyScalar(hem/long).add(wrist));m.matrixWorldNeedsUpdate=true
   back.copy(m.matrix).invert();bends.value.copy(elbow).applyMatrix4(back);own.copy(shoulder).applyMatrix4(back).sub(bends.value)
  }
 }
}
