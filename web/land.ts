// The country beyond the arena, rendered from surveys of the real place by
// tools/assets/terrain. The pictures hold reflectance, slope and distance,
// so the sun of the day lights them and the air in between takes its share.
import * as T from 'three'
import {milk,nearHaze} from './light/air'
import type {Course} from '../content/courses'
import {cloudShader} from './light/clouds'
import {skyLevel,skyRim,plateMap,type Plate,type Rig} from './photo-sky'
import {spotFor} from './light/places'
import {stops} from '../content/circuit'
import {biomes} from './wild-lands'
import {coming,squeeze} from './view/squeeze'
import {drawable} from './view/drawable'

type View={low:number,high:number}
// How hazy the day is, against a clear one with sixty kilometres of sight.
// The dressage court borrows the hills of Athens. Every other horizon is
// fetched on the way there.
const places=['athens']
const land=new Map<string,[HTMLImageElement,HTMLImageElement,View]>()
let pending:Promise<void>|undefined
const picture=async(url:string)=>{const i=new Image();i.src=url;await drawable(i);coming(i,url);return i}
let book:Record<string,View>|undefined
async function one(name:string){
 if(land.has(name)||!book?.[name])return
 try{land.set(name,[await picture(`./land/${name}.webp`),await picture(`./land/${name}-form.webp`),book[name]])}catch{/* keep the drawn hills */}
}
// Only the last few horizons are kept, so a place that one comes back to asks for its hills again.
export const horizonReady=(name:string)=>typeof Image==='undefined'||land.has(name)||!!book&&!book[name]||lost.has(name)
const lost=new Set<string>()
// Eight heads of trees with the light on them measured from six sides (tools/assets/places/heads.py), for the hills that one sees from a ring
// long enough to tell one tree from the next.
const leafy=new Set(['aachen','dublin','hickstead','hamburg','stgallen']);let heads:HTMLImageElement|undefined
export async function loadHorizon(name:string){
 await loadLand();if(leafy.has(name))try{heads??=await picture('./land/heads.webp')}catch{/* round heads */}
 await one(name);if(!land.has(name))lost.add(name)
 const newer=[...land.keys()].filter(k=>!places.includes(k));while(newer.length>2){const k=newer.shift()!;if(k!==name)land.delete(k)}
}
export function loadLand(){
 if(typeof Image==='undefined')return Promise.resolve()
 return pending??=(async()=>{
  try{
   book=await (await fetch('./land/land.json')).json() as Record<string,View>
   await Promise.all(places.map(one))
  }catch{/* keep the drawn hills */}
 })()
}
// The sky photograph, read as the light that the air between scatters.
export const airShader=`vec3 decode(vec3 x){x=min(pow(x,vec3(2.2)),.9975);return x/(1.-x);}
   vec3 air(vec2 d,float e){float t=clamp(e/1.5707963,0.,1.);t=t/(bias*(1.-t)+1.);return decode(texture2D(plate,vec2(fract((atan(d.y,d.x)-azimuth)/6.2831853),max(.004,t))).rgb)*gain;}`
const HALF=6112,PAD=16
// The survey knows how high a wood is and how light, not what a tree looks like: it stood there as a row of smooth domes, and at Chantilly
// they begin eight hundred metres behind the gate. So where it is green and dark the outline of a crown is pulled about by its boughs, two
// metres and more of them, and the crown has clumps with a light and a dark side. All of it in metres at the place where the wood stands, and
// where a pixel is wider than a bough nothing is added. The distance goes in steps: it is another one on every crown, and boughs measured with
// that were no boughs but dust.
const boughs=`float lot_(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float bough(vec2 p){vec2 i=floor(p),o=p-i;o=o*o*(3.-2.*o);return mix(mix(lot_(i),lot_(i+vec2(1.,0.)),o.x),mix(lot_(i+vec2(0.,1.)),lot_(i+1.),o.x),o.y);}`
// Where a place has built its own far view, the hills leave it free: degrees right of ahead and half its width.
const views:Record<string,readonly [number,number]>={versailles:[.4,7.2],alula:[-83,11]}
// So do they where water lies between: the woods of Staten Island were drawn before the ferry and over the harbour.
// From the top of the stands at Versailles one looks over the park and sees wood behind wood and no hill: the survey's hills stood over them like snow.
const sunk=new Set(['versailles'])
const behind=new Set(['chantilly','monaco','ramatuelle','cascais','barcelona','falsterbo','vejer','newyork','miami'])
// Where the photographs of a show have a mountain higher than the survey sees it from the middle of the ring: degrees right of ahead, half the
// width, how many times higher. Monaco had 1.25 here, measured by a tower that stood too high itself; from the place of the camera of 0183
// every ridge lies where the survey has it.
const raised:Record<string,readonly [number,number,number]>={}
// How light the ground of a place is against what the satellite says: over the Riviera at noon in July it says bare chalk.
const tone:Record<string,number>={monaco:.46,athens:.80,cascais:.36}
// How many times thicker the air stands before the hills by day than `murk` says. Over the harbour of Monaco on a summer day the mountain
// behind the town is 100, 121, 153 in the light and 65, 86, 116 in the shade (0179 of the show's gallery).
const summer:Record<string,number>={monaco:2.8,aachen:.92,athens:1.9}
// The survey has the ground of a hill, not the beeches on its back: between two bearings the outline stands this much higher over the horizon.
const wood:Record<string,readonly [from:number,to:number,by:number]>={aachen:[-38,-104,.34]}
// Open land between the ring and the hills, in degrees clockwise from straight ahead: parcels of barley, cut hay and grass with a hedge on
// their borders, out to so many metres. The survey is an oblique view of tree tops and has none of it.
const open_land:Record<string,readonly [from:number,to:number,far:number]>={aachen:[-41,34,2300]}
// Air that carries dust and salt from the strait is grey and a little yellow, not blue: how much of the blue is left in it.
const dusty:Record<string,number>={vejer:.28}
// Where the plate is lighter at the horizon than the sky over the hills, the haze before them came out white. How much of its light is left.
const dimmed:Record<string,number>={athens:.70,hickstead:.52,aachen:.92}
// Hills under low scrub have no bare ribs: how much of the measured slope counts for the light on them, and what they are dyed with.
const scrubby:Record<string,readonly [slope:number,r:number,g:number,b:number]>={athens:[.92,1.02,1.13,.90]}
// A wooded hill a mile away is crowns: each one a dome with the light on one side, its foot hidden behind the next one down the slope. The survey
// has a dot for every five of them, and stretched to the size of a crown its dots were black and green rags.
// `rag`: how far the outline of a crown is pulled about. Near enough to tell them apart they are round heads with a lit top.
const crowned=(rag:number)=>`float crown_(vec2 way,float cell,out vec3 n_,out vec2 own_){
    // Seen along the slope they stand a little closer above one another than side by side, and none of them is a ball.
    vec2 q=way/cell*vec2(1.,1.1),c=floor(q),p=q+${(.8*rag).toFixed(2)}*(vec2(bough(q*1.9+3.1),bough(q*1.9+37.))-.5)+${(.4*rag).toFixed(2)}*(vec2(bough(q*4.7+11.),bough(q*4.7+71.))-.5);
    float low_=1e9;n_=vec3(0.,.2,1.);own_=vec2(.5);
    for(int j=-2;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j),h=vec2(lot_(k+17.),lot_(k*1.31+71.));float s_=lot_(k+131.),R=.46+.44*s_*s_+.10*h.x;
     vec2 m=k+.5+(h-.5)*vec2(.95,.9),d=(p-m)/vec2(R,R*1.15);float r=dot(d,d);if(r<1.&&m.y-R*.3<low_){low_=m.y-R*.3;n_=vec3(d,sqrt(1.-r));own_=h;}}
    return low_<1e8?1.:0.;}`
