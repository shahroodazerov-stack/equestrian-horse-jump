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
// Across country the fences do not fall: a boot that is closed all round, of tough cloth over foam, with a moulded guard over the
// tendon and inside, where the other foot strikes, and holes that let the water out. The straps are taped before the start, in
// the colours of the yard, so that none opens in a ditch. at.x: .045 m for a turn of one from the front, outside above 0.
export function countryBoot(tone:T.Color,tape:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.74,specularIntensity:.85,sheen:.12,sheenRoughness:.6,sheenColor:new T.Color(.30,.30,.30),side:T.DoubleSide})
 dress(m,'country',{hideTile:{value:weave('hide')},tone0:{value:tone},tone1:{value:tape},soilTone:{value:new T.Color(0x6b553b)}},`
  uniform sampler2D hideTile;uniform vec3 tone0,tone1,soilTone;float strap_,guard_,tape_,hole_,fold_;
  // Way into the guard, in metres: it lies round the back and comes forward on the inside, more below than above.
  float into_(vec2 p){float back=abs(p.x)-.0860,in_=.0180+.030*smoothstep(.30,.20,p.y)-abs(p.x+.0790);return max(back,in_);}
  // Holes for the water, three rows in front of the guard on the outside.
  float holes_(vec2 p){vec2 q=vec2(p.x-.0520,p.y-.2140);vec2 c=clamp(floor(q/.0105+.5),vec2(-1.),vec2(1.,2.));return length(q-c*.0105)-.0021;}
  float over_(float y){return min(abs(y-.4125),min(abs(y-.3400),abs(y-.2650)))-.0115;}
  // Height in metres: ribs that lie across the guard like roof tiles, its edge, the holes with a lip, and the tape in folds.
  float rise_(vec2 p){
   float g=into_(p),t=over_(p.y),on=smoothstep(-.0008,.0008,g),rib=fract((p.y+.20*abs(abs(p.x)-.110))/.0135),h=holes_(p),k=smoothstep(.0007,-.0007,t);
   float r=on*(.0016+.0013*smoothstep(0.,.75,rib)*smoothstep(1.,.86,rib)*smoothstep(.002,.007,g))-.0005*exp(-(g+.0040)*(g+.0040)/1.2e-6)+(1.-on)*(.0006*exp(-(h-.0008)*(h-.0008)/4e-7)-.0016*smoothstep(.0003,-.0005,h));
   float w=texture2D(hideTile,vec2(p.x*2.2+floor(p.y*14.)*.37,p.y*9.)).b-.5;
   return mix(r,.45*r+.0011+.0009*w+.0004*sin((p.y+.012*sin(p.x*21.))*900.)*smoothstep(-.1,.3,w),k);}
 `,`
  strap_=smoothstep(.38,.36,trim.a);float edge=trim.r*.1,px_=max(length(fwidth(at)),1e-5),near_=exp(-px_*1300.),rim_=strap_*step(trim.a,.34);
  float worn_=texture2D(hideTile,at*1.9+.21).b,fine_=texture2D(hideTile,at*vec2(5.,2.3)+.6).b;
  float g_=into_(at),on_=smoothstep(-px_*.7,px_*.7,g_)*(1.-strap_);guard_=on_;tape_=(1.-rim_)*smoothstep(px_*.6,-px_*.6,mix(over_(at.y),abs(at.y)-.0118,strap_)+.0012*(fine_-.5));hole_=(1.-on_)*(1.-strap_)*smoothstep(px_*.6,-px_*.6,holes_(at))*(1.-tape_);
  // Cloth of thick thread, square, with a row of stitches beside the guard and a bound edge above and below.
  vec2 w_=at/.0011;float thread_=.5+.25*cos(6.28318*w_.x)*(cos(3.14159*floor(w_.y)))+.25*cos(6.28318*w_.y);
  float sew_=smoothstep(.0006+px_,.0002,abs(g_+.0040))*min(1.,.0010/px_)*step(.35,fract(at.y/.0042)),bind_=smoothstep(.0085+px_,.0080,edge)*(1.-strap_);
  vec3 body_=tone0*(1.+.55*(thread_-.5)*near_+.14*(worn_-.5));
  body_=mix(body_,vec3(.022,.022,.024)*(1.+.3*(fine_-.5)),on_);body_=mix(body_,vec3(.45,.44,.42)*(.7+.3*near_),.55*sew_*(1.-on_));body_=mix(body_,vec3(.016,.016,.018),bind_);body_=mix(body_,vec3(.004),.92*hole_);
  body_=mix(body_,vec3(.017,.017,.019)*(1.-.35*near_*(.5+.5*cos(at.y*6.28318/.0017))),strap_);
  // The guard is scuffed where the other foot has struck.
  float scuff_=on_*smoothstep(.62,.86,texture2D(hideTile,at*vec2(7.,2.1)+.4).b)*smoothstep(.34,.20,at.y);body_=mix(body_,vec3(.11,.108,.10),.45*scuff_);
  fold_=texture2D(hideTile,vec2(at.x*2.2+floor(at.y*14.)*.37,at.y*9.)).b;
  body_=mix(body_,tone1*(.86+.28*fold_)*(1.-.30*smoothstep(.0016,.0,abs(mix(over_(at.y),abs(at.y)-.0118,strap_)))),tape_);
  float dust=mix(smoothstep(.46,.12,at.y),.35,strap_)*smoothstep(.30,.72,worn_+.30*fine_);
  diffuseColor.rgb=mix(body_,soilTone*.55,(.34-.10*tape_)*dust);
 `,'roughnessFactor=mix(mix(mix(.80+.10*(worn_-.5),.42+.25*scuff_,guard_),.36+.10*(fold_-.5),tape_),.95,max(hole_,.6*dust));',`
  {float e_=max(.0005,.7*px_);vec2 slope_=vec2(rise_(at+vec2(e_,0.))-rise_(at-vec2(e_,0.)),rise_(at+vec2(0.,e_))-rise_(at-vec2(0.,e_)))/(2.*e_);
   normal=bend(normal,-vViewPosition,at,mix(-clamp(slope_,-1.3,1.3)*(1.-strap_*(1.-tape_)),vec2(0.,.5*sin(at.y*6.28318/.0017))*near_,strap_*(1.-tape_))+(1.-guard_)*(1.-tape_)*(1.-strap_)*near_*.30*vec2(sin(6.28318*w_.x),sin(6.28318*w_.y)));}
 `)
 return m
}
