// The small things in turf, from two to twenty centimetres: daisies, buttercups
// and clover in patches, with none for fifty metres between them, clods that a
// hoof has thrown out, single stones, twigs under the trees, and what the sheep
// have left on a hill. One draw for all of them: every place holds the same few
// faces, and the vertex shader folds them into the thing that lies there.
import * as T from 'three'

// How much of each a landscape has, 0 to 1. `yellow` is the diameter of the
// yellow flower in millimetres: tormentil on a moor, buttercups in a park.
type Finds={daisy:number,butter:number,yellow:number,clover:number,stone:number,twig:number,dung:number,clod:number}
export const finds:Record<string,Finds>={
 autumn:   {daisy:.55,butter:.12,yellow:22,clover:.25,stone:.5,twig:1,dung:.25,clod:1},
 bluegrass:{daisy:.45,butter:.80,yellow:24,clover:.9,stone:.2,twig:.4,dung:0,clod:.9},
 lavender: {daisy:.15,butter:.20,yellow:16,clover:.1,stone:1,twig:.7,dung:0,clod:.8},
 heather:  {daisy:.20,butter:.45,yellow:11,clover:.2,stone:1,twig:.3,dung:1,clod:1},
 alps:     {daisy:.80,butter:.90,yellow:23,clover:.7,stone:.9,twig:.4,dung:.2,clod:.8},
 blossom:  {daisy:.90,butter:.35,yellow:20,clover:.4,stone:.3,twig:.6,dung:0,clod:.8},
 jungle:   {daisy:0,butter:.10,yellow:15,clover:.2,stone:.6,twig:1,dung:0,clod:1}
}
// One stone of twenty faces, four crumbs of eight, three flowers on their stems.
export function heap(){
 const at:number[]=[],part:number[]=[],index:number[]=[]
 const add=(p:readonly number[],i:readonly number[],k:number)=>{const n=at.length/3;at.push(...p);for(let j=0;j<p.length/3;j++)part.push(k);index.push(...i.map(v=>v+n))}
 const t=(1+Math.sqrt(5))/2,l=Math.hypot(1,t),ico=[-1,t,0,1,t,0,-1,-t,0,1,-t,0,0,-1,t,0,1,t,0,-1,-t,0,1,-t,t,0,-1,t,0,1,-t,0,-1,-t,0,1].map(v=>v/l)
 add(ico,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],0)
 for(let k=1;k<5;k++)add([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[2,4,0,2,0,5,2,5,1,2,1,4,3,0,4,3,5,0,3,1,5,3,4,1],k)
 for(let k=5;k<8;k++)add([-1,-1,0,1,-1,0,-1,1,0,1,1,0,-1,0,1,1,0,1,0,1,1],[0,1,2,1,3,2,4,5,6],k)
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('part',new T.Float32BufferAttribute(part,1));g.setIndex(index);return g
}
// What lies at `at`. leaf_.y is what the fragment shader paints: 0 a solid thing, 1 daisy, 2 buttercup, 3 clover.
export const thingVertex=(land:string)=>{const f=finds[land],n=(v:number)=>v.toFixed(3);return `
 float route_=chart4.r*16.,wood_=chart4.g*(1.-mown_),open_=there_*(1.-worn_)*(1.-smoothstep(.10,.35,wood_));vec4 e=four(vec2(seed*61.33,seed*23.91+3.)),h=four(vec2(part*3.171+seed*17.9,seed*51.7-part));
 // Flowers keep together. Each kind has its own places, and most of the land has none.
 float m1=noise(at*.052+140.)*.62+noise(at*.29+8.)*.38,m2=noise(at*.043+210.)*.62+noise(at*.24+3.)*.38,m3=noise(at*.45+33.),low_=1.-rough_;
 float rim=smoothstep(3.2,1.6,route_)*(1.-smoothstep(.75,1.,worn_)*.4),kind=0.;
 if(a.x<${n(.98*f.clod)}*rim*smoothstep(.40,.62,noise(at*.55+12.)))kind=4.;
 else if(a.z<${n(1.6*f.daisy)}*smoothstep(.555,.66,m1)*open_*low_)kind=1.;
 else if(a.w<${n(1.5*f.butter)}*smoothstep(.565,.67,m2)*open_)kind=2.;
 else if(e.x<${n(1.1*f.clover)}*smoothstep(.55,.66,m3)*open_*low_)kind=3.;
 else if(e.y<${n(.55*f.dung)}*smoothstep(.55,.64,noise(at*.21+70.))*(1.-rim))kind=6.;
 else if(e.z<${n(.65*f.twig)}*1.25*smoothstep(.06,.30,wood_)+${n(.025*f.twig)})kind=7.;
 else if(e.w<${n(.06*f.stone)}+${n(.10*f.stone)}*smoothstep(.62,.72,noise(at*.13+50.)))kind=5.;
 vec3 v=position;float far_=distance(cameraPosition,vec3(at.x,g_,at.y)),one=pix*far_,c_=cos(e.w*40.),s_=sin(e.w*40.);
 leaf_=vec4(0.,0.,0.,1.);tone=vec3(.1);page_=v.xy;along=vec3(0.,1.,0.);
 if(part<4.5){if(kind>3.5&&(part<.5||kind==4.||kind==6.)){
   vec3 size=vec3(1.);vec2 off=vec2(0.);float sink=.35;
   if(kind==4.){// Clods: crumbs with roots in them.
    float R=part<.5?mix(.018,.046,e.x*e.x):mix(.007,.021,h.x);size=vec3(R*1.25,R*.72,R);off=part<.5?vec2(0.):(h.yz-.5)*.30;sink=.15;tone=vec3(.105,.070,.043)*(.6+.7*h.w);
   }else if(kind==5.){float R=mix(.022,.085,e.x*e.x*e.x);size=vec3(R*1.3,R*.72,R);tone=mix(vec3(.13,.122,.108),vec3(.21,.192,.162),e.y)*(.7+.5*e.z);
   }else if(kind==6.){size=vec3(.0085,.0065,.0065)*(.8+.5*h.x);off=(h.yz-.5)*.16;sink=-.4;tone=vec3(.052,.040,.024);
   }else{// Twigs, and now and then a bough that the wind has brought down.
    float L=mix(.05,.16,e.x*e.x)+step(.80,e.y)*smoothstep(.15,.4,wood_)*mix(.20,.62,e.x);size=vec3(L,.0035+.02*L,.0035+.02*L);sink=-.5;tone=vec3(.150,.112,.074)*(.6+.7*e.y);}
   // No two alike: every corner is knocked in or out.
   vec4 k=four(v.xy*3.1+v.z*7.7+seed*13.);v*=kind==7.?1.+.5*(k.x-.5):.72+.50*k.x;size=max(size,vec3(.55*one));
   vec3 w=v*size;w.xz=vec2(w.x*c_-w.z*s_,w.x*s_+w.z*c_);if(kind==7.)w.xz+=vec2(-s_,c_)*v.x*v.x*min(size.x,.11)*(e.z-.5)*.8;
   made=vec3(at.x+off.x,g_+dot(slope_,off)-size.y*sink+size.y*.5+(kind==7.?.35*min(tall_,.05):0.),at.y+off.y)+w*born;
   vec3 m=position/size;m.xz=vec2(m.x*c_-m.z*s_,m.x*s_+m.z*c_);objectNormal=normalize(m);leaf_.w=smoothstep(-.8,.5,position.y);along=objectNormal;
 }}else if(kind>.5&&kind<3.5){float i=part-5.;if(h.w<mix(1.,.62,step(.5,i))){
   vec2 off=(h.xy-.5)*mix(0.,.24,step(.5,i));float R=kind==1.?mix(.009,.0135,h.z):kind==2.?${(f.yellow/2000).toFixed(4)}*mix(.8,1.2,h.z):mix(.008,.012,h.z),up=kind==1.?min(tall_*.85+.012,.085):kind==2.?min(tall_*1.1+.035,.26):min(tall_*.95+.012,.13);up*=.75+.4*h.z;
   vec3 foot=vec3(at.x+off.x,g_+dot(slope_,off),at.y+off.y),top=foot+vec3(breath.x*.12*up,up,breath.y*.12*up)+vec3(h.x-.5,0.,h.y-.5)*up*.35,eye=normalize(cameraPosition-top);
   if(v.z>.5){// The stem.
    vec3 side=normalize(cross(eye,vec3(0.,1.,0.)))*max(.0007,.35*one);made=v.y<.5?foot+side*v.x:top;tone=tone_*vec3(.9,1.,.7);leaf_=vec4(0.,0.,.6,.7);page_=vec2(0.);objectNormal=vec3(0.,1.,0.);
   }else{vec3 N_=normalize(vec3((h.x-.5)*.5,1.,(h.y-.5)*.5)+eye*(kind==3.?1.2:.45)),X=normalize(cross(vec3(s_,0.,c_),N_)),Y=cross(N_,X);R=max(R,.62*one)*born*(kind==1.?1.:1.05);
    made=top+(X*v.x+Y*v.y)*R;objectNormal=N_;leaf_=vec4(0.,kind,.35,1.);tone=vec3(.8+.3*h.z);}
 }}`}
export const thingPaint=`
 diffuseColor.rgb=tone;
 if(leaf_.y>.5){
  float r=length(page_),a_=atan(page_.y,page_.x),p_=fwidth(r);
  if(leaf_.y<1.5){if(r>.96-.13*abs(sin(a_*7.))*(1.-smoothstep(.10,.35,p_)))discard;diffuseColor.rgb=tone*mix(vec3(.72,.71,.68)*(.86+.14*cos(a_*14.)),vec3(.62,.40,.030),smoothstep(.40,.32,r));}
  else if(leaf_.y<2.5){if(r>.70+.28*abs(sin(a_*2.5)))discard;diffuseColor.rgb=tone*mix(vec3(.62,.43,.020),vec3(.44,.31,.022),smoothstep(.42,.18,r));}
  else{if(r>.94)discard;float k=.5+.5*sin(a_*9.)*sin(r*15.);diffuseColor.rgb=tone*mix(vec3(.46,.40,.36),vec3(.62,.58,.54),k)*(.62+.42*smoothstep(-.7,.6,page_.y));}
 }`