// The same wood with the heads of real trees: light from the right, the left and the top in the first half of the sheet, from the front, the back
// and the sky in the second. Whoever stands lower on the slope stands before the others.
const headed=`uniform sampler2D heads;
   float crown_(vec2 way,float cell,float px,out vec3 one_,out vec3 two_,out vec2 own_,out vec2 mid_){
    vec2 q=way/cell*vec2(1.,1.1),c=floor(q);float low_=1e9;mid_=way;one_=vec3(.02);two_=vec3(.02);own_=vec2(.5);
    for(int j=-2;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j),h=vec2(lot_(k+17.),lot_(k*1.31+71.));float s_=lot_(k+131.),R=(.50+.42*s_*s_+.10*h.x)*1.16;
     vec2 m=k+.5+(h-.5)*vec2(.95,.9),d=(q-m)/vec2(R,R*1.04);float y_=m.y-R*.3;if(y_>=low_||abs(d.x)>.98||abs(d.y)>.98)continue;
     float n=floor(lot_(k+211.)*7.99),turn_=lot_(k+307.)>.5?-1.:1.,lod=clamp(log2(px/R*64.)-.9,0.,4.);
     vec2 uv=(vec2(mod(n,4.),floor(n/4.))+.5+vec2(.5,-.5)*vec2(d.x*turn_,d.y))/vec2(8.,2.);vec4 a=textureLod(heads,uv,lod);if(a.a<.42)continue;
     // Between two heads it is dark, and at the foot of one more than at its top; tufts of leaves break the light on every one of them.
     float in_=(1.-.62*smoothstep(.30,1.,dot(d,d)))*mix(.55,1.12,smoothstep(-.95,.45,d.y))*(.55+.90*bough(q*5.3+h*40.));
     low_=y_;one_=a.rgb*a.rgb*in_;if(turn_<0.)one_.rg=one_.gr;vec3 b=textureLod(heads,uv+vec2(.5,0.),lod).rgb;two_=b*b*in_;own_=h;mid_=m/vec2(1.,1.1)*cell;}
    return low_<1e8?1.:0.;}`
// The mountain behind Monaco, as one sees it from the port: pale ribs of limestone where it is too steep for trees, and villas in groups along
// its roads, thick at the foot and few above, each a pale wall under a brown roof with a lamp or two beside it. All in metres on the slope; the
// distance goes in steps, as for the boughs.
const terraces=(night:boolean,last:boolean,crowns:boolean)=>`{float el=atan(ray.y/flat_),D_=exp2(floor(log2(far_)*2.)/2.+.25),pix=length(gx+gy)/flat_*D_;vec2 m_=vec2(turn*6.2831853,el)*D_;
     float soft_=1.-smoothstep(2.5,9.,pix),bare=.62*bough(m_/vec2(150.,46.)+3.)+.38*bough(m_/vec2(48.,17.)+17.);
     float cliff=smoothstep(.05,.20,(bare-${night&&!last?'.60':'.55'})+.55*(.76-N.y))*smoothstep(500.,900.,far_);
     vec3 stone=mix(vec3(.095,.092,.088),${night?'vec3(.235,.225,.205)':'vec3(.330,.315,.285)'},clamp(.55*bough(m_*vec2(.21,.035)+5.)+.45*bough(m_*vec2(.07,.16)+9.)+.25*(bough(m_*.5)-.5),0.,1.))*(1.-.35*smoothstep(.62,.8,bough(m_*vec2(.4,.09)+2.)));
     // It breaks out in ribs a few metres high, one over the other, with oaks on every ledge between them (0183): the edge of the bare patch is torn by
     // these and never a smooth line round it.
     float ribs_=.55*bough(m_/vec2(19.,3.6)+13.)+.27*bough(m_/vec2(6.5,4.2)+27.)+.18*mix(.5,bough(m_/vec2(2.7,2.2)+41.),soft_);
     cliff*=smoothstep(.40,.60,ribs_+.34*(cliff-.5))*smoothstep(.86,.44,.75*bough(m_/vec2(26.,15.)+4.)+.25*bough(m_/7.+8.));albedo=mix(albedo,stone,cliff*.80);grown*=1.-.9*cliff;${crowns?'lobe*=1.-.9*cliff;':''}
     // Where the distance takes its next step a house was cut in two along the slope: there it goes behind the trees.
     float step_=fract(log2(far_)*2.),seam=smoothstep(.0,.09,step_)*smoothstep(1.,.91,step_);
     float quarter=smoothstep(.46,.66,.6*bough(m_/260.+7.)+.4*bough(m_/90.+31.))*exp(-max(0.,el*57.3-3.2)*.42)*smoothstep(420.,640.,far_)*(1.-.9*cliff);
     for(int k=0;k<3;k++){vec2 z_=vec2(47.-9.*float(k),27.-5.*float(k)),g_=m_/z_+float(k)*vec2(.37,.61),i=floor(g_),h=vec2(lot_(i+7.+float(k)*13.),lot_(i*1.3+51.)),e=vec2(lot_(i+91.),lot_(i*1.7+23.));
      vec2 a_=(fract(g_)-.5-.4*(e-.5))*z_,w_=vec2(4.6+8.*h.y*h.y,3.0+4.2*e.x);float on=step(1.-.40*quarter,h.x)*seam;if(on<.02)continue;
      float wall_=clamp(.5-max(abs(a_.x)-w_.x,abs(a_.y)-w_.y)/pix,0.,1.),roof_=clamp(.5-max(abs(a_.x)-w_.x-.5+(a_.y-w_.y)*1.4,abs(a_.y-w_.y-.9)-.9)/pix,0.,1.)*step(e.y,.75),floor_=step(.32,fract((a_.y+w_.y)/2.9));
      vec3 paint_=mix(vec3(.40,.375,.33),e.x<.25?vec3(.38,.27,.19):vec3(.46,.44,.40),h.y)*(.7+.5*e.y);float pane=step(.45,fract(a_.x/2.3+e.y))*step(.35,floor_)*(1.-smoothstep(.5,1.6,pix));
      wall_*=on;roof_*=on;albedo=mix(albedo,vec3(.26,.13,.075)*(.8+.5*h.y),roof_);albedo=mix(albedo,paint_*(1.-.7*pane),wall_);N=normalize(mix(N,vec3(-ray.x/flat_,.55,-ray.z/flat_),max(wall_,roof_)));grown*=1.-max(wall_,roof_);${crowns?'lobe*=1.-max(wall_,roof_);':''}
      // The garden's own trees stand before the lower half of it.
      ${night?`for(int j=0;j<2;j++){vec2 t_=vec2(lot_(i+float(j)*5.+3.),lot_(i+float(j)*9.+61.));if(t_.x>${last?'.62':'.8'})continue;vec2 b_=a_-vec2((t_.x*3.2-1.)*w_.x*1.3,-w_.y+(t_.y*1.6)*w_.y);float s_=max(.55,pix*.62);
       lights_+=exp(-dot(b_,b_)/(s_*s_))*mix(vec3(1.,.74,.44),vec3(.95,.93,.86),step(.45,t_.y))*(.35+1.1*lot_(i+float(j)*3.+33.))*min(1.,1.5/(s_*s_))*${last?'.85':'1.3'};}`:''}
     }}`
