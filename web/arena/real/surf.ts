// THE SURF OF A BEACH BESIDE A RING. The plane of the sea (web/estate.ts) is flat, and from the saddle a rider sees the breakers
// of Florida from the side: a green wall that stands up on the bar, falls over along fifty metres of its length and runs in as
// white water, one behind the other. Here each of them is a sheet with a back, a crest, a lip and a foot, and what it leaves
// behind lies on the water as torn foam. Same clock, same sun and same sky as the plane it rides on.
//
// WHERE IT BREAKS (measured on pictures from the air of Miami Beach under a trade wind): first on the bar some sixty metres
// off the beach, where only the higher ones do, in pieces of twenty to sixty metres; then nearly all of them twenty-five metres
// off; and what is left runs up the sand.
import * as T from 'three'
import {flecks} from '../../nature/flecks'
import {waterSheets} from '../../nature/waves'

// The cut through a wave of one metre: towards the land and up, from the back over the crest (3), the lip (5), the hollow (6, 7) to the toe.
const cuts=[
 [[-4.8,.10],[-2.6,.42],[-1.1,.86],[-.05,1.0],[.34,.92],[.60,.72],[.82,.50],[1.10,.26],[1.9,.0]],
 [[-4.8,.10],[-2.6,.45],[-1.1,.90],[.05,1.08],[.80,1.02],[1.36,.55],[.92,.74],[.62,.36],[1.6,.0]],
 [[-4.8,.10],[-2.7,.30],[-1.3,.54],[-.15,.72],[.66,.70],[1.28,.50],[1.62,.30],[1.86,.14],[2.2,.0]]
]
export type Coast={
 // Where the water ends beside the ring: x at z=0, and how much farther out it lies for each metre towards the gate. The sea is on the side of +x.
 at:number,lean:number,level:number,
 // Metres off the beach where the first and the last bar lie, how high a good wave is before it falls, and seconds from one to the next.
 bars:readonly [number,number],high:number,every:number,
 // Lowers the height from which a wave already falls on the outer bar, 0 to .3. With wind off the sea ten of them lie there at a time.
 often?:number,
 // How far along the beach it reaches on either side, from which z.
 mid:number,long:number,
 // Freighters that wait or pass outside, small under the edge of the sky: which way (degrees from straight out, towards the gate), how long,
 // and where the bow points. The picture ends before they do: they are drawn at two fifths of their size and distance, some four kilometres off.
 ships?:readonly (readonly [way:number,long:number,bow:1|-1])[],
 // Water scooters that go by along the beach, as on every other photograph taken across this ring: metres off the beach, towards the gate (1)
 // or away from it (-1), metres a second, seconds until the same one comes past again, and at which second of it the clock starts.
 skis?:readonly (readonly [off:number,to:1|-1,pace:number,again:number,start:number,vest:number])[]}
