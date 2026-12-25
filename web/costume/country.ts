// What a rider wears across country: a jersey of sports cloth, a body protector of foam blocks,
// and the number on a bib of thin cotton that is tied over it.
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {layer} from '../cloth'
import type {Build} from '../rider'
import {pale,stuff} from './fabrics'

// The second colour of the jersey, on the hoop and the cuffs: white on dark cloth, navy on bright cloth.
export function hooped(silk:T.Color,vest:T.Color){
 const lum=(c:T.Color)=>.2126*c.r+.7152*c.g+.0722*c.b
 return lum(silk)<.13?new T.Color('#dfdbd0'):lum(vest)<.05?new T.Color('#141c2e'):vest.clone()
}
// part 'jersey': the arms of jersey.py. There at.x is the way round in metres, .33 in all, and at.y the way from the
// shoulder. 'wool': the shoulders of the coat, which look out beside the neck. 'linen': the collar.
export function jersey(part:'jersey'|'wool'|'linen',tone:T.Color,second:T.Color,fit:Build,race:boolean){
 const arms=part==='jersey',s=new T.Vector3(...fit.shoulderR),c=Math.cos(-fit.fold),n=Math.sin(-fit.fold),joint=new T.Vector2(s.x*n+s.y*c,s.z)
 return stuff({rough:.86,shine:.45,sheen:.10,fibres:.35,sheenRough:.6,sheenTone:pale(tone,.3),key:part+race},{tone0:{value:tone},tone1:{value:second},joint:{value:joint}},'uniform vec3 tone0,tone1;uniform vec2 joint;vec3 tl;float relief_,rib_,band_,card_,near_;',`
  ${part==='wool'?'float hole_=abs(body.z)-joint.y+.004+.30*(body.y-joint.x);if(trim.a>.5||(trim.g-.2)*.8>.050||hole_>.062-.080*smoothstep(joint.x+.045,joint.x-.035,body.y)||body.y<.30)discard;':part==='linen'?'if(dot(body,body)<1e-7)discard;':''}
  tl=woven(${layer('knit')},at*${arms?'19.':'24.'}).rgb;relief_=0.;rib_=0.;band_=0.;card_=0.;float px_=max(length(fwidth(at)),1e-5),edge=trim.r*.1;near_=exp(-px_*520.);
  vec3 tone=tone0;float shade_=1.;
  ${arms?`
  float turn=at.x/.33,s_=at.y,left_=step(body.z,0.),out_=abs(fract(turn-(left_>.5?.75:.25)+.5)-.5)*.33;
  // The knitted cuff, a seam before it, and one that runs along the under side of the arm.
  rib_=smoothstep(.0285,.0277,edge);float cuffs_=abs(edge-.0281),under_=min(turn,1.-turn)*.33,seam=min(cuffs_,under_),line_=smoothstep(.0010+px_,.0002,seam)*min(1.,.0015/px_);
  ${race?`// A broad hoop and two narrow ones, knitted in.
  float at_=s_-${(fit.upper*.66).toFixed(4)},hoop=max(smoothstep(.0205+px_*.5,.0205-px_*.5,abs(at_)),smoothstep(.0030+px_*.5,.0030-px_*.5,abs(abs(at_)-.0315)));
  tone=mix(tone0,tone1,max(hoop,rib_));
  // On the left arm the card for the doctor, in a pocket of clear foil on an elastic band.
  float y_=s_-${(fit.upper*.66-.092).toFixed(4)},p_=max(fwidth(s_),1e-5);
  if(left_>.5&&abs(y_)<.0375){
   band_=1.;float rim=.0375-abs(y_),web=.5+.5*cos(s_*6.28318/.0016);tone=vec3(.016,.016,.018)*(1.+.5*web*near_);
   vec2 c_=vec2(out_,abs(y_))-vec2(.0330,.0290);float d_=max(c_.x,c_.y);card_=smoothstep(p_,-p_,d_);
   // A red bar, then lines of writing that nobody can read from here.
   float row_=fract((y_+.014)/.0065),text_=step(y_,.010)*step(.36,row_)*step(row_,.62)*step(out_,.0265)*step(.30,nn(vec3(turn*260.,floor((y_+.014)/.0065)*7.,1.)));
   vec3 paper=mix(vec3(.62,.62,.60),vec3(.42,.02,.03),step(.0135,y_)*step(y_,.0245));paper=mix(paper,vec3(.10,.10,.12),.75*text_);
   tone=mix(tone,paper,card_);shade_*=1.-.35*smoothstep(.0022,.0,abs(d_-.0015));relief_+=.0012+.0008*card_-.0010*smoothstep(.0020,.0,rim);
  }else if(left_>.5)shade_*=1.-.45*smoothstep(.007,.0,abs(y_)-.0375);`:'tone=mix(tone0,tone1,rib_);'}
  // Small creases between the folds that the sleeve has of its own.
  float un=nn(vec3(at*vec2(31.,21.),2.)),c1=nn(vec3(at*vec2(52.,23.),3.))*2.-1.,c2=nn(vec3(mat2(.8,.6,-.6,.8)*at*vec2(58.,27.),6.))*2.-1.;
  float set_=(exp(-c1*c1*18.)*smoothstep(.45,.75,un)+exp(-c2*c2*18.)*smoothstep(.55,.25,un))*(1.-rib_)*(1.-band_);
  relief_+=.0006*set_-.0008*line_*sharp_(px_)-.0009*exp(-cuffs_*cuffs_/.00002);
  float ribs=.5+.5*cos(at.x*6.28318/.0033);relief_+=.0005*rib_*ribs*near_;shade_*=(1.-.26*rib_*(1.-ribs)*near_)*(1.-.22*line_)*(1.-.20*exp(-cuffs_*cuffs_/.00003));
  if(!gl_FrontFacing)shade_*=.4;`:part==='linen'?`
  // A collar in two layers, with a row of stitches under its edge.
  float ribs=.5+.5*cos(at.x*6.28318/.0040);rib_=1.;relief_+=.0004*ribs*near_;shade_*=1.-.18*(1.-ribs)*near_;tone=mix(tone0,tone1,${race?'smoothstep(.0052,.0046,edge)':'0.'});`:''}
  float broad=nn(body*vec3(26.,17.,26.))-.5;
  diffuseColor.rgb=tone*(1.+(.40*(tl.b-.5)*near_+.10*broad)*(1.-band_))*shade_;
 `,'roughnessFactor=mix(roughnessFactor+.08*(tl.b-.5),mix(.70,.16,card_),band_);',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.55*(1.-band_)*near_);`)
}
// Foam blocks under a tight cover. They are cut in rows like bricks, so the body can bend between them. Over the shoulders
// lie two flaps with a touch fastening, laces of elastic draw it in at the sides, and it closes with a zip in front.
export function protector(tone:T.Color,second:T.Color,number:number){
 const art=canvasTexture(512,640,c=>{
  c.fillStyle='#efeeea';c.fillRect(0,0,512,640);c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#0b3f7d';c.fillRect(0,0,512,92);c.fillStyle='#f4f3ee';c.font='700 44px Arial, sans-serif';c.fillText('CROSS-COUNTRY',256,50)
  c.fillStyle='#111213';c.save();c.translate(256,352);const text=String(number);c.scale(text.length>2?.86:1.05,1.24);c.font='900 288px Arial, sans-serif';c.fillText(text,0,0);c.restore()
  c.fillStyle='#0b3f7d';c.fillRect(0,604,512,36)
 })
 return stuff({rough:.80,shine:.7,sheen:.14,fibres:.4,sheenRough:.55,sheenTone:pale(tone,.3),done:()=>art.dispose()},{art:{value:art},tone0:{value:tone},tone1:{value:second}},'uniform sampler2D art;uniform vec3 tone0,tone1;vec3 tl;float relief_,number_,soft_,near_;',`
  tl=woven(${layer('knit')},at*27.).rgb;vec3 q=body;float az=abs(q.z),edge=trim.r*.1,ahead=step(.030,q.x),px_=max(length(vec2(fwidth(az),fwidth(q.y))),1e-5);near_=exp(-px_*520.);
  relief_=0.;number_=0.;soft_=0.;bool inner=trim.a>.5;vec3 tone=tone0;float shade_=1.;
  // The way round the body, from the middle of the front or of the back.
  float side=smoothstep(.050,.020,abs(q.x-.030)),round_=az+.55*max(0.,.075-abs(q.x-.030))*step(.08,az);
  float row=floor((q.y-.012)/.0520),in_=.014*ahead;vec2 cell=vec2((round_-in_)/.0600+.5*mod(row,2.),(q.y-.012)/.0520),f=(abs(fract(cell)-.5)-.5)*vec2(.0600,.0520);
  // Way to the nearest channel, with round corners.
  vec2 c_=f+.0085;float d_=-(length(max(c_,0.))+min(max(c_.x,c_.y),0.)-.0085);d_=min(d_,max(0.,edge-.0100));vec3 g_=vec3(.0165-abs(q.x-.030),min(.265-q.y,q.y-.055),az-.10);float gap=min(g_.x,min(g_.y,g_.z));d_=min(d_,abs(gap));if(ahead>.5)d_=min(d_,abs(az-.014));
  // Above on the shoulders one smooth flap in front, laid over the back and held by a touch fastening.
  float flap=min(q.y-mix(.452,.470,ahead)+.10*(az-.12),az-.070),on_=smoothstep(-px_,px_,flap);d_=min(flap>0.?min(max(0.,edge-.0100),.02):d_,abs(flap));
  float round_r=.0009+1.5*px_,swell=1.-exp(-(sqrt(d_*d_+round_r*round_r)-round_r)/.0058),line_=smoothstep(.0013+px_,.0002,d_)*min(1.,.0020/px_);
  relief_=.0062*swell*(1.-.4*on_)-.0006*line_;shade_*=(1.-.42*line_)*(.70+.30*swell);
  // Creases in the cover, from one channel to the next.
  float un=nn(vec3(round_*46.,q.y*30.,3.+ahead)),keen=nn(vec3(round_*70.+2.*un,q.y*24.,7.))*2.-1.;relief_+=.0007*exp(-keen*keen*14.)*smoothstep(.35,.7,un)*(1.-smoothstep(.006,.016,d_))*(1.-on_)*smoothstep(.0095,.0120,edge);
  // The sides: a soft panel, and a cord that crosses over it through five eyelets.
  float lace=step(0.,gap);
  if(lace>0.){float u=(q.y-.055)/.030,x=(q.x-.030)/.0125,z1=abs(fract(u)-.5-.5*x)*.030,z2=abs(fract(u)-.5+.5*x)*.030,cord=smoothstep(.0021+px_,.0017,min(z1,z2));
   relief_=(.0016*cord-.0020)*smoothstep(.0,.0030,gap);shade_=.55;tone=mix(tone0*.6+vec3(.004),vec3(.030),cord);soft_=1.-cord;shade_*=1.+.5*cord-.5*smoothstep(.004,.0,gap);}
  // The bound edge and the zip.
    float bind=smoothstep(.0088+px_,.0084,edge);tone=mix(tone,tone1,bind);relief_+=.0010*bind*sin(clamp(edge/.0088,0.,1.)*3.1416);shade_=mix(shade_,1.-.25*smoothstep(.0012+px_,.0,abs(edge-.0072)),bind);
  if(ahead>.5&&q.x>.02){float pz=max(fwidth(q.z),1e-5),tape=smoothstep(.0085+pz,.0080,az)*(1.-bind),teeth=smoothstep(.0028+pz,.0024,az),tooth=mix(.5,smoothstep(.30,.42,abs(fract(q.y/.0034+.5*step(0.,q.z))-.5)),near_);
   tone=mix(tone,vec3(.012),tape);shade_=mix(shade_,1.,tape);relief_=mix(relief_,.0020+.0010*teeth*tooth,tape);tone=mix(tone,vec3(.10,.10,.105)*(.25+.75*tooth),teeth*(1.-bind));}
  if(inner){tone=vec3(.018);relief_=0.;shade_=1.;}
  tone*=1.+.30*(tl.b-.5)*near_;
  // The bib: a sheet in front and one behind, tapes over both shoulders and elastic round the sides.
  vec2 b_=ahead>.5?vec2(-q.z,q.y-.262)/vec2(.108,.135):vec2(q.z,q.y-.285)/vec2(.112,.140),half_=ahead>.5?vec2(.108,.135):vec2(.112,.140);
  vec2 r_=(abs(b_)-1.)*half_+.010;float card=length(max(r_,0.))+min(max(r_.x,r_.y),0.)-.010;
  float over=max(abs(az-.083-.10*max(0.,q.y-.42))-.0110,(ahead>.5?.385:.415)-q.y),belt=max(abs(q.y-.205+.03*az)-.0100,.100-az);
  float cloth_=inner?0.:smoothstep(px_,-px_,min(card,over)),tie_=inner?0.:smoothstep(px_,-px_,belt)*(1.-cloth_);
  vec2 fold=creased(q,.9);float way_=min(abs(card),min(max(0.,-over)+.0,.05)),crumple=nn(q*vec3(38.,30.,38.))*.6+nn(q*vec3(84.,70.,84.))*.4,pull=folds(length(vec2(az-.108,q.y-.205))/.021+1.2*un)*exp(-length(vec2(az-.100,q.y-.205))/.045);
  vec3 sheet=card<=over?texture2D(art,b_*.5+.5).rgb:vec3(.86,.85,.82);
  float hem=smoothstep(.0008+px_,.0,abs(card+.0065))*min(1.,.0012/px_);
  tone=mix(tone,sheet*.62*(.90+.16*crumple)*(1.-.45*fold.y)*(1.-.12*(1.-pull)*exp(-length(vec2(az-.100,q.y-.205))/.045))*(1.-.18*hem),cloth_);
  float lift_=inner?0.:smoothstep(.0012+px_,-.0012-px_,min(card,over)),raise_=inner?0.:smoothstep(.0010+px_,-.0010-px_,belt);
  relief_=mix(relief_,.0066,raise_);relief_=mix(relief_,.0062+.0032*crumple+.9*fold.x+.0016*pull+.0016*smoothstep(.0,.013,d_)*(1.-lace)-.0003*hem*sharp_(px_),lift_);
  tone=mix(tone,vec3(.020)*(1.+.6*sin(q.y*6.28318/.0022)*near_),tie_);
  shade_=mix(shade_,.88+.12*shade_,max(cloth_,tie_));shade_*=1.-.45*(1.-cloth_)*(1.-tie_)*smoothstep(.0060,.0,max(0.,min(min(card,over),belt)))*(inner?0.:1.);number_=max(cloth_,tie_);
  // Where a block is only a few pixels wide, its slopes would flicker in a low sun. There the dark channels alone show it.
  relief_*=exp(-px_*180.);shade_*=1.-.30*(1.-swell)*smoothstep(.0008,.0040,px_)*(1.-number_)*(inner?0.:1.);
  diffuseColor.rgb=tone*shade_;
 `,'roughnessFactor=mix(roughnessFactor+.10*(tl.b-.5),.86,number_);',`normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*mix(.42,.16,number_)*near_);`)
}