// Hills are surveyed as angles from the ring. Round the horse, 690 metres off, they sank by a degree for a lens high up in a stand,
// behind the roofs they stand over in a photograph from that seat. Where a place is listed they stand round the lens, at its height.
// Dust in dry air is the colour of the ground: far ridges fade to a brownish grey, not to blue.
const arid=new Set(['alula'])
export function horizon(sky:T.Group,c:Course,p:Plate,rig:Rig,sun:T.Vector3,low:boolean){
 const site=c.circuit?.site??0,open=c.land?biomes[c.land]:undefined,free=open?undefined:views[stops[site].place??''],found=land.get(open?open.horizon??'':stops[site].place??''),shrub=open?undefined:scrubby[stops[site].place??'']
 if(!found)return false
 if(!open&&sunk.has(stops[site].place??''))return true
 const [colour,form,{low:e0,high:e1}]=found,rad=Math.PI/180
 const texture=(img:HTMLImageElement,shrink:number)=>{
  let source:TexImageSource=img
  if(shrink>1){const k=document.createElement('canvas');k.width=img.naturalWidth/shrink;k.height=img.naturalHeight/shrink;const x=k.getContext('2d')!;x.imageSmoothingQuality='high';x.drawImage(img,0,0,k.width,k.height);source=k}
  const t=new T.Texture(source);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return squeeze(t)
 }
 const map=texture(colour,low?2:1),slope=texture(form,low?2:1),plate=plateMap(p),rim=open||c.night||rig.dusk?null:skyRim(p,sun,rig)
 const wood_=!open&&!!rig.wooded&&!low&&!!heads&&leafy.has(stops[site].place??''),crowns_=wood_?texture(heads!,1):undefined;if(crowns_)crowns_.flipY=false
 const g=new T.BufferGeometry(),at:number[]=[],index:number[]=[],n=128,r=690
 for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;for(const e of open?[e0,e1]:[e0-3.6,e1+1.6])at.push(r*Math.sin(a),r*Math.tan(e*rad),-r*Math.cos(a));if(i){const k=2*i;index.push(k-2,k-1,k,k,k-1,k+1)}}
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index)
 // After sunset with a bright sky the ground has no sun left to outshine the air before it. A mountain two kilometres off would go as blue
 // as one at forty, but the air of a clear evening is thin, and in the photographs the rock is grey and the wood green.
 const risen=open?undefined:raised[stops[site].place??''],last=!!c.night&&!!spotFor(c)?.dusk,riviera=!open&&stops[site].place==='monaco'&&!low,day_=!open&&!c.night&&c.circuit?.hour!=='evening',thick=day_&&rig.milky?milk:undefined,farmed=day_&&rig.wooded?open_land[stops[site].place??'']:undefined
 const taller=day_?wood[stops[site].place??'']:undefined
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,fog:false,
  uniforms:{...(crowns_?{heads:{value:crowns_}}:{}),map:{value:map},slope:{value:slope},plate:{value:plate},rim:{value:rim},clouds:{value:new T.Vector3()},azimuth:{value:p.azimuth},bias:{value:p.bias},gain:{value:skyLevel(p,sun,rig)},span:{value:new T.Vector2(e0*rad,e1*rad)},
   sun:{value:sun.clone().normalize()},key:{value:last?new T.Vector3(.05,.05,.07):c.night?new T.Vector3(.20,.27,.42).multiplyScalar(spotFor(c)?.row==='blue'&&spotFor(c)?.floods?.34:spotFor(c)?.glow?.16:1):rig.dusk?/* the masts do not reach the hills */new T.Vector3(.20,.19,.22):new T.Vector3(...rig.tint).multiplyScalar(rig.sun)},fill:{value:last?rig.sky*.42:c.night&&spotFor(c)?.glow?rig.sky*.15:rig.sky},murk:{value:open?open.murk??1:(stops[site].murk??1)*(last?.2:c.night&&spotFor(c)?.glow?/* the plate is bright where the sun went down, and the woods against it are not */.06:c.circuit?.hour==='evening'?1.4:c.night?1:summer[stops[site].place??'']??1)}},
  // Where a park is drawn farther out than this ring of hills, the hills stay behind it.
  vertexShader:`varying vec3 look;void main(){vec3 ray=mat3(modelMatrix)*position;look=ray;vec3 at_=position;${risen?`at_.y*=1.+${(risen[2]-1).toFixed(2)}*smoothstep(${(risen[1]+22).toFixed(1)},${risen[1].toFixed(1)},abs(mod(degrees(atan(ray.x,-ray.z))-${risen[0].toFixed(1)}+540.,360.)-180.));`:''}gl_Position=${open?'projectionMatrix*modelViewMatrix*vec4(at_,1.)':'projectionMatrix*viewMatrix*vec4(cameraPosition+mat3(modelMatrix)*at_,1.)'};${free||behind.has(stops[site].place??'')?'gl_Position.z=gl_Position.w*.99998;':''}}`,
  fragmentShader:`varying vec3 look;vec3 ray;uniform vec3 clouds;uniform sampler2D map,slope,plate;${rim?'uniform highp sampler2D rim;':''}uniform float azimuth,bias,gain,fill,murk;uniform vec2 span;uniform vec3 sun,key;
   ${airShader}
   ${cloudShader}
   ${open?'':boughs+nearHaze}${wood_?headed:!open&&rig.wooded?crowned(rig.milky?.5:1):''}
   ${open?'':`// How far away the ground is that the survey has in this direction.
   float afar_(vec3 d,float lod_){float t=atan(d.x,-d.z)/6.2831853+.5,b=step(.5,t),e=(atan(d.y/length(d.xz))-span.x)/(span.y-span.x);return 200.*pow(500.,textureLod(slope,vec2((fract(t*2.)*${HALF}.+${PAD}.)/${HALF+2*PAD}.,1.-(b+1.-clamp(e,.002,.998))*.5),lod_).b);}
   float away(vec3 d){return afar_(d,2.);}
   ${wood_?`// Where the survey has what is drawn in a direction${taller?': the outline of the wood stands higher there than its ground':''}.
   vec2 spot_(vec3 d){float t=atan(d.x,-d.z)/6.2831853+.5,b=step(.5,t),u_=atan(d.y/length(d.xz))${taller?`/(1.+${taller[2].toFixed(2)}*smoothstep(${taller[0].toFixed(1)},${(taller[0]-7).toFixed(1)},t*360.-180.)*smoothstep(${taller[1].toFixed(1)},${(taller[1]+22).toFixed(1)},t*360.-180.))`:''},e=(u_-span.x)/(span.y-span.x);
    return vec2((fract(t*2.)*${HALF}.+${PAD}.)/${HALF+2*PAD}.,1.-(b+1.-clamp(e,.002,.998))*.5);}
   float raised_(vec3 d,float lod_){return 200.*pow(500.,textureLod(slope,spot_(d),lod_).b);}
   float woody_(vec3 a_){return smoothstep(-.02,.05,a_.g-a_.r)*smoothstep(.52,.38,a_.g);}`:''}
   // Whether it has ground there at all, or sky.
   float land_(vec3 d){float t=atan(d.x,-d.z)/6.2831853+.5,b=step(.5,t),e=(atan(d.y/length(d.xz))-span.x)/(span.y-span.x);return textureLod(map,vec2((fract(t*2.)*${HALF}.+${PAD}.)/${HALF+2*PAD}.,1.-(b+1.-clamp(e,.002,.998))*.5),1.).a;}`}
   void main(){
    ray=look;
    ${open?'':`// The survey was made from the middle of the ring. Whoever rides fifty metres to the side of it sees the near slope moved against the far
    // one, by five degrees and by none: find the direction in which the middle has what lies on this line of sight.
    float there_=1.,hid_=0.;${wood_?`
    // Every tree has its place on the hill. Measured with the distance of each dot of the survey their heads ran into one another like wet paint.
    vec3 calm_;float afar2_;{vec3 o=vec3(cameraPosition.x,cameraPosition.y-2.,cameraPosition.z);o*=min(1.,110./max(1.,length(o)));vec3 l=look/length(look.xz);afar2_=raised_(l,6.);afar2_=max(300.,afar2_-dot(o.xz,l.xz));calm_=o+l*afar2_;}`:''}
    {vec3 o=vec3(cameraPosition.x,cameraPosition.y-2.,cameraPosition.z);o*=min(1.,110./max(1.,length(o)));float w_=length(look.xz),D_=0.;vec3 l=look/w_;
     // A higher eye sees everything lower, so where the middle has clear sky there is nothing to look for.
     if(land_(l*vec3(1.,l.y>0.?.85:1.,1.))<.5)there_=0.;
     else{for(int i=0;i<3;i++){D_=max(300.,away(ray)-dot(o.xz,l.xz));ray=o+l*D_;}
      // From high up these three steps jump to and fro between a near wood and the sky behind it, and the hills hung over the horizon in rags.
      // But whatever stands higher in the survey is farther off, so halving the way finds the ground in any case. What lies hidden behind a
      // ridge gets the foot of the next one, and over the last ridge there is sky.
      if(abs(max(300.,away(ray)-dot(o.xz,l.xz))/D_-1.)>.2||land_(ray)<.5){float n_=8.2,f_=16.6,sky_=1.,hit_=0.;
       for(int i=0;i<9;i++){float h_=.5*(n_+f_),d_=exp2(h_);vec3 q_=o+l*d_;float open_=step(land_(q_),.5);if(open_<.5&&away(q_)-dot(o.xz,l.xz)<=d_){f_=h_;hit_=1.;}else{n_=h_;sky_=open_;}}
       D_=exp2(f_);ray=o+l*D_;
       // On the edge itself the survey mixes the ridge with what lies behind it, and drawn down over the hidden part that became pale streaks:
       // take the foot of the hill behind, a quarter of a degree higher or less, and
       // without its single dots, which would run down as threads.
       for(float k=.0045;k>.0007;k*=.86){vec3 foot_=ray+vec3(0.,k*length(ray.xz),0.);if(land_(foot_)>.9&&away(foot_)>1.3*D_){ray=foot_;hid_=1.;break;}}
       if(hit_<.5||sky_>.5&&(away(ray)-dot(o.xz,l.xz))*1.2<D_)there_=0.;}}
     ray*=w_/length(ray.xz);}`}
    float flat_=length(ray.xz),turn=atan(ray.x,-ray.z)/6.2831853+.5,rise=(atan(ray.y/flat_)${taller?`/(1.+${taller[2].toFixed(2)}*smoothstep(${taller[0].toFixed(1)},${(taller[0]-7).toFixed(1)},turn*360.-180.)*smoothstep(${taller[1].toFixed(1)},${(taller[1]+22).toFixed(1)},turn*360.-180.))`:''}-span.x)/(span.y-span.x);
    // The turn is cut in two and stacked. Keep the scale through the cut.
    vec3 gx=dFdx(look),gy=dFdy(look);vec2 across=vec2(-ray.z,ray.x)/(flat_*flat_)/6.2831853;
    float back=step(.5,turn),u=(fract(turn*2.)*${HALF}.+${PAD}.)/${HALF+2*PAD}.;
    vec2 k=vec2(${(2*HALF/(HALF+2*PAD)).toFixed(6)},.5/(span.y-span.x)),at=vec2(u,1.-(back+1.-clamp(rise,.002,.998))*.5);
    vec2 dx=vec2(dot(gx.xz,across),gx.y/flat_)*k,dy=vec2(dot(gy.xz,across),gy.y/flat_)*k;
    ${rig.wooded?`// Crowns against the sky: round heads of every size, and gaps between them.
    {float a=turn*714.,i=floor(a),b_=0.;for(float k=-1.;k<=1.;k++){float h=lot_(vec2(i+k,3.)),d=(a-i-k-.5-(lot_(vec2(i+k,9.))-.5)*.8)/(.50+.40*h);b_=max(b_,sqrt(max(0.,1.-d*d))*(.45+.55*h));}
     rise+=(1.-b_-.16*(bough(vec2(a*3.1,1.))-.5)-.10*(bough(vec2(a*8.3,5.))-.5))*${((wood_?.0085:.006)*rig.wooded).toFixed(5)}/(span.y-span.x);${rig.milky?'rise+=((.55-bough(vec2(a*.37,9.))*.75-.35*bough(vec2(a*1.31,17.)))*.0125+(.5-bough(vec2(a*.071,29.)))*.014)/(span.y-span.x);':''}}`:''}
    ${riviera?`{float a=turn*3100.,i=floor(a),b_=0.;for(float k=-1.;k<=1.;k++){float h=lot_(vec2(i+k,3.)),d=(a-i-k-.5-(lot_(vec2(i+k,9.))-.5)*.8)/(.45+.50*h);b_=max(b_,sqrt(max(0.,1.-d*d))*(.35+.65*h*h));}
     rise+=(1.-b_-.3*(bough(vec2(a*3.1,1.))-.5))*${(.0024).toFixed(4)}*smoothstep(.35,.62,bough(vec2(a*.045,4.)))/(span.y-span.x);}`:''}
    ${open?'dx*=1.5;dy*=1.5;':rig.wooded?`float grown=0.,lobe=0.,cell=.01,px=1.;vec3 n_=vec3(0.,.2,1.),k_=vec3(0.,0.,1.)${wood_?',one_=vec3(.2),two_=vec3(.2)':''};vec2 own_=vec2(.5),mid_=vec2(0.),way=${wood_?'vec2(atan(calm_.x,-calm_.z)+3.14159265,atan(calm_.y/length(calm_.xz)))':'vec2(turn*6.2831853,atan(ray.y/flat_))'};
    ${wood_?`// Along the skyline half of every dot is sky, and the last trees stood there black and smooth: they take what the survey has a little below them.
    vec2 tap_=at-vec2(0.,${(.0042/2/((e1-e0)*rad)).toFixed(5)});`:''}
    {vec3 a_=${wood_?'textureLod(map,tap_,2.)':'textureGrad(map,at,dx*2.,dy*2.)'}.rgb;cell=${riviera?'8':wood_?'9':stops[site].place==='aachen'?'16':'14'}./exp2(floor(log2(${wood_?'afar2_*(1.+.5*(bough(way*170.)-.5))':'200.*pow(500.,textureGrad(slope,at,dx*6.,dy*6.).z)'})*2.)/2.+.25);px=length(gx+gy)/flat_/cell;
     grown=smoothstep(-.02,.05,a_.g-a_.r)*smoothstep(.52,.38,a_.g);lobe=grown*(1.-smoothstep(${wood_?'.35,.85':'.22,.55'},px));
     // Clumps of leaves on every crown, a third as wide as it is.
     if(${wood_?'px<.85':'lobe>.01'}){${wood_?`// A tree stands or does not stand: whether the survey has wood is asked where its middle is, and never cuts a piece out of a crown.
      lobe=(1.-smoothstep(.35,.85,px))*crown_(way,cell,px,one_,two_,own_,mid_);`:'lobe*='}${wood_?`if(lobe>0.){float t_=mid_.x-3.14159265;lobe*=smoothstep(.35,.65,woody_(textureLod(map,spot_(vec3(sin(t_),tan(mid_.y),-cos(t_))),2.).rgb));grown=max(grown,lobe);}`:`crown_(way,cell,n_,own_);${low?'':'vec2 j_;if(px<.16)crown_(way+n_.xy*.0006+7.,cell*.36,k_,j_);'}`}}
     dx*=mix(1.,3.2,grown);dy*=mix(1.,3.2,grown);}`:`float grown=0.,clump=.5;
    {vec3 a_=textureGrad(map,at,dx*2.,dy*2.).rgb;float d_=exp2(floor(log2(200.*pow(500.,textureGrad(slope,at,dx*2.,dy*2.).z))*1.5)/1.5+.33),px=length(gx+gy)/flat_*d_;
     grown=smoothstep(-.02,.05,a_.g-a_.r)*smoothstep(.52,.38,a_.g)*(1.-smoothstep(1.2,4.5,px))*smoothstep(.985,.94,rise)*smoothstep(.0,.04,rise);
     if(grown>.01${stops[site].place==='newyork'?'&&false':''}){vec2 q=vec2(turn*6.2831853,atan(ray.y/flat_))*d_;float A=bough(q*.17+3.7),B=bough(q*.17+vec2(41.3,9.1)),C=bough(q*.52+7.9),D=bough(q*.52+vec2(12.7,53.9)),E=bough(q*1.35+2.3);
      // Never through the cut or over the edge of the strip.
      at.x+=(3.6*(A-.5)+2.6*(C-.5))/6.2831853*k.x*grown/d_;at.y=1.-(back+1.-clamp(rise+(4.4*(B-.5)+2.8*(D-.5)+1.2*(E-.5))*grown/d_/(span.y-span.x),.004,.996))*.5;clump=.42*C+.33*D+.25*E;}}`}
    ${open?'':'if(hid_>.5){dx=vec2(.0016,0.);dy=vec2(0.,.0016);}\n'}vec4 c=textureGrad(map,at,dx,dy);${open?'':'if(hid_>.5)c.a=1.;'}${wood_?'c.rgb=textureGrad(map,tap_,dx,dy).rgb;':''}${open?'':/* It hangs down three degrees farther than the survey, for eyes high up; from below there is nothing in that part. */`c.a*=step(rise,.999)*step(${(-.6/(e1-e0)).toFixed(4)},rise)*there_;`}${free?`c.a*=smoothstep(${free[1].toFixed(1)},${(free[1]+1.6).toFixed(1)},abs(turn*360.-180.-(${free[0].toFixed(1)})));`:''}${open?.own?`{float off=abs(mod(turn*360.-180.-${open.own[0].toFixed(1)}+540.,360.)-180.);c.a*=1.-(1.-smoothstep(${(open.own[1]*.72).toFixed(1)},${open.own[1].toFixed(1)},off))*smoothstep(.012,.030,atan(ray.y/flat_));}`:''}if(c.a<.01)discard;
    vec3 f=textureGrad(slope,${wood_?'tap_':'at'},dx${open?'*1.7':''},dy${open?'*1.7':''}).rgb;
    vec3 albedo=pow(c.rgb,vec3(2.2))*${((open?1:tone[stops[site].place??'']??1)/1.6).toFixed(4)}${open?.dye?`*vec3(${open.dye.map(v=>v.toFixed(2)).join(',')})`:shrub?`*vec3(${shrub.slice(1).map(v=>v.toFixed(2)).join()})`:''},N=vec3(f.x*2.-1.,0.,f.y*2.-1.)${open?'*.8':shrub?'*'+shrub[0].toFixed(2):''};N.y=sqrt(max(.02,1.-dot(N.xz,N.xz)));
    float far_=200.*pow(500.,f.z);${wood_?`
    // A tree is as far away as its middle, so the air before it is the same from its foot to its top.
    if(lobe>.01){float t_=mid_.x-3.14159265;vec3 m_=vec3(sin(t_),tan(mid_.y),-cos(t_));far_=mix(far_,raised_(m_,2.),lobe);N.y=mix(N.y,.8,lobe);}`:''}${farmed?`
    float tilled=0.,stem_=0.;vec3 crop=vec3(0.),head_=vec3(0.);
    {float h_=turn*360.-180.,e_=atan(ray.y/flat_)*57.29578,H_=max(8.,cameraPosition.y),pix_=max(length(gx+gy)/flat_*.5,1e-5);
     // How far one sees over flat land at this angle from where the lens stands, as far as the first houses of the next village.
     float t_=-tan((e_-.10)/57.29578),d_=min(${farmed[2].toFixed(1)}*1.3,H_/max(.0035,t_));
     vec2 l_=look.xz/length(look.xz),o1_=cameraPosition.xz,w_=o1_+l_*d_;w_=mat2(.891,.454,-.454,.891)*w_+22.*(vec2(bough(w_*.004),bough(w_*.004+9.))-.5);
     vec2 cell_=vec2(310.,190.),i_=floor(w_/cell_);w_.x+=(lot_(vec2(i_.y,5.))-.5)*200.;i_=floor(w_/cell_);float kind_=lot_(i_+3.);
     crop=kind_<.40?vec3(.36,.43,.13):kind_<.62?vec3(.47,.47,.19):kind_<.84?vec3(.25,.35,.09):vec3(.15,.23,.06);
     crop*=(.86+.28*bough(w_*.03))*(.95+.05*sin(w_.x*.35));
     float in_=smoothstep(${farmed[0].toFixed(1)},${(farmed[0]+7).toFixed(1)},h_)*smoothstep(${farmed[1].toFixed(1)},${(farmed[1]-9).toFixed(1)},h_);
     tilled=in_*smoothstep(.22,.06,e_+.16*(bough(vec2(turn*130.,2.))-.5));far_=mix(far_,430.+.36*d_,step(.5,tilled));
     // The woods on the far edge of the valley stand in kilometres of white evening air, one low back behind the other.
     far_=mix(far_,far_*2.1+1200.,in_*(1.-tilled)*smoothstep(1.7,.9,e_));
     // The survey is cut down to the horizon over the valley. At both ends it falls to it as the back of a hill does, not in a wall.
     {float s_=max(smoothstep(${(farmed[0]+8).toFixed(1)},${(farmed[0]-17).toFixed(1)},h_),smoothstep(${(farmed[1]-8).toFixed(1)},${(farmed[1]+17).toFixed(1)},h_)),most_=.56+4.*s_/(1.02-s_)*(.86+.28*bough(vec2(turn*70.,4.)))+.20*(bough(vec2(turn*620.,8.))-.5)*smoothstep(0.,.1,s_);
      c.a*=1.-(1.-tilled)*smoothstep(-.06,.06,e_-most_);}
     // Where the survey ends or has a hole, the ridges behind it go on.
     float past_=step(c.a,.5)*step(${(farmed[0]-14).toFixed(1)},h_)*step(h_,${(farmed[1]+14).toFixed(1)});
     if(tilled<.5&&max(in_,past_)>.5)for(int j=0;j<3;j++){float f_=float(j),R_=3000.-950.*f_,s1_=dot(o1_,l_),t1_=sqrt(max(1.,R_*R_-dot(o1_,o1_)+s1_*s1_))-s1_;vec2 p1_=o1_+l_*t1_;float u_=atan(p1_.x,-p1_.y)*57.29578,c_=u_*(4.2+1.6*f_),b_=0.;for(float m=-1.;m<=1.;m++){float i2_=floor(c_)+m,a_=lot_(vec2(i2_,f_+31.)),o_=(c_-i2_-.5-(lot_(vec2(i2_,f_+37.))-.5)*.7)/(.6+.5*a_);b_=max(b_,sqrt(max(0.,1.-o_*o_))*(.4+.6*a_));}
      float back_=(.99-.27*f_)+(.62-.12*f_)*(bough(vec2(u_*.085+f_*5.3,f_*3.))-.5)+.20*(bough(vec2(u_*.31+f_*9.1,7.))-.5)+(.075+.030*f_)*(b_-.6)-(H_-13.)/t1_*57.29578;
      if(e_<back_&&e_>-.1){float n0_=bough(vec2(u_*7.,e_*13.+f_*4.)),n1_=bough(vec2(u_*23.,e_*31.+f_));crop=mix(vec3(.050,.078,.028),vec3(.092,.124,.042),n0_)*(.62+.6*n1_)*(.72+.5*smoothstep(.35,0.,back_-e_));stem_=.4;tilled=1.;c.a=1.;far_=3000.-950.*f_-260.*n0_;}}
     // Rows of trees along the borders, one behind the other. Each stands on its own piece of ground and as high as a tree is, so they pass before
     // one another and before the fields when the lens moves or rises.
     float D_=${farmed[2].toFixed(1)}*1.1;
     for(int k=0;k<8;k++){float f_=float(k),s1_=dot(o1_,l_),t1_=sqrt(max(1.,D_*D_-dot(o1_,o1_)+s1_*s1_))-s1_;vec2 p1_=o1_+l_*t1_;float u_=atan(p1_.x,-p1_.y)*57.29578,x_=u_/57.29578*D_,D1_=t1_*(1.+.10*sin(u_*.11+f_*2.1)+.05*sin(u_*.37+f_*4.7)),foot_=-H_/D1_;
      float here_=smoothstep(.50,.64,.62*bough(vec2(x_/(120.+D_*.05)+f_*7.3,f_*3.1))+.38*bough(vec2(x_/38.+f_*3.7,1.7)));
      if(here_>.01){float top_=-1.,q_=x_/8.5,n0_=0.,own2_=.5;for(float m=-1.;m<=1.;m++){float c_=floor(q_)+m,a_=lot_(vec2(c_,f_+3.)),r_=.62+.50*a_,o_=(q_-c_-.5-(lot_(vec2(c_,f_+9.))-.5)*.7)/r_,b_=sqrt(max(0.,1.-o_*o_))*(5.+7.5*a_*a_+(a_>.93?7.:0.));if(b_>top_){top_=b_;n0_=o_;own2_=a_;}}
       top_=top_*here_+1.7*(bough(vec2(x_*.9,f_))-.5)+.9*(bough(vec2(x_*2.3,f_+5.))-.5);
       float up_=(tan(e_/57.29578)-foot_)*D1_,w1_=max(pix_*D1_,.15),on_=smoothstep(-w1_,w1_,up_)*smoothstep(w1_,-w1_,up_-top_)*in_;
       if(on_>.5){float v_=clamp(up_/max(top_,1.),0.,1.),g_=bough(vec2(x_*.8,up_*1.1+f_*5.)),l_=bough(vec2(x_*2.6,up_*3.1+f_));
        head_=normalize(vec3(n0_*.9+.9*(g_-.5),v_*1.3-.35+.8*(l_-.5),.45));crop=mix(vec3(.040,.066,.022),vec3(.082,.112,.034),own2_)*(.45+.75*v_)*(.62+.76*g_);stem_=1.;tilled=1.;far_=max(D1_,300.);}}
      D_*=.805;}}
    if(c.a<.01)discard;`:''}
    ${stops[site].place==='newyork'?`// The survey took the swell of the harbour and the trees of the island itself for land. What lies over the water is built: web/arena/newyork-shore.ts.
    {float a_=turn*360.-180.;if(far_<1500.||a_<-100.||a_>138.)discard;}`:''}
    ${riviera?'vec3 lights_=vec3(0.);'+terraces(!!c.night,last,!!rig.wooded):''}
    ${shrub?`// Kermes oak and lentisk as high as a man, grown together to a coat with holes in it: grey green, the pale stone only in the holes and along the
    // edges. A single bush is no wider than a dot from here, so what one sees is their clumps, some as large as a house.
    {vec2 q=vec2(turn*6.2831853,atan(ray.y/flat_)*1.35)*mat2(.87,.5,-.5,.87);float px=length(gx+gy)/flat_,tone_=dot(albedo,vec3(.3,.6,.1)),rock_=tone_;
     // The survey has the shade of its own morning in it.
     albedo*=mix(1.,.20/max(tone_,.02),.46);
     float A=bough(q*62.),B=bough(q*190.+7.3),C=bough(q*520.+vec2(31.,3.));
     // Seen from high up the foot of a hill is foreshortened, and clumps would run down it like rain.
     {vec2 a_=dFdx(q),b_=dFdy(q);float s_=length(a_),r_=length(b_),even_=smoothstep(.12,.55,min(s_,r_)/max(max(s_,r_),1e-9));A=mix(.5,A,even_);B=mix(.5,B,even_);C=mix(.5,C,even_);}
     float fine_=clamp(1.7-px*560.,0.,1.),mid_=clamp(1.7-px*200.,0.,1.);
     float bare_=smoothstep(.10,.30,tone_)*.24+.26*(A-.5)+.24*mid_*(B-.5)+.50*fine_*(C-.5),coat=1.-smoothstep(-.04,.46,bare_);
     albedo=mix(albedo*vec3(1.06,1.02,.96),vec3(.056,.064,.047)*(.84+.32*mix(.5,B,mid_))*(.72+.56*mix(.5,C,fine_)),coat*.92);
     // Where the hill has been quarried nothing grows: benches of pale rock, a shadow under the edge of each, runs of loose stone.
     float cut_=smoothstep(.165,.235,rock_);
     if(cut_>.01){vec2 m_=vec2(turn*6.2831853,atan(ray.y/flat_))*exp2(floor(log2(far_)*2.)/2.+.25);float b_=fract(m_.y/13.+.9*bough(m_*vec2(.018,.01)+3.)),s_=bough(m_*vec2(.16,.03)+9.),r_=bough(m_*vec2(.035,.05)+21.);
      albedo=mix(albedo,mix(vec3(.200,.166,.142),vec3(.275,.242,.214),.55*r_+.45*s_)*(1.-.42*smoothstep(.76,.92,b_)*(1.-smoothstep(.93,1.,b_)))*(.86+.2*smoothstep(0.,.25,b_)),cut_);}}`:''}
    // The mean of a lit and a shaded half never falls quite to nothing.
    float face=dot(N,sun);face=face>0.?face:0.;
    // The clouds that pass over the ring throw their shade on the hills as well, larger and farther apart: it is what tells one ridge from the next.
    float shade_=cloudShade(vec3(floor(clouds.r)+min(.9,fract(clouds.r)+.10),clouds.g*.47,clouds.b),vec3(ray.x,0.,ray.z)/flat_*far_);
    ${open?'':rig.wooded?`// The side of a crown that has the sun, its top under the sky, and the dark between it and the next. The survey says where there is wood; the leaves have the green of July.
    {vec2 h_=ray.xz/flat_,z_=way/length(gx+gy)*flat_,f_=vec2(bough(z_*.36),bough(z_*.36+41.))-.5;vec3 m_=normalize(vec3(n_.xy,.8*n_.z)+vec3(.9*k_.xy+.9*f_,0.));
     ${wood_?`// The sun seen from the tree: how much of it comes from each of the six sides.
     {vec3 s_=vec3(dot(sun.xz,vec2(-h_.y,h_.x)),sun.y,-dot(sun.xz,h_)),w_=s_*s_;face=mix(face,2.3*((s_.x>0.?one_.r:one_.g)*w_.x+one_.b*w_.y+(s_.z>0.?two_.r:two_.g)*w_.z),lobe);}`:`face=mix(face,clamp(.06+1.25*dot(normalize(vec3(-h_.y,0.,h_.x)*m_.x+vec3(0.,m_.y*.85+.22,0.)-vec3(h_.x,0.,h_.y)*m_.z*.8),sun),0.,1.3),lobe${rig.milky?'*.92':''});`}
     float deep_=${wood_?`mix(.8,.28+2.2*two_.b,lobe)${rig.milky?'*mix(1.12,.74,smoothstep(2.5,9.,way.y*57.3));':';'}`:''}${rig.milky?`${wood_?'':`mix(.18,1.22,smoothstep(-.8,.75,n_.y+.3*f_.y))*mix(.62,1.14,smoothstep(-.8,.5,k_.y))*mix(1.12,.74,smoothstep(2.5,9.,way.y*57.3));`}
     // Folds in the hill, and stands of another age: through white air one sees those before one sees a tree.
     {vec2 w_=way/cell;float fold_=.62*bough(w_*vec2(.085,.21)+vec2(3.,.09*w_.x))+.38*bough(w_*vec2(.31,.52)+19.);deep_*=mix(.52,1.42,smoothstep(.24,.78,fold_))*(.72+.5*own_.x);}`:wood_?'':'mix(.20,1.10,smoothstep(-.9,.35,n_.y+.5*f_.y))*mix(.505,1.135,smoothstep(-.8,.5,k_.y));'}
     albedo=mix(albedo,mix(${rig.milky?'vec3(.056,.086,.038),vec3(.076,.108,.045)':'vec3(.052,.083,.033),vec3(.108,.130,.050)'},own_.x*own_.x)*(.80+.36*own_.y)*deep_*(lobe<.5*grown?.6:1.),grown*mix(.55,1.,lobe));}`:'face=mix(face,clamp(.25+.75*face+2.1*(clump-.5),0.,1.)*(.35+.65*smoothstep(-.1,.5,face+.3)),grown);albedo*=mix(1.,.52+.96*clump,grown);'}
    ${farmed?`// A standing crop has the low sun on its stalks and through its ears, not on a flat floor.
    albedo=mix(albedo,crop,tilled);N=normalize(mix(N,vec3(0.,1.,0.),tilled));face=mix(face,min(1.,sun.y+.55*sqrt(1.-sun.y*sun.y)),tilled);
    // Before the sun a tree is dark with a bright edge, and its thin top lets the light through.
    if(stem_>.5){vec2 g_=ray.xz/flat_;vec3 out_=vec3(-g_.y,0.,g_.x)*head_.x+vec3(0.,head_.y,0.)-vec3(g_.x,0.,g_.y)*head_.z;face=clamp(dot(normalize(out_),sun),0.,1.)*1.1+.55*max(0.,dot(normalize(ray),sun))*smoothstep(.1,.9,head_.y+.5*abs(head_.x));}`:''}
    vec3 lit=albedo*.3183*(key*shade_*(face*.94+.02)+fill*${last||shrub?'vec3(.98,1.,1.02)':'vec3(.86,1.,1.22)'}*(.62+.38*N.y)+(key*sun.y+fill)*vec3(.050,.048,.036)*(1.-N.y));
    ${rig.wooded?`{float g_=dot(lit,vec3(.2126,.7152,.0722)),dim_=${rig.wooded.toFixed(2)}*smoothstep(.10,.02,g_)*(1.-grown);lit=mix(lit,g_*vec3(.86,1.,.80)*(1.+1.6*dim_),.75*dim_);}`:''}
    ${open||rig.wooded?'':'// Under a blue sky the survey\'s dark woods came out as teal. In the photographs they are a grey green.\n    {float g_=dot(lit,vec3(.2126,.7152,.0722));lit=mix(lit,g_*vec3(.94,1.03,.70)*(1.+1.3*smoothstep(.12,.02,g_)),.85*grown);}'}
    vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*murk);
    ${open||c.night?'':`through=min(through,1.-airTaken_(far_,${rig.haze.toFixed(5)}));`}
    ${thick?`through=min(through,exp(-far_*vec3(.94,1.,1.10)*${thick.toExponential(2)}*mix(.30,1.75,smoothstep(.60,.95,dot(normalize(ray),sun)))));`:''}
    ${open||rig.wooded?'':'through=mix(through,vec3(dot(through,vec3(.3,.5,.2))),.65*grown);'}
    ${open?'// Mist lies at the foot of the hills.\n    through*=mix(.22,1.,smoothstep(-.004,.030,atan(ray.y/flat_)+.006*sin(turn*61.)+.004*sin(turn*173.+2.)));':''}
    vec2 d=ray.xz/flat_;vec2 s_=vec2(-d.y,d.x);vec3 veil=(air(normalize(d+.16*s_),.07)+air(normalize(d-.16*s_),.07)+air(normalize(d+.06*s_),.10)+air(normalize(d-.06*s_),.10)+air(normalize(d+.30*s_),.085)+air(normalize(d-.30*s_),.085))*.15;${rig.blue&&(rig.relief??1)!==1?`veil*=pow(clamp(dot(veil,vec3(.2126,.7152,.0722))/gain*3.14159,.05,60.),${(rig.relief!-1).toFixed(3)});`:''}${open?'veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,.66)*vec3(1.05,1.,.95);':arid.has(stops[site].place??'')?'veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,.22)*vec3(1.05,.99,.94);':dusty[stops[site].place??'']&&c.circuit?.hour!=='evening'?`veil=mix(vec3(dot(veil,vec3(.3,.6,.1))),veil,${dusty[stops[site].place!].toFixed(2)})*vec3(.97,.92,.83);`:''}
    ${rig.wooded?`veil=mix(veil,vec3(.93,1.,1.06)*dot(veil,vec3(.2126,.7152,.0722)),${(.6*rig.wooded).toFixed(2)});`:open?'':'veil=mix(veil,vec3(.95,1.,1.05)*dot(veil,vec3(.2126,.7152,.0722)),.7*grown);'}
    // Looking towards the sun, the near air is brighter than the sky behind. When the sun is low, no hill is brighter than
    // the sky over it: those before the sun stand in their own shade.
    // At noon neither: far enough away a hill ends in the colour of the sky behind it. The cape beyond the harbour of Monaco was whiter and passed for snow.
    float low_=1.-smoothstep(.12,.42,sun.y),towards=max(0.,dot(normalize(ray),sun));
    veil*=1.+.35*(1.-low_)*pow(towards,6.);
    {float up_=atan(ray.y/flat_)+.05;vec3 behind=air(d,up_);${rig.wooded?`// The edge of a cloud behind the ridge is no edge in the haze before it.
     behind=behind*.24+(air(normalize(d+.09*s_),up_)+air(normalize(d-.09*s_),up_)+air(normalize(d+.21*s_),up_)+air(normalize(d-.21*s_),up_))*.19;`:''}float over=dot(veil,vec3(.3,.6,.1))/max(1e-4,dot(behind,vec3(.3,.6,.1)));${thick?`veil=dot(veil,vec3(.2126,.7152,.0722))*mix(vec3(.82,1.02,1.09),vec3(1.0,1.02,.88),smoothstep(.72,1.,towards));over=dot(veil,vec3(.3,.6,.1))/max(1e-4,dot(behind,vec3(.3,.6,.1)));veil*=min(1.,.95/max(.01,over));`:'veil*=mix(1.,min(1.,(.66-.14*towards)/max(.01,over)),low_);'}}
    ${rim&&!thick?`{float x_=fract((atan(d.y,d.x)-azimuth)/6.2831853)*64.-.5;vec3 end_=mix(texture2D(rim,vec2((floor(x_)+.5)/64.,.5)).rgb,texture2D(rim,vec2((floor(x_)+1.5)/64.,.5)).rgb,fract(x_));float y_=dot(veil,vec3(.2126,.7152,.0722)),e_=dot(end_,vec3(.2126,.7152,.0722)),k_=smoothstep(.80,1.15,y_/max(1e-4,e_));veil=mix(veil,end_*.95,k_*(1.-low_));}`:''}
    vec3 towns=vec3(0.);
    ${riviera?'towns=lights_;':c.night&&!open?`// Farms and villages have their lamps on, thickest at the foot of the hills.
    {float el=atan(ray.y/flat_)*57.29578,a=turn*360.;vec2 q=vec2(a/.11,el/.09),i=floor(q),o=fract(q)-.5;float r1=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),r2=fract(sin(dot(i,vec2(269.5,183.3)))*43758.5453);
     float crowd=.5+.5*sin(a*.21+1.)*sin(a*.083+2.);crowd*=.5+.5*sin(a*1.7+3.*sin(a*.6));float p=${c.circuit?.site===6?'/* Monaco climbs its mountain: rows of lamps up to the last terrace. */.62*mix(crowd,1.,'+(last?'.06':'.35')+')*exp(-max(0.,el-4.)*.34)*smoothstep(420.,900.,far_)':'.34*crowd*exp(-max(0.,el-.4)*.42)*smoothstep(700.,1500.,far_)'}*smoothstep(-.5,-.1,el);
     vec2 at_=(o-vec2(r2-.5,fract(r1*7.)-.5)*.6)*vec2(.11,.09);float px=length(vec2(length(gx),length(gy)))/flat_*57.3;float s=max(.006,px*.55);
     towns=step(1.-p,r1)*exp(-dot(at_,at_)/(s*s))*mix(vec3(1.5,.86,.36),vec3(1.1,1.1,1.),step(.8,r2))*(.4+.9*r2)*min(1.,.011/s)${last?'*.34':''};}`:''}
    vec3 sum_=(lit*through+veil*(1.-through)${dimmed[stops[site].place??'']&&!open?'*'+dimmed[stops[site].place!].toFixed(2):''})${last?stops[site].place==='monaco'?'*vec3(.54,.60,1.55)':'*vec3(.62,.66,1.25)':''}+towns;${rig.dusk?`// Under a mauve sky the far slopes are slate, not blue.\n    sum_=mix(sum_,dot(sum_,vec3(.2126,.7152,.0722))*${shrub?'vec3(1.02,.92,1.30)':'vec3(1.06,.97,1.10)'},${shrub?.86:.62})*${shrub?.78:.80};${rig.ember?`
    // The last light has gone from the ground, and the air before it is the colour of slate and lavender. That holds on the side where the sun went
    // down. On the other the mountain is near and stands with its back to nothing: dark plum, one sees its scrub, its ribs and the paths on it (0132).
    {vec2 w_=vec2(${Math.sin(rig.ember.at*Math.PI/180).toFixed(4)},${(-Math.cos(rig.ember.at*Math.PI/180)).toFixed(4)});float side_=smoothstep(-.3,.9,dot(normalize(ray.xz),w_)),own_=clamp(dot(albedo,vec3(.2126,.7152,.0722))/.054,.25,2.6);
     // The folds as one sees them from two miles off: the lie of the land over a hundred metres counts, single bushes little.
     vec2 lie_=.65*(textureGrad(slope,at,dx*10.,dy*10.).xy*2.-1.)+.35*N.xz;float patch_=clamp(dot(pow(textureGrad(map,at,dx*10.,dy*10.).rgb,vec3(2.2)),vec3(.2126,.7152,.0722))/.128,.3,2.4);
     vec3 slate_=mix(vec3(.0160,.0125,.0200),vec3(.0215,.0200,.0370),side_),plum_=vec3(.0093,.0070,.0086)*pow(patch_,.32)*pow(own_/patch_,.30)*clamp(.62+2.6*dot(lie_,w_),.30,1.75);
     sum_=mix(mix(slate_,plum_,exp(-far_/14000.)),mix(sum_*.55,slate_,.78),side_);}`:''}`:''}
    ${riviera&&last?`// The rock and the houses keep the last of the sky when the wood is black already (0059).
    sum_*=mix(.72,2.7,smoothstep(.05,.27,dot(albedo,vec3(.3,.6,.1))));`:''}
    ${riviera&&!c.night&&c.circuit?.hour!=='evening'?`// In the afternoon the sun stands behind Mont Agel: its wood is dark, slate blue high up and warmer above the last houses (63, 83, 114 and 65, 77, 89 on 0183).
    sum_*=mix(vec3(.86,.72,.68),vec3(.68,.68,.79),smoothstep(.17,.25,atan(ray.y/flat_)));
    // Its limestone is pale and cool in that shade, neither pink nor brown: 150, 163, 184 beside a wood of 62, 82, 110.
    {float pale_=smoothstep(.105,.24,dot(albedo,vec3(.3,.6,.1)))*(1.-smoothstep(.02,.07,albedo.r-albedo.b-.03));sum_=mix(sum_,dot(sum_,vec3(.2126,.7152,.0722))*vec3(.96,1.,1.16)*1.42,pale_*.85);
     // Left of the Rue Grimaldi one looks nearer to the sun, and the same hill is half as light again through lit air: 80, 100, 126 at the edge of 0183
     // and 82, 108, 149 in its middle, where the right half has 67, 87, 119.
     sum_=mix(sum_,veil,.14*smoothstep(.02,.34,atan(ray.x,ray.z))*smoothstep(1.7,1.1,atan(ray.x,ray.z)));}`:''}
    gl_FragColor=vec4(sum_,c.a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true
 m.addEventListener('dispose',()=>{map.dispose();slope.dispose();plate.dispose();rim?.dispose()})
 const mesh=new T.Mesh(g,m);mesh.name='Surveyed horizon';mesh.renderOrder=-20;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false
 // The place of the clouds is in the colour of this lamp, see light/clouds.ts.
 let lamp:T.DirectionalLight|undefined
 mesh.onBeforeRender=(_,scene)=>{lamp??=scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined;if(lamp)m.uniforms.clouds.value.set(lamp.color.r,lamp.color.g,lamp.color.b)}
 sky.add(mesh);return true
}