// A ship for bulk and boxes, as one sees it from a beach: a long low hull that is red at the water, the house at the stern, four cranes, boxes in the holds.
function fleet(ships:NonNullable<Coast['ships']>,level:number,u:Record<string,T.IUniform>){
 const p:number[]=[],c:number[]=[],index:number[]=[],tone=new T.Color()
 for(const [way,long,bow] of ships){const x=1640*Math.cos(way*Math.PI/180),z=1640*Math.sin(way*Math.PI/180)
  const k=long/190*.4,box=(a0:number,a1:number,y0:number,y1:number,w:number,hue:number,rake=0)=>{const o=p.length/3;tone.setHex(hue);for(const [a,y,e] of [[a0,y0,-1],[a1,y0,-1],[a1+rake,y1,-1],[a0,y1,-1],[a0,y0,1],[a1,y0,1],[a1+rake,y1,1],[a0,y1,1]]){p.push(x+e*w*k,level+y*k,z+a*k*bow);const l=y===y0&&hue!==0x7c3a33?.82:1;c.push(tone.r*l,tone.g*l,tone.b*l)}for(const [a,b,d,f] of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]])index.push(o+a,o+b,o+d,o+a,o+d,o+f)}
  box(-95,86,-2,3,13,0x7c3a33,3);box(-95,89,3,13,13,0x25323f,6);box(78,95,13,16,12,0x25323f,3);box(-90,-72,13,33,12,0xe6e4dc);box(-88,-74,33,37,14,0xf1efe8);box(-84,-79,37,46,3,0xc9b26a);box(-95,-88,13,20,10,0xd9d6cc)
  for(const [i,a] of [-52,-18,16,50].entries()){box(a-1.6,a+1.6,13,42,1.7,0xd8c9a0);box(a-24,a+1,37,39.5,1.2,0xd8c9a0,1);const h=[17,24,20,24][i];box(a+4,a+15,13,h,11,[0x8e4438,0x5d7486,0x9a9384,0x406b7a][i]);box(a+16,a+28,13,h-3,11,[0x5d7486,0xa5714a,0x406b7a,0x8e4438][i])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
 const m=new T.ShaderMaterial({name:'Ships',side:T.DoubleSide,transparent:true,uniforms:{key:u.key,fill:u.fill,air:u.air,sun:u.sun},vertexShader:`attribute vec3 color;varying vec3 c_,at3;void main(){c_=color;at3=(modelMatrix*vec4(position,1.)).xyz;at3.y+=max(0.,cameraPosition.y-.7-(${level.toFixed(2)}));gl_Position=projectionMatrix*viewMatrix*vec4(at3,1.);}`,
  fragmentShader:'varying vec3 c_,at3;uniform vec3 key,air,sun;uniform float fill;void main(){vec3 n=normalize(cross(dFdx(at3),dFdy(at3)));if(dot(n,cameraPosition-at3)<0.)n=-n;vec3 c=c_*(key*max(0.,dot(n,sun))+fill*(.8+.4*n.y))*.3183;c=mix(air,c,exp(-distance(at3,cameraPosition)*vec3(1.15,1.5,2.1)*3.3e-4));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Ships';mesh.frustumCulled=false;/* After the sky, before the sea. */mesh.renderOrder=-6;mesh.userData.noShadow=true;return mesh
}
// One who stands on his scooter, the water he throws up behind him and the white road that stays on the sea for some seconds.
function scooters(o:Coast,u:Record<string,T.IUniform>){
 const skis=o.skis!,at:number[]=[],tint:number[]=[],index:number[]=[],tone=new T.Color(),put=(a:number,b:number,c:number,k:number,r=1,g=1,l=1)=>{at.push(a,b,c,k);tint.push(r,g,l);return at.length/4-1}
 const sheet=(k:number,long:number,n:number,m:number)=>{const o=at.length/4;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){put(long*(i/n)**1.5,k?j/m:j/m*2-1,0,k);if(i&&j){const a=o+i*(m+1)+j;index.push(a-m-2,a-1,a-m-1,a-m-1,a-1,a)}}}
 sheet(0,96,40,2);sheet(1,19,26,8)
 const box=(a0:number,a1:number,y0:number,y1:number,w:number,hue:number,lean=0,k=2)=>{tone.setHex(hue);const q=[[a0,y0,-1],[a1,y0,-1],[a1+lean,y1,-1],[a0+lean,y1,-1],[a0,y0,1],[a1,y0,1],[a1+lean,y1,1],[a0+lean,y1,1]].map(([a,y,e])=>put(a,y,e*w,k,tone.r,tone.g,tone.b));for(const [a,b,c,d] of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]])index.push(q[a],q[b],q[c],q[a],q[c],q[d])}
 // Bow at -1.5, stern at 1.5: whatever counts from here lies behind.
 box(-1.35,1.45,-.05,.32,.46,0xe9ebec,.0);box(-1.75,-1.30,.10,.36,.30,0xe9ebec,.25);box(-1.0,.0,.32,.72,.26,0x1d2126,.22);box(-.1,1.1,.32,.60,.20,0x23272c);box(-.72,-.60,.72,1.02,.34,0x15171a,.05)
 box(.05,.42,.58,1.02,.24,0x23262d,-.12);box(-.10,.26,1.0,1.58,.21,0xffffff,-.20,3);box(-.62,-.02,1.20,1.32,.25,0xb98363,.0);box(-.30,-.06,1.62,1.88,.10,0x8d6148,-.03);box(-.32,-.04,1.80,1.92,.115,0x2c211b)
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(at.length/4*3),3));g.setAttribute('at_',new T.Float32BufferAttribute(at,4));g.setAttribute('tint_',new T.Float32BufferAttribute(tint,3));g.setIndex(index);g.instanceCount=skis.length;const f=(v:number)=>v.toFixed(3)
 const m=new T.ShaderMaterial({name:'Water scooters',side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:u.time,sun:u.sun,key:u.key,fill:u.fill,air:u.air,lace:{value:waterSheets().lace}},
  vertexShader:`attribute vec4 at_;attribute vec3 tint_;uniform float time;varying vec4 on_;varying vec3 at3,c_;const float N[${skis.length*5}]=float[${skis.length*5}](${skis.flatMap(q=>q.slice(0,5)).map(v=>f(v as number)).join(',')});const vec3 V[${skis.length}]=vec3[${skis.length}](${skis.map(q=>{tone.setHex(q[5]);return `vec3(${f(tone.r)},${f(tone.g)},${f(tone.b)})`}).join(',')});
   void main(){int i=gl_InstanceID*5;float off=N[i],to=N[i+1],pace=N[i+2],turn=N[i+3],go=mod(time+N[i+4],turn)*pace-${f(o.long*1.3)},back=at_.w<1.5?at_.x+1.2:at_.x,z=to*(go-back)+${f(o.mid)},kind=at_.w;
    float x=${f(o.at)}+${f(o.lean)}*z+off+8.*sin(z*.021+off)+3.*sin(z*.057),y=${f(o.level)}+.05,rise=1.05*exp(-pow((back-3.1)/1.9,2.))+.42*exp(-back*.13)*smoothstep(1.1,2.2,back)+.06;
    if(kind<.5)x+=at_.y*(.35+back*.05);else if(kind<1.5){y+=at_.y*rise;x+=.6*at_.y*sin(back*1.7+off);}else{float hop=.10*sin(time*6.1+off)+.05*sin(time*9.7);x+=at_.z;y+=at_.y+hop+at_.x*-.06;}
    c_=kind>2.5?V[gl_InstanceID]:tint_;on_=vec4(back,at_.y,z,kind);at3=vec3(x,y,z);gl_Position=projectionMatrix*viewMatrix*vec4(at3,1.);if(abs(z-${f(o.mid)})>${f(o.long*1.28)})gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec4 on_;varying vec3 at3,c_;uniform sampler2D lace;uniform float time,fill;uniform vec3 sun,key,air;
   void main(){float b=on_.x,cover=1.;vec3 c=vec3(.84,.865,.87)*(key*max(.25,sun.y)+fill)*.3183;
    if(on_.w>1.5){vec3 n=normalize(cross(dFdx(at3),dFdy(at3)));if(dot(n,cameraPosition-at3)<0.)n=-n;c=c_*(key*max(0.,dot(n,sun))+fill*(.8+.4*n.y))*.3183;}
    else if(on_.w<.5){float net=texture2D(lace,at3.xz*vec2(.23,.11)).r*.6+texture2D(lace,at3.xz*vec2(.61,.37)+.3).r*.4,much=exp(-b*.022)*(1.-.55*abs(on_.y));cover=smoothstep(1.02-much,1.22-much*.9,net)*smoothstep(96.,60.,b)*smoothstep(1.,.75,abs(on_.y))*.95;}
    // The jet throws a low white heap behind the stern. It is closed at the water and goes to drops at the top; no cloud, and no edge below.
    else{float a=texture2D(lace,vec2(at3.z*.55+on_.y*.16,on_.y*.55-time*1.1)).b*.45+texture2D(lace,vec2(at3.z*1.7,on_.y*1.5-time*2.1)).b*.55,edge=1.-smoothstep(.02,.34,on_.y*(1.15-.35*exp(-(b-1.2)*.4))-.75*a+.10);cover=edge*smoothstep(19.,7.,b)*smoothstep(1.15,1.9,b)*mix(1.,smoothstep(.30,.62,a),smoothstep(.15,.6,on_.y));c*=.90+.28*on_.y;}
    if(cover<.02)discard;float far_=distance(at3,cameraPosition);gl_FragColor=vec4(mix(c,air,1.-exp(-far_*.00035)),cover);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Water scooters';mesh.frustumCulled=false;mesh.renderOrder=-3;mesh.userData.noShadow=true;return mesh
}
export function surf(sc:T.Object3D,o:Coast,low:boolean){
 let time:T.IUniform<number>|undefined
 const build=()=>{
  const plane=sc.getObjectByName('Lake and sea') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined;if(!plane)return false
  const u=plane.material.uniforms,fronts=low?6:9,columns=low?90:260,rows=low?14:26,p:number[]=[],index:number[]=[],n=columns+1,pace=2.75,apart=pace*o.every
  // Rows close together from the crest to the foot, wide apart over the foam behind. Columns are finest beside the ring.
  for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){const q=i/columns*2-1,v=j/rows;p.push(.35*q+.65*q*q*q,v<.27?-6+6*v/.27:8*(v-.27)/.73,0);if(i&&j){const a=j*n+i;index.push(a-n-1,a-1,a-n,a-n,a-1,a)}}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.instanceCount=fronts
  const points=(k:number)=>cuts[k].map(([x,y])=>`vec2(${x.toFixed(2)},${y.toFixed(2)})`).join(','),f=(v:number)=>v.toFixed(4);time=u.time as T.IUniform<number>
  // An hour before it is down the sun lies flat on the water and hardly any light comes back out of it.
  const late=(u.sun.value as T.Vector3).y<.4
  const m=new T.ShaderMaterial({name:'Surf',side:T.DoubleSide,transparent:true,depthWrite:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,defines:{...(plane.material.defines.SKY!==undefined?{SKY:''}:{})},
   uniforms:{time:u.time,sun:u.sun,key:u.key,fill:u.fill,air:u.air,plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain,most:u.most,deep:u.deep,shallow:u.shallow,lace:{value:waterSheets().lace}},
   vertexShader:`uniform float time;varying vec3 at3,out3;varying vec4 state;varying vec3 skin;varying float age_;
    float h1(float n){return fract(sin(n*127.1)*43758.5453);}
    float n1(float x){float i=floor(x),f=x-i;return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
    const vec2 A_[9]=vec2[9](${points(0)}),B_[9]=vec2[9](${points(1)}),C_[9]=vec2[9](${points(2)});
    vec2 cut(int i,float curl,float roll){i=clamp(i,0,8);return mix(mix(A_[i],B_[i],curl),C_[i],roll);}
    vec2 profile(float v,float curl,float roll){int i=int(min(7.,floor(v)));float t=v-float(i);vec2 a=cut(i-1,curl,roll),b=cut(i,curl,roll),c=cut(i+1,curl,roll),d=cut(i+2,curl,roll);return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
    // How far off the beach front n is, at the place z.
    float offAt(float z,float n){float D=(n*${f(o.every)}-time)*${f(pace)};D+=9.*(n1(z*.011+n*5.3)-.5)+3.2*(n1(z*.043+n*2.1)-.5)+.8*(n1(z*.17+n)-.5);return D;}
    // Height, how far the lip has gone over, how far it has fallen into white water.
    vec3 lifeOf(float D,float z,float n){
     float set_=.62+.55*h1(n*3.7),own=set_*(.42+.95*n1(z*.017+n*7.7)*(.55+.6*n1(z*.061+n*1.9))),big=smoothstep(${f(.62-(o.often??0))},${f(.80-(o.often??0))},own),b0=${f(o.bars[0])}+16.*(own-.7),b1=${f(o.bars[1])}+14.*(own-.55);
     float up=mix(.30,1.,smoothstep(b0+46.,b0+2.,D)),first=big*smoothstep(b0,b0-13.,D),again=smoothstep(b1+15.,b1+1.,D),last=smoothstep(b1,b1-9.,D);
     float h=own*(up*(1.-.48*first)*mix(1.,mix(.78,1.,again),1.-big)+.20*first*again)*(1.-.72*last*smoothstep(b1-4.,2.,D))*smoothstep(-1.5,4.,D)*smoothstep(${f((fronts-1)*apart)},${f((fronts-1)*apart-22)},D);
     float curl=max(big*smoothstep(b0+3.5,b0-3.,D)*smoothstep(b1+10.,b1+18.,D),smoothstep(b1+3.,b1-2.5,D)),roll=max(big*smoothstep(b0-1.,b0-7.,D)*smoothstep(b1+4.,b1+13.,D),smoothstep(b1-1.,b1-6.,D));
     // No crest is drawn with a ruler: every few steps along the beach it stands a hand higher or lower.
     h*=1.+(1.-.6*roll)*(.62*(n1(z*.31+n*3.1+time*.05)-.5)+.34*(n1(z*.93+n*1.7-time*.11)-.5)+.14*(n1(z*2.7+n*4.3)-.5));
     return vec3(${f(o.high)}*h,curl,roll);
    }
    vec3 place(float z,float v,float n,out vec4 s,out float run){
     float D=offAt(z,n);vec3 l=lifeOf(D,z,n);float H=l.x;vec2 c=v<0.?vec2(-4.8+v*2.3/max(H,.2),.10*exp(v*.7)):profile(v,l.y,l.z);float front_=smoothstep(2.4,4.,v);
     // White water boils: lumps ride down its front, and its foot runs out in tongues.
     float boil=n1(z*1.13+n*9.+v*.9-time*2.1)-.5,fine=n1(z*3.3+v*2.7-time*3.3+n)-.5;c+=l.z*front_*(vec2(.44,.36)*boil+vec2(.22,.20)*fine)*smoothstep(8.2,7.,v);c.x+=l.z*smoothstep(5.5,8.,v)*1.1*(n1(z*.62+n*3.+time*.5)-.4);
     c.x+=(1.-l.z)*l.y*.4*(n1(z*.8+n*5.+time*.6)-.5)*smoothstep(3.4,5.,v)*smoothstep(7.,5.6,v);
     float off=D-c.x*H,y=${f(o.level)}+.02+(c.y-.02)*H*smoothstep(8.05,7.4,v)+max(0.,1.2-off)*.055;
     run=(c.x-c.y)*H;s=vec4(l,v);age_=D;return vec3(${f(o.at)}+${f(o.lean)}*z+off,y,z);
    }
    void main(){
     float z=${f(o.mid)}+${f(o.long)}*position.x,v=position.y,n=floor(time/${f(o.every)})+float(gl_InstanceID);vec4 a,b;float run,other;
     vec3 r,q,p=place(z,v,n,a,run);float keep=age_;q=place(z+.4,v,n,b,other);float e=v>7.8?-.12:.12;r=place(z,v+e,n,b,other);age_=keep;
     out3=normalize(cross(q-p,(r-p)*sign(e))+1e-6);if(v<4.5&&out3.y<0.)out3=-out3;state=a;at3=p;skin=vec3(z,run,n);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     if(a.x<.03)gl_Position=vec4(2.,2.,2.,1.);
    }`,
   fragmentShader:`varying vec3 at3,out3;varying vec4 state;varying vec3 skin;varying float age_;uniform sampler2D lace,plate;uniform float azimuth,bias,gain,most,time,fill;uniform vec3 sun,key,air,deep,shallow;
    float hash_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hash_(i),hash_(i+vec2(1.,0.)),f.x),mix(hash_(i+vec2(0.,1.)),hash_(i+1.),f.x),f.y);}
    ${flecks([Math.cos(o.lean),-Math.sin(o.lean)])}
    vec3 heavens(vec3 d){
     #ifdef SKY
     float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),1.).rgb,vec3(2.2)),.9975);x=x/(1.-x)*gain;float y_=dot(x,vec3(.2126,.7152,.0722))/most;return x/sqrt(1.+y_*y_);
     #else
     return air;
     #endif
    }
    void main(){
     float H=state.x,curl=state.y,roll=state.z,v=state.w,x=skin.x,s=skin.y;vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;vec2 q=at3.xz;
     vec2 z=vec2(x*.62,s*.5-time*.12);vec4 l1=texture2D(lace,z*vec2(.5,.21)),l2=texture2D(lace,z*vec2(1.7,.6)+.3);vec3 n=normalize(out3);n=normalize(n+vec3(l1.b-.5,0.,l2.b-.5)*.34);if(dot(n,eye)>0.)n=-n;
     float c=clamp(-dot(n,eye),.03,1.),f=.02+.98*pow(1.-c,5.)*.6;vec3 r=reflect(eye,n);r.y=abs(r.y)+.05;
     // Thin as glass where it stands up to fall, while a swell that only passes is as dark as the sea round it: there the light of the sky behind it comes through, and it is the brightest green of the whole sea.
     float thick=mix(1.5,.05,smoothstep(1.2,3.6,v)*(1.-.55*smoothstep(5.2,8.,v))*(.10+.90*smoothstep(.10,.62,curl+roll)))*(.35+H),clear=exp(-1.7*thick),behind=pow(max(0.,dot(eye,sun)*.5+.5),2.);
     vec3 light=key*max(0.,sun.y)+fill,body=mix(mix(shallow,deep,.55),shallow*vec3(.86,1.10,.98),clear*(.35+.65*(1.-roll)))*light*.3183*1.30;body+=shallow*vec3(.5,1.,.8)*key*clear*behind*.12*(1.-roll);${late?'body*=vec3(.46,.42,.40);':''}body*=mix(1.,.60,smoothstep(5.2,6.4,v)*smoothstep(8.,6.8,v)*curl);
     // Small water runs over a big wave as it does over the rest of the sea.
     {float k_=flecks(q,time);body*=1.+.19*k_;f*=1.-.28*k_;}
     vec3 col=mix(body,heavens(normalize(r)),f);
     // White water starts at the lip, falls, and tumbles down the front in ropes with holes between them.
     vec2 w=vec2(x*.34+.06*sin(s*2.1+x*.7),s*.38-time*.34);w+=.12*(vec2(texture2D(lace,w*.31).b,texture2D(lace,w*.31+.5).b)-.5);
     float net=texture2D(lace,w).r*.50+texture2D(lace,w*vec2(2.3,1.9)+.4).r*.32+texture2D(lace,vec2(x*.09,s*.11-time*.05)).b*.40,grain=texture2D(lace,vec2(x*1.9,s*1.9-time*.8)).a;
     float much=max(roll*smoothstep(1.7,3.4,v)*1.15,curl*smoothstep(3.4,5.,v)*smoothstep(6.8,5.6,v)*.86);much=max(much,.30*curl*smoothstep(5.8,7.6,v));much=max(much,roll*.55*smoothstep(.2,2.2,v));
     float foam=smoothstep(1.04-.94*much,1.22-.76*much,net+.12*(grain-.5));
     // And what it has left on the water lies where it fell, and tears open the longer it lies.
     float left=max(roll,.55*curl)*(1.-smoothstep(-1.,2.,v)*(1.-roll*.6))*smoothstep(-6.,-1.5,v);vec2 k=q*vec2(.115,.085)+.10*vec2(texture2D(lace,q*.021+time*.006).b,texture2D(lace,q*.023-time*.005+.4).b);
     float web=texture2D(lace,k).r*.55+texture2D(lace,k*vec2(2.7,2.2)+.2).r*.36+texture2D(lace,q*.019).b*.30;float trail=smoothstep(1.06-${f(.70+1.3*(o.often??0))}*left,1.20-${f(.62+1.3*(o.often??0))}*left,web)*step(.001,left)*.92;foam=max(foam,trail);
     float lump=texture2D(lace,w*.7+vec2(0.,.02)).b-texture2D(lace,w*.7+vec2(.03,.09)).b,hollow=smoothstep(5.,6.4,v)*smoothstep(8.2,6.8,v),day=clamp(.62+.40*max(0.,dot(n,sun))+1.2*lump,.42,1.12)*(1.-.40*hollow*(1.-.5*roll));
     // Late in the day the sun looks straight at the front of white water: it is the lightest thing on the beach then, lighter than the sand.
     vec3 white=vec3(.84,.865,.87)*(key*mix(max(.25,sun.y),max(0.,dot(n,sun)),.6)*1.05*day+fill*(1.-.38*hollow)*(.82+.6*lump))*.3183*(.94+.30*net);col=mix(col,white,foam);
     // The foot dissolves into lace, and the back sinks into the sea.
     float bubble=texture2D(lace,vec2(x*.55,s*.55-time*.10)).r*.6+texture2D(lace,vec2(x*1.7,s*1.7-time*.16)).r*.4,own=smoothstep(.2,2.4,v)*smoothstep(.16,.46,H)*mix(.92,.72,clear),cover=mix(own,1.,foam);
     cover*=mix(smoothstep(8.,6.9,v),1.,foam*.6)*smoothstep(-.02,.20,(7.96-v)*mix(.9,.42,roll)-roll*.85*(1.-bubble))*smoothstep(.03,.10,H);if(roll>.3&&v>0.)cover*=mix(1.,smoothstep(.10,.40,net+.62*(1.-smoothstep(5.5,8.,v))),roll*.9);
     if(cover<.03)discard;
     col=mix(col,air,1.-exp(-dist*.00035))*cover;gl_FragColor=vec4(col,cover);
     #include <colorspace_fragment>
    }`})
  m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Surf';mesh.frustumCulled=false;mesh.renderOrder=-4;mesh.castShadow=mesh.receiveShadow=false;mesh.userData.noShadow=true;plane.parent!.add(mesh);if(o.ships&&!low)plane.parent!.add(fleet(o.ships,o.level,u));if(o.skis&&!low)plane.parent!.add(scooters(o,u));return true
 }
 let there=build();return ()=>{if(!there)there=build()}
}
