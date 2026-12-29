// What a carver, a painter and a paper folder leave on their work. The figures
// beside the fences are cut from one trunk: the rings of the year run through
// the wood itself, so they follow every hollow the gouge has made, the way
// they do in a real carving. Each corner of a figure knows where it stands in
// its trunk (`solid`, metres from the pith and above the foot).
import * as T from 'three'
import {houseMaterial,type Kit,type C,type P} from '../wild-houses'
import {rework} from './living-shaders'

// wood: cut and left to the weather. paint: the same under milk paint that has
// begun to wear off the ridges. fold: waxed paper, its corners told by their
// place in the triangle. print: the same with waves printed on it. glass: an eye.
// cloth: canvas that hangs, lit through by the sun. fruit: a square that turns to the lens, with a round fruit drawn on it
// (nature/fence-fruit.ts); there `solid` is its size, a number of its own and its kind. plume: a hen (nature/fence-hen.ts), `solid`
// is the place on her in metres: across, up, and out along her beak. rope: laid from three strands; there `solid` is how far round it, and how far along.
export const H={wood:20,paint:21,fold:22,print:23,glass:24,horn:25,cloth:26,fruit:27,plume:28,rope:29,bark:38} as const
const head=`varying vec3 solid_;float craft_=0.;vec3 thin_=vec3(0.),ball_=vec3(0.);
 vec3 c33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float c31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float grain3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(c31(i),c31(i+vec3(1,0,0)),f.x),mix(c31(i+vec3(0,1,0)),c31(i+vec3(1,1,0)),f.x),f.y),mix(mix(c31(i+vec3(0,0,1)),c31(i+vec3(1,0,1)),f.x),mix(c31(i+vec3(0,1,1)),c31(i+vec3(1,1,1)),f.x),f.y),f.z);}
 // Dishes that a gouge leaves side by side, with a ridge where two of them meet. 0 in the middle of a dish.
 // Feathers lie like shingles, each row over the one below. x: how far from its tip, y: how far under the row above, z: a number of its own, w: across it.
 vec4 plumes(vec2 g){float r=floor(g.y),y=g.y-r,c=g.x+.5*mod(r,2.),x=fract(c)-.5,t=.9*(.5-sqrt(max(0.,.25-x*x)));if(y<t){r-=1.;y+=1.;c=g.x+.5*mod(r,2.);x=fract(c)-.5;t=.9*(.5-sqrt(max(0.,.25-x*x)));}return vec4(y-t,y,c31(vec3(floor(c),r,4.)),x);}
 float gouge(vec3 p){vec3 b=floor(p-.5);float a=2.;for(int i=0;i<8;i++){vec3 c=b+vec3(float(i&1),float((i>>1)&1),float(i>>2)),r=c+.5+.62*(c33(c)-.5)-p;a=min(a,dot(r,r));}return min(a,1.);}
 // Height of the worked surface in metres.
 // Bark of an old oak: long lenses of cork that grow together and part again, broken across, a furrow a finger deep between them.
 // x: how far out of the furrow, y: how far from a break across.
 vec2 corky(vec3 p){vec3 w=p+.050*vec3(grain3(p*vec3(6.,2.3,6.))-.5,0.,grain3(p*vec3(6.,2.3,6.)+9.)-.5);return vec2(smoothstep(.02,.46,abs(grain3(w*vec3(15.5,2.7,15.5))-.5)*2.)*(.52+.48*smoothstep(.02,.26,abs(grain3(w*vec3(29.,6.1,29.)+3.)-.5)*2.)),smoothstep(.02,.20,abs(grain3(w*vec3(9.,10.5,9.)+5.)-.5)*2.));}
 float cutAt(vec3 p){if(craft_>37.5){vec2 c=corky(p);return .034*c.x*(.78+.22*c.y)+.0075*grain3(p*vec3(38.,10.,38.))+.0024*grain3(p*105.);}return craft_>25.5?.060*abs(grain3(p*vec3(2.3,.8,2.3))-.5)+.010*abs(grain3(p*vec3(9.,3.,9.))-.5):craft_>21.5?.050*abs(grain3(p*1.35)-.5)+.012*abs(grain3(p*4.7+9.)-.5):.021*gouge(p*vec3(8.6,4.3,8.6))+.004*grain3(p*vec3(34.,3.,34.));}
`
export function crafted(warm:number){
 const m=houseMaterial(warm)
 rework(m,'crafted',{},head,[
  ['}else{diffuseColor.rgb=tint*(.86',`}else if(l>=20){
    craft_=float(l);vec3 p=solid_,N=normalize(wide3);float reach=length(fwidth(p)),near_=1.-smoothstep(.035,.11,reach),fine=1.-smoothstep(.008,.030,reach);
    if(l==20||l==21){
     float g=gouge(p*vec3(8.6,4.3,8.6)),ridge=smoothstep(.16,.52,g);
     // The rings, drawn out of the round by the wind of a hundred years. The heart is darker than the sap.
     float r=length(p.xz+.42*(vec2(grain3(p*vec3(1.1,.42,1.1)+3.),grain3(p*vec3(1.1,.42,1.1)+17.))-.5)),f_=fract(r*15.),late=smoothstep(.25,.86,f_)*(1.-smoothstep(.90,1.,f_)),broad=grain3(vec3(r*4.3,p.y*.16,2.)),fibre=grain3(p*vec3(46.,3.4,46.));
     vec3 wood=(l==20?tint:vec3(.27,.215,.150))*(.64+.62*broad)*(1.-.34*late*near_)*(.90+.20*mix(.5,fibre,fine));
     // Cracks that opened as the trunk dried: from the bark to the heart, dark, each with an end.
     float a_=atan(p.z,p.x)/6.2832*7.+.55*grain3(vec3(p.xz/max(.05,length(p.xz))*1.4,p.y*.75)),kind=c31(vec3(floor(a_+.5),3.,7.)),c_=abs(fract(a_+.5)-.5)*max(.12,length(p.xz))*.9,open_=smoothstep(.36,.60,grain3(vec3(kind*37.,p.y*.62,5.)))*step(.30,kind),crack=(1.-smoothstep(.004,.012+.022*open_+reach*.5,c_))*open_;
     if(l==20){
      // Oiled every spring where the tint is a strong one: there the wood keeps its colour.
      float oiled=smoothstep(.66,.78,1.-tint.b/max(tint.r,.001)),silver=(smoothstep(-.25,.85,N.y)*.42+.22*grain3(p*1.7+5.))*(1.-.72*oiled);float grey_=dot(wood,vec3(.3,.5,.2));wood=mix(wood,vec3(1.06,1.,.90)*grey_*1.12,silver);diffuseColor.rgb=wood*(.86+.22*ridge*near_);gloss_=.86;}
     else{
      // Brush strokes that lie across the form, thin on every ridge, gone where hands and weather have been.
      // White is painted afresh every spring: few flakes, no open crack.
      float cared=smoothstep(.80,.86,tint.b/max(tint.r,.001));crack*=1.-cared;
      float stroke=grain3(p*vec3(5.,26.,5.)),off=grain3(p*2.6+1.)*.55+grain3(p*9.7)*.30+.24*ridge+.20*smoothstep(.9,.0,p.y)-.085*cared,bare=smoothstep(.735,.775,off),lip=smoothstep(.70,.735,off)-bare;
      vec3 coat=tint*(.80+.30*stroke)*(.86+.28*grain3(p*1.3+7.));coat=mix(coat,vec3(dot(coat,vec3(.3,.5,.2)))*1.25,.16*smoothstep(0.,.9,N.y));diffuseColor.rgb=mix(coat*(1.-.30*lip),wood*.86,bare);gloss_=mix(.60,.88,bare);}
     diffuseColor.rgb*=1.-.80*crack;crev_=(1.-.75*crack)*(.74+.26*mix(1.,ridge,near_));
     // Rain runs down in dark threads; the foot stays wet, and moss has come up from the ground and sits on every ledge.
     float run=smoothstep(.56,.84,grain3(vec3(p.x*6.,p.y*.35,p.z*6.)+21.));diffuseColor.rgb*=1.-.26*run*smoothstep(.75,-.2,N.y);
     diffuseColor.rgb*=mix(vec3(.42,.42,.36),vec3(1.),smoothstep(-.05,.85,p.y+.5*(grain3(p*2.1+2.)-.5)));
     float moss=smoothstep(.70,.86,grain3(p*2.4+11.)*.52+grain3(p*8.3)*.26+(l==20?.44*smoothstep(1.35,.0,p.y):.30*smoothstep(.55,.0,p.y))+.10*N.y+.10*ridge+.17*(grain3(p*23.)-.5)+.12*(grain3(p*59.)-.5)-.13*smoothstep(1.3,2.3,p.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.071,.021)*(.45+1.1*grain3(p*37.)),moss*.88);crev_=mix(crev_,1.,moss);gloss_=mix(gloss_,.97,moss);
    }else if(l==38){
     vec2 c_=mix(vec2(.62,.80),corky(p),near_);float old_=grain3(p*vec3(2.3,1.1,2.3)+4.),flake=grain3(p*vec3(38.,10.,38.)),out_=c_.x*(.74+.26*c_.y);
     vec3 col=tint*mix(vec3(.30,.27,.25),vec3(1.34,1.29,1.22),out_)*(.78+.44*old_)*(.84+.32*mix(.5,flake,near_));col=mix(col,vec3(1.05,1.,.92)*dot(col,vec3(.3,.5,.2)),.46*out_*smoothstep(.30,.75,old_));
     // Lichen in pale crusts on the ridges, moss from the ground up and in every furrow that stays wet.
     float crust=smoothstep(.63,.71,grain3(p*13.+3.)*.62+grain3(p*47.)*.38)*smoothstep(.45,.9,out_)*smoothstep(.30,.62,grain3(p*1.9+8.));col=mix(col,vec3(.245,.265,.205)*(.78+.44*grain3(p*140.)),crust*.62);
     col*=mix(vec3(.50,.49,.43),vec3(1.),smoothstep(-.05,.60,p.y+.4*(grain3(p*2.1+2.)-.5)));
     float moss=smoothstep(.66,.90,grain3(p*2.4+11.)*.50+grain3(p*8.3)*.24+.46*smoothstep(1.25,.0,p.y)+.12*N.y+.20*(grain3(p*29.)-.5)+.10*(.6-out_));col=mix(col,vec3(.060,.074,.021)*(.35+1.3*grain3(p*53.))*(.55+.60*out_),moss*.90);
     diffuseColor.rgb=col;crev_=mix(.42,1.,out_);gloss_=.95;
    }else if(l==22||l==23){
     // Paper that was folded once and opened again: worn pale along each edge, fibres in the sheet, wet at the foot.
     vec3 b=vec3(u,max(0.,1.-u.x-u.y));float e=min(min(b.x,b.y),b.z),w_=fwidth(e),edge=1.-smoothstep(.006,.020+w_,e),shy=1.-smoothstep(.0,.16,e),fib=grain3(p*vec3(90.,14.,38.));
     vec3 col=tint*(.90+.12*grain3(p*1.9))*(.95+.10*mix(.5,fib,fine));
     if(l==23){vec2 q=vec2(p.x+p.z*.35,p.y+p.z*.5)*3.3;q.x+=.5*mod(floor(q.y*2.),2.);vec2 c=vec2(fract(q.x)-.5,fract(q.y*2.)*.5);float d_=length(c),arc=smoothstep(.055,.02,abs(fract(d_*6.)-.5)-.12)*step(d_,.5);col=mix(col,col*.35+vec3(.62,.58,.50)*.75,arc*.62*near_);}
     col=mix(col,col*1.15+vec3(.05),edge*.55);col*=1.-.13*shy;col=mix(col*vec3(.62,.60,.50),col,smoothstep(.1,1.1,p.y+.6*(grain3(p*2.3)-.5)));float stain=smoothstep(.62,.80,grain3(vec3(p.x*3.,p.y*.7,p.z*3.)+5.));col*=1.-.15*stain;
     diffuseColor.rgb=col;gloss_=.66;crev_=1.-.18*shy;thin_=col;
    }else if(l==26){
     // Canvas: a thread that shows close by, seams, rain marks, green at the foot where it has stood in the grass.
     float th=sin((p.x+p.z)*900.)*sin(p.y*900.)*(1.-smoothstep(.0006,.0025,reach));vec3 col=tint*(.86+.20*grain3(p*1.7))*(1.+.06*th)*(1.-.10*smoothstep(.62,.8,grain3(vec3(p.x*2.6,p.y*.6,p.z*2.6)+4.)));col=mix(col*vec3(.66,.66,.52),col,smoothstep(.0,.55,p.y+.3*(grain3(p*3.)-.5)));diffuseColor.rgb=col;gloss_=.90;thin_=col;
    }else if(l==27){
     // Where the look meets the round of it, and which way it lies in the crate.
     vec2 w_=mat_.xy;float turn_=c31(vec3(solid_.y,3.,1.))*6.283;if(solid_.z>1.5){w_=mat2(cos(turn_),-sin(turn_),sin(turn_),cos(turn_))*w_;float ax=abs(w_.x);w_.y/=solid_.z>2.5&&solid_.z<3.5?.79*(1.-.46*smoothstep(.62,.98,ax)):.80-.10*pow(ax,6.);}
     float rr=dot(w_,w_)*(solid_.z<.5?1.+.05*sin(atan(w_.y,w_.x)*2.+turn_)+.03*sin(atan(w_.y,w_.x)*5.+turn_*3.):1.);if(rr>1.)discard;
     vec3 Z=normalize(vViewPosition),X=normalize(cross(vec3(0.,1.,0.),Z)),Y=cross(Z,X);if(solid_.z>1.5){vec3 x=X*cos(turn_)-Y*sin(turn_);Y=X*sin(turn_)+Y*cos(turn_);X=x;}
     ball_=w_.x*X+w_.y*Y+sqrt(1.-rr)*Z;vec3 n_=(vec4(ball_,0.)*viewMatrix).xyz,e_=c33(vec3(solid_.y,5.,2.)),a_=normalize(vec3(e_.x*2.-1.,e_.y*1.7-.45,e_.z*2.-1.15));
     float lat=dot(n_,a_),near2=1.-smoothstep(.02,.06,length(fwidth(w_)));vec3 t1=normalize(cross(a_,vec3(.31,.12,.94))),t2=cross(a_,t1);vec2 round_=vec2(dot(n_,t1),dot(n_,t2));round_/=max(length(round_),.02);vec3 col=tint;
     if(solid_.z<.5){
      // Red where the sun reached it on the tree, drawn in streaks from the stalk; yellow under the leaf that covered it.
      bool green_=tint.g>tint.r*.9;float st=grain3(vec3(round_*8.5,lat*.9+solid_.y))*.6+grain3(vec3(round_*21.,lat*1.4))*.4,sun_=smoothstep(.16,.62,.5+.5*dot(round_,vec2(cos(turn_),sin(turn_)))+.42*(grain3(n_*1.7+solid_.y)-.5)+.34*(st-.5));
      vec3 ground=green_?tint*vec3(1.05,1.02,1.1):mix(vec3(.47,.36,.075),vec3(.34,.35,.07),e_.y),blush=green_?mix(tint,vec3(.44,.20,.05),.30*step(.6,e_.z)):tint;
      col=mix(ground,blush*(.70+.60*st),sun_);col=mix(col,ground*1.02,.8*smoothstep(.62,.93,lat+.10*(st-.5)));
      float dot_=smoothstep(.80,.88,grain3(n_*31.+solid_.y*3.))*near2;col=mix(col,vec3(.55,.44,.24),dot_*.45);
      float pit=smoothstep(.885,.985,lat);ball_=normalize(ball_-(viewMatrix*vec4(a_,0.)).xyz*pit*.80);col=mix(col,vec3(.17,.115,.045),smoothstep(.982,.992,lat)*.85+.8*smoothstep(-.978,-.990,lat));crev_=1.-.50*pit;gloss_=.34+.16*grain3(n_*3.+9.);
     }else if(solid_.z<1.5){
      float pore=grain3(n_*37.+solid_.y);col=tint*(.90+.16*grain3(n_*2.1+solid_.y))*mix(1.,.86+.26*pore,near2);ball_=normalize(ball_+(c33(floor(n_*37.+solid_.y))-.5)*.10*near2);float star=smoothstep(.972,.985,lat);col=mix(col,vec3(.17,.17,.055),star);crev_=1.-.4*smoothstep(.90,.97,lat)*(1.-star);gloss_=.42;
     }else if(solid_.z<2.5){
      // Mangoes, passion fruit and papayas: green about the stalk, ripe on one side, freckled, with a dull bloom like breath.
      float lx=w_.x,side_=dot(n_,normalize(e_*2.-1.)),soft_=grain3(n_*1.6+solid_.y),fleck=smoothstep(.74,.86,grain3(n_*27.+solid_.y*3.))*near2;bool dark_=tint.g<tint.r*.22;
      vec3 raw_=dark_?tint*vec3(.62,.9,.8):mix(tint,vec3(.13,.20,.030),.62),ripe_=dark_?tint*vec3(1.05,.9,.8):mix(tint,vec3(.50,.085,.030),.55*step(.35,e_.x));
      col=mix(tint,raw_,smoothstep(.05,.95,lx*.8+soft_-.25));col=mix(col,ripe_,smoothstep(.0,.8,side_+soft_-.45));col*=.84+.22*grain3(n_*5.+solid_.y);
      col=mix(col,dark_?vec3(.42,.25,.20):vec3(.50,.38,.14),fleck*.42);float end_=smoothstep(.905,.955,lx);col=mix(col,vec3(.075,.052,.022),end_*.9);
      col=mix(col,vec3(.42,.40,.36),.10*smoothstep(.45,.75,grain3(n_*2.6+7.)));ball_=normalize(ball_+(c33(floor(n_*19.+solid_.y))-.5)*.035*near2);gloss_=.34+.22*soft_;crev_=1.-.35*end_;
     }else if(solid_.z<3.5){
      // Lemons: a nipple at one end and the green star of the stalk at the other, pores all over, greenish where they hung in the shade.
      float lx=w_.x,pore=grain3(n_*35.+solid_.y);col=tint*(.88+.20*grain3(n_*2.1+solid_.y))*mix(1.,.84+.30*pore,near2);col=mix(col,tint*vec3(.62,.86,.7),.55*smoothstep(.50,.72,grain3(n_*1.3+solid_.y)));
      ball_=normalize(ball_+(c33(floor(n_*35.+solid_.y))-.5)*.11*near2);float star=smoothstep(.93,.965,-lx);col=mix(col,vec3(.13,.13,.04),star);crev_=1.-.4*smoothstep(.78,.92,abs(lx))*(1.-star);gloss_=.40;
     }else{
      // Olives: green ones turn violet from one end, black ones wear a bloom.
      float lx=w_.x,ripe_=smoothstep(.1,.9,lx*.7+grain3(n_*2.+solid_.y))*step(.55,e_.x);col=mix(tint,vec3(.055,.022,.040),ripe_*.8)*(.86+.24*grain3(n_*7.+solid_.y));
      col=mix(col,vec3(.16,.16,.20),.22*smoothstep(.50,.80,grain3(n_*3.+3.)));gloss_=.26;crev_=1.;
     }
     // Its lower half looks at its neighbours and not at the sky.
     float sky_=smoothstep(-1.05,.30,n_.y);col*=mix(.42,1.,smoothstep(-.95,.05,n_.y));crev_*=mix(.30,1.,sky_);diffuseColor.rgb=col;
    }else if(l==28){
     // Round scales on the breast, long narrow hackles on the neck, bare red skin about the eye.
     float long_=smoothstep(.135,.170,p.y+.012*(grain3(p*90.)-.5)),seen=1.-smoothstep(.003,.011,reach);vec2 away_=vec2(grain3(p*38.+3.),grain3(p*38.+31.))-.5;bool wing_=abs(p.x)>.078+.012*away_.x&&p.y<.135;vec4 q=long_>.5?plumes(vec2(mat_.x*15.+away_.x*.9,p.y*27.+away_.y*1.1)):wing_?plumes(vec2(p.z*30.+away_.x*.7+p.y*9.,p.y*34.+away_.y*.8)):plumes(vec2(mat_.x*8.+away_.x*1.1,p.y*50.+away_.y*1.3));
     float barb=sin((abs(q.w)*1.6+q.x)*46.)*(1.-smoothstep(.0006,.0022,reach)),deep=smoothstep(.35,1.35,q.y),rim=1.-smoothstep(.02,.22,q.x),shaft=1.-smoothstep(.015,.05,abs(q.w));
     vec3 col=tint*mix(1.,(.74+.52*q.z)*(1.10-.46*deep)*(1.+.10*barb)*(1.+.16*shaft*(1.-deep)),seen)*(.90+.2*grain3(p*34.));
     float light_=dot(tint,vec3(.3,.5,.2));col*=1.-seen*rim*(light_>.35?.22*long_+.05:.20)*(.4+.9*away_.y+.3);
     // A pale hen wears a black pencil stroke in every hackle, a black one shines green like a beetle.
     if(light_>.35)col=mix(col,vec3(.045,.040,.036),.86*long_*(1.-smoothstep(.255,.272,p.y))*smoothstep(.36,.20,abs(q.w))*smoothstep(.02,.12,q.x)*seen*smoothstep(.150,.19,p.y));
     else if(light_<.05)col+=vec3(.001,.011,.008)*(.3+q.z)*(1.-deep);
     else col=mix(col,vec3(.330,.145,.032)*(.75+.5*q.z)*(1.1-.5*deep),.62*long_);
     float skin_=smoothstep(.0045,-.0025,length((p-vec3(0.,.281,.024)).yz*vec2(1.10,.80))-.0155+.003*(grain3(p*260.)-.5));col=mix(col,vec3(.40,.030,.022)*(.72+.56*grain3(p*420.)),skin_);
     diffuseColor.rgb=col;gloss_=mix(.66-.14*step(light_,.05),.50,skin_);crev_=mix(1.-.34*deep*seen,1.,skin_);
    }else if(l==29){
     // Three strands of hemp laid round each other, each of them of yarns that run the other way, whiskers where it has chafed.
     float along=p.x*3.+p.y*p.z,s_=fract(along),near3=1.-smoothstep(.16,.55,fwidth(along)*(s_>.1&&s_<.9?1.:.0)+reach*9.),lay=abs(s_-.5)*2.,yarn=sin((p.x*3.-p.y*p.z*1.6+s_*1.4)*16.)*(1.-smoothstep(.0008,.003,reach)),damp_=grain3(vec3(p.x*2.,p.y*3.1,p.z));
     diffuseColor.rgb=tint*mix(.86,1.18-.74*pow(lay,2.6),near3)*(1.+.13*yarn)*(.74+.42*damp_)*(.90+.2*grain3(vec3(p.x*30.,p.y*260.,3.)));gloss_=.92;crev_=mix(.78,1.-.62*smoothstep(.45,1.,lay),near3);
    }else if(l==25){diffuseColor.rgb=tint*(.70+.45*grain3(p*vec3(9.,30.,9.)))*(.9+.2*grain3(p*60.));gloss_=.52;}
    else{diffuseColor.rgb=tint;gloss_=.10;}
   }else{diffuseColor.rgb=tint*(.86`],
  ['totalEmissiveRadiance+=vec3(1.,.56,.22)*glow_;',`{float reach=length(fwidth(solid_));float amount=(1.-smoothstep(.045,.12,reach))*(craft_>37.5||craft_>19.5&&craft_<23.5||craft_>25.5&&craft_<26.5?1.:0.);if(craft_>26.5&&craft_<27.5)normal=normalize(ball_);
   if(amount>0.){float h0=cutAt(solid_);vec2 dh=vec2(cutAt(solid_+dFdx(solid_)),cutAt(solid_+dFdy(solid_)))-h0;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-amount*sign(det)*(dh.x*r1+dh.y*r2));}}
  totalEmissiveRadiance+=vec3(1.,.56,.22)*glow_;`],
  // Under the roof of a stall a fruit mirrors its neighbours, not the sky.
  ['#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(craft_>26.5&&craft_<27.5){material.specularColor*=.42;material.specularF90=.16;}'],
  ['reflectedLight.indirectDiffuse*=crev_;','if(craft_>26.5&&craft_<27.5)reflectedLight.indirectSpecular*=.30;reflectedLight.indirectDiffuse*=crev_;'],
  ['#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   if(craft_>21.5&&craft_<23.5||craft_>25.5&&craft_<26.5){float back=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=pow(max(thin_,vec3(1e-4)),vec3(.85))*directionalLights[0].color*RECIPROCAL_PI*back*.36;}
   #endif`]
 ],[['varying float own;','varying float own;attribute vec3 solid;varying vec3 solid_;'],['mat_=matter;','mat_=matter;solid_=solid;'],['#include <begin_vertex>',`#include <begin_vertex>
  if(matter.z>26.5&&matter.z<27.5){
   mat4 own_=modelViewMatrix;
   #ifdef USE_BATCHING
   own_=own_*batchingMatrix;
   #endif
   // The square lies some way or other in the crate. Here it is taken back to its middle and turned to the lens.
   vec3 a_=normalize(cross(vec3(0.,1.,0.),normal)),b_=cross(normal,a_);transformed-=solid.x*.62*(matter.x*a_+matter.y*b_);
   vec3 z_=normalize(-(own_*vec4(transformed,1.)).xyz),x_=normalize(cross(vec3(0.,1.,0.),z_)),y_=cross(z_,x_);// and comes forward by most of its radius, out of its own shadow.
   transformed+=solid.x*(vec4(matter.x*x_+matter.y*y_+.85*z_,0.)*own_).xyz;}`]])
 return m
}
// Where each corner lies in its own trunk. What never told it stands at the pith and is no carving.
const trunks=new WeakMap<Kit,number[]>()
export const solidOf=(k:Kit)=>{let a=trunks.get(k);if(!a)trunks.set(k,a=[]);while(a.length<k.p.length)a.push(0);return a}
export const withSolid=(k:Kit)=>{const solid=solidOf(k),g=k.geometry();g.setAttribute('solid',new T.Float32BufferAttribute(solid,3));trunks.delete(k);return g}
// A surface worked from the round: at(u,v) says where each point lies, u once round and v from foot to head. The
// light on it comes from the surface itself, so feathers and muscles need no seams. `crisp`: one colour for each
// patch, for stripes that are sewn and not painted.
export function form(k:Kit,nu:number,nv:number,at:(u:number,v:number)=>P,l:number,t:C|((u:number,v:number,p:P)=>C),closed=true,crisp=false){
 // On Performance the same thing with a third of the corners.
 if(k.far){nu=Math.max(6,Math.round(nu*(crisp?1:.62)));nv=Math.max(1,Math.round(nv*.62))}
 const p:P[][]=[],n:P[][]=[];for(let j=0;j<=nv;j++)p.push(Array.from({length:nu+1},(_,i)=>at(closed&&i===nu?0:i/nu,j/nv)))
 for(let j=0;j<=nv;j++){n.push([]);for(let i=0;i<=nu;i++){const w=(i:number)=>closed?(i+nu)%nu:Math.max(0,Math.min(nu,i)),a=p[j][w(i+1)],b=p[j][w(i-1)],c=p[Math.min(nv,j+1)][i],d=p[Math.max(0,j-1)][i],x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=Math.hypot(...m)||1;n[j].push([m[0]/s,m[1]/s,m[2]/s])}}
 // At a pole the ring has no width; its light is that of the ring beside it, all together.
 for(const [j,o] of [[0,1],[nv,nv-1]] as const)if(Math.hypot(p[j][0][0]-p[j][nu>>1][0],p[j][0][1]-p[j][nu>>1][1],p[j][0][2]-p[j][nu>>1][2])<1e-4){const m=n[o].slice(0,nu).reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]] as P,[0,0,0] as P),s=Math.hypot(...m)||1;for(let i=0;i<=nu;i++)n[j][i]=[m[0]/s,m[1]/s,m[2]/s]}
 const c=typeof t==='function'?t:()=>t
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)for(const [a,b] of [[j,i],[j,i+1],[j+1,i+1],[j,i],[j+1,i+1],[j+1,i]]){const q=p[a][b];k.p.push(...q);k.n.push(...n[a][b]);k.m.push(b/nu*3,a/nv*3,l);k.c.push(...(crisp?c((i+.5)/nu,(j+.5)/nv,q):c(b/nu,a/nv,q)))}
}
