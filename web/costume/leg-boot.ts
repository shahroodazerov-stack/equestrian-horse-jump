// Boots for the horse's legs. Over fences: a shell of hard plastic, moulded in one piece round the
// tendons, with slots that let the air through, lambskin at its edge and straps of woven elastic.
// At home: soft boots of neoprene all round. The shapes come from shell() and brushing() in
// tools/assets/horse/tack.py. There trim.g is 0 on the edge, .4 on a strap and 1 on the shell.
import * as T from 'three'
import {weave} from '../cloth'
import {dress} from './leather'

const plain=0x151313 // the boots that everybody has at first, see content/wardrobe.ts
// Whoever has not chosen a colour rides in that of the saddle cloth, only darker. Under a white cloth the boots stay black.
export function bootColours(chosen:T.Color,cloth:T.Color,binding:T.Color){
 const pale=cloth.getHSL({h:0,s:0,l:0}).l>.5,black=new T.Color().setRGB(.020,.019,.019)
 return {shell:chosen.getHex()!==plain?chosen:pale?black:cloth.clone().lerp(black,.35),stripe:pale?cloth:binding}
}
// hard: a shell with lambskin. second: the stripes in the straps.
export function legBoot(tone:T.Color,second:T.Color,hard:boolean){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:hard?.30:.72,specularIntensity:.9,sheen:.25,sheenRoughness:.6,sheenColor:new T.Color(.30,.29,.27),side:T.DoubleSide})
 dress(m,hard?'shell':'soft',{plush:{value:weave('plush')},hideTile:{value:weave('hide')},tone0:{value:tone},tone1:{value:second},wool0:{value:hard?new T.Color(.56,.49,.385):tone.clone().multiplyScalar(.8)},soilTone:{value:new T.Color(0x6b553b)}},`
  uniform sampler2D plush,hideTile;uniform vec3 tone0,tone1,wool0,soilTone;vec3 pl_;float strap_,wool_,shell_,hole_;
  float box_(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  // Way to the nearest air slot. They stand in two rows on each side, one above the other.
  float slots(vec2 p){float x=abs(p.x),row=x<.060?0.:1.;vec2 q=vec2(x-(row<.5?.0505:.0700),mod(p.y+.0045*row,.0110)-.0055);return box_(q,vec2(.0072,.00165),.0016);}
  // Height of the moulded shell in metres: a pad behind the tendon, slots with a raised lip.
  float cast_(vec2 p,float edge){
   float pad=abs(p.x)-.0310,in_=smoothstep(.022,.026,edge),s=slots(p);
   return .0011*smoothstep(.0012,-.0012,pad)-.0008*exp(-pad*pad/2.4e-6)+in_*(.0007*exp(-(s-.0011)*(s-.0011)/7e-7)-.0022*smoothstep(.0003,-.0006,s));}
 `,`
  strap_=smoothstep(.38,.36,trim.a)*step(.2,trim.g);wool_=step(trim.g,.2);shell_=(1.-strap_)*(1.-wool_);
  float edge=trim.r*.1,px_=max(length(fwidth(at)),1e-5);pl_=texture2D(plush,at*(wool_>.5?vec2(17.,30.):vec2(9.))).rgb;
  float worn_=texture2D(hideTile,at*1.9+.21).b,fine_=texture2D(hideTile,at*vec2(5.,2.3)+.6).b,low_=smoothstep(.44,.16,at.y);
  hole_=${hard?'shell_*smoothstep(.022,.026,edge)*smoothstep(px_*.6,-px_*.6,slots(at))':'0.'};
  vec3 body_=tone0*(1.+.16*(worn_-.5))*(1.-.35*smoothstep(.0016+px_,.0004,abs(edge-.0085))*min(1.,.0011/px_));
  body_=mix(body_,vec3(.004),.92*hole_);
  // Elastic: ribs along the strap, crossed by the thread, and two stripes.
  float ribs_=.5+.5*cos(at.y*6.28318/.0017),knit_=.5+.5*cos(at.x*6.28318/.0011+3.14159*floor(at.y/.0017)),near_=exp(-px_*1500.);
  vec3 web_=mix(vec3(.017,.017,.019),tone1,smoothstep(.0017+px_*.5,.0013-px_*.3,abs(abs(at.y)-.0058)))*(1.-near_*(.45*(1.-ribs_)+.25*knit_));
  vec3 fur_=wool0*(${hard?'.62+.75*pl_.b':'.9+.2*pl_.b'});
  float dust=smoothstep(.46,.10,at.y)*(1.-strap_)*smoothstep(.35,.75,worn_+.25*fine_);
  diffuseColor.rgb=mix(shell_*body_+strap_*web_+wool_*fur_,soilTone*.55,(${hard?'.16':'.30'}+.14*wool_)*dust*step(.5,shell_+wool_));
 `,'roughnessFactor=mix(mix(mix(roughnessFactor+.12*(worn_-.5)+.26*dust,1.,hole_),.86,strap_),1.,wool_);',`
  if(shell_>.5){
   float g_=max(.0005,.7*px_);${hard?`vec2 slope_=vec2(cast_(at+vec2(g_,0.),edge)-cast_(at-vec2(g_,0.),edge),cast_(at+vec2(0.,g_),edge)-cast_(at-vec2(0.,g_),edge))/(2.*g_);
   normal=bend(normal,-vViewPosition,at,-clamp(slope_,-1.2,1.2)+(texture2D(plush,at*3.).xy*2.-1.)*.05);`:'normal=bend(normal,-vViewPosition,at,(texture2D(hideTile,at*16.).xy*2.-1.)*.35);'}
  }else if(strap_>.5)normal=bend(normal,-vViewPosition,at,vec2(0.,.55*sin(at.y*6.28318/.0017))*near_);
  else normal=bend(normal,-vViewPosition,at,(pl_.xy*2.-1.)*${hard?'1.5':'.3'});
 `)
 if(!hard)return m
 // The wool stands out in tufts beyond the edge of the shell.
 const old=m.onBeforeCompile
 m.onBeforeCompile=(shader,r)=>{old.call(m,shader,r);shader.vertexShader=shader.vertexShader.replace('trim=color;at=uv;','trim=color;at=uv;if(color.g<.2)transformed+=normal*(.0016+.0024*fract(sin(dot(floor(uv*vec2(260.,900.)),vec2(12.9898,78.233)))*43758.5453));')}
 return m
}
