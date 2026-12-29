// The air of a surveyed venue is true to scale: over the ring it hides nothing, and the space under the roof of a stand is as
// dark as it is. Behind the stands it begins to tell. What the air adds to a dark wood is blue before it is white: the park of
// Versailles, 650 metres from the ring on a summer morning, has 61, 81 and 105 where its leaves alone would have 30, 45 and 25. So
// each colour has its own thickness: a haze of .0004 is a clear day with thirty kilometres of sight, .0006 a
// hazy one, .0008 a summer afternoon by the sea with fifteen. It begins behind the near fences: at 150 metres a wood that kept its black
// between the crowns stood there like a cut-out in front of the sky. Two kilometres off the blue has had its fill and the rest catches up:
// the woods below the palace are 136, 154 and 171. Town, ground, marks and hills have distances of their own (estate.ts, land.ts); none of
// them is ever clearer than this, or the slope would stand before the trees that grow on it.
import * as T from 'three'
import {floorAt,sideOf} from '../../content/small'

const share=10000,from=30
// A scene asks for it with a density below zero. The haze itself squares it, so
// the sign changes nothing else. Landscapes have mist of their own.
export const veiled=(haze:number,milky=false)=>-haze-(milky?evening:0)
// What the air has laid over something at `far` metres.
// The evening after a hot day is another matter: white air with the low sun in it, thin over the ring and thick behind it. A density of a
// tenth more than the haze says so. `milk` is what a metre of it takes, measured on a wooded hill at 800, 1500 and 4000 metres.
export const milk=8e-4,evening=.1
export const nearHaze=`vec3 airTaken_(float far,float haze){float milk_=step(.05,haze);haze-=milk_*${evening};vec3 h=max(0.,far-${from}.)*haze*${share}.*vec3(4.2,5.,6.8)*1e-5;vec3 a_=1.-exp(-h/(1.+2.4*h));return max(a_,milk_*(1.-exp(-max(0.,far-110.)*vec3(.94,1.,1.1)*${milk})));}`
const line='float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',blend='gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );'
let hung=false
export function nearAir(){
 if(hung)return
 hung=true
 const chunk=T.ShaderChunk.fog_fragment
 if(!chunk.includes(line))throw Error('Unexpected fog shader')
 if(!chunk.includes(blend))throw Error('Unexpected fog shader')
 // The night (houseLights below) may have been hung first and sets fogFactor after this line, so the blend reads it and haze_ does not.
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  vec3 haze_=fogDensity<0.?airTaken_(vFogDepth,-fogDensity):vec3(0.);`).replace(blend,'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogDensity<0.?haze_:vec3(fogFactor));')
 T.ShaderChunk.fog_pars_fragment+=`\n#ifdef USE_FOG\n${nearHaze}\n#endif`
}
// The ring under lamps and what lies round it in the dark, for nightfall.ts. A
// density above one is the number of the place plus its haze.
let dark=false
// The numbers of the hall in Paris: Saturday evening, dusk behind the glass, and the
// prize-giving with the house lights down.
export const palaceHaze=4.0003,duskHaze=5.0003,spotHaze=6.0003
// The middle of its ring and how far the sand reaches from there, in metres for the shader.
const nave=(()=>{const e=sideOf(floorAt(5),1);return {stair:(floorAt(5).north+7).toFixed(1),z:(-e.mid).toFixed(2),x:(e.d-1.5).toFixed(2),l:(e.half-1.5).toFixed(2)}})()
const final=(()=>{const e=sideOf(floorAt(8),1);return {z:(-e.mid).toFixed(2),x:(e.d-1).toFixed(2),l:(e.half-1).toFixed(2)}})()
export function houseLights(){
 if(dark)return
 dark=true
 // The sun has only just gone: the sky still lights the land, a third as much as the lamps light the ring. It stands
 // before the haze, because town, wood and fields have a haze of their own (estate.ts).
 T.ShaderChunk.tonemapping_fragment+=`
 #if defined(USE_FOG)&&defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>9.5){
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);float out_=length(max(abs(at.xz)-vec2(43.5,58.5),0.));
   gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(1.,.82,smoothstep(6.,24.,at.y)*smoothstep(0.,7.,out_))*mix(1.,.20,smoothstep(-3.,30.,out_));
  }
 #endif`
 const chunk=T.ShaderChunk.fog_fragment,start='#ifdef USE_FOG'
 if(!chunk.includes(start)||!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity>.5){float thin=fract(fogDensity);if(thin>.5)thin-=.7;else if(thin>.25)thin-=.3;thin*=vFogDepth;fogFactor=1.-exp(-thin*thin);
   // The haze of a harbour at dusk has the colour of its lamps, and none of them stands between the houses on the slope.
   if(fogDensity>8.5&&fogDensity<9.5)fogFactor*=mix(1.,.12,smoothstep(90.,200.,vFogDepth));}`).replace(start,`#ifdef USE_FOG
  #if defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>.5&&fogDensity<9.5){
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
   float out_=length(max(abs(at.xz)-vec2(43.5,58.5),0.)),up=smoothstep(5.,12.,at.y);
   // Geneva, a final in the dark, in a ring of fifty by ninety metres. The lamps of the bridges are aimed at the fences, and the pools
   // there (nightfall.ts) run into each other. Between them the sand is half dark, a little lighter
   // under each bridge. A horse and a fence stand in the light of several lamps from the side, so
   // they lose little of it. The house lights are down: the first rows have what comes off the
   // sand, warm, and those behind them a cool rest: enough that one sees a full house from the far end.
   if(fogDensity<1.5){
    vec2 q=vec2(at.x,at.z-${final.z});out_=length(max(abs(q)-vec2(${final.x},${final.l}),0.));
    float pool=.40+.14*cos(.31416*q.y)*cos(.2856*q.x);
    pool=mix(pool,.86+.5*(pool-.40),smoothstep(.08,.45,at.y));
    vec3 house=mix(vec3(.120,.140,.195)+vec3(1.02,.86,.66)*exp(-out_/4.4),vec3(.085,.10,.14),up);
    gl_FragColor.rgb*=mix(vec3(pool),house,max(smoothstep(0.,5.,out_),up*.9));
   }
   // Port Hercule at dusk. The lamps hang eleven metres up on truss and look down on the sand: the first rows and the
   // guests under the canvas have their light, the roofs above them, the boats and the town have what is left of the sky.
   else if(fogDensity>8.5){
    out_=length(max(abs(at.xz-vec2(2.,22.))-vec2(24.,41.),0.));float gone=max(smoothstep(7.,30.,out_),smoothstep(6.6,9.2,at.y)*smoothstep(-6.,4.,out_));
    // The truss of a mast stands in the light of its own heads up to the top, and so do the frames that hold them (0059). Five of them stand in a row before the red tent.
    float mast_=1.;if(at.y>2.&&at.y<12.6){vec2 r_=at.xz-vec2(21.1,-3.5),m0=abs(at.xz-vec2(1.4,61.6)),m1=abs(at.xz-vec2(30.4,58.2)),m2=abs(r_-vec2(3.6,10.2)*clamp(floor(dot(r_,vec2(.03077,.08718))+.5),0.,4.)),m3=abs(at.xz-vec2(-26.9,4.1)),m4=abs(at.xz-vec2(4.4,-25.2)),m5=at.xz-vec2(-13.33,27.74);
     m5=abs(vec2(dot(m5,vec2(-.4061,-.9138)),dot(m5,vec2(.9138,-.4061))));m5.x=at.y>9.3?m5.x-5.9:abs(m5.x-5.);// the two towers and the beam over the screen
     float wide_=at.y>10.2?1.9:.66;mast_=smoothstep(wide_-.06,wide_+.09,min(min(max(m0.x,m0.y),max(m1.x,m1.y)),min(max(m2.x,m2.y),min(max(m3.x,m3.y),min(max(m4.x,m4.y),max(m5.x,m5.y))))));}
    // A white roof is as blue as the sky over it. The boats at the quay have what spills over the first row, a cool grey that fades from berth to berth (0060).
    vec3 rest_=mix(vec3(.125,.14,.62),vec3(.44,.40,.42)*mix(1.,.45,smoothstep(16.,95.,out_)),smoothstep(-25.,-28.,at.x)*smoothstep(46.,24.,at.y));
    // The blue lies on a roof and not under it.
    rest_=mix(rest_,vec3(.20,.17,.15),smoothstep(-.1,-.4,dot(normal,viewMatrix[1].xyz)));
    gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(2.4,2.45,2.5)*smoothstep(0.,8.,at.y)+.8,mix(vec3(1.),rest_,gone),mast_);
    // The gardens between the houses have no lamp and stand before a dark mountain. UMBRELLA is only defined for trees.
    #ifdef UMBRELLA
    gl_FragColor.rgb*=mix(vec3(1.),vec3(.26,.40,.44),smoothstep(60.,150.,out_));
    #endif
   }
   // Barcelona at nine in the evening. Masts of twenty-two metres: the trees behind the hedge stand in their light up to the crown.
   else if(fogDensity>7.5){
    float gone=max(smoothstep(14.,70.,out_),.7*smoothstep(13.,24.,at.y)*smoothstep(-6.,4.,out_));
    gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(1.),vec3(.085,.150,.235),gone);
   }
   // A ring with its own masts (floods.ts). Their beams end by themselves, and white canvas a few metres behind the rail
   // stands in full light. What is left here is only the light of the two banks that follow the pair: it stops where theirs would.
   // Lamps that are shaded and aimed at the sand alone, as at Baji Koen in August 2021: the boards behind the rail have half of its light,
   // the rows go down with the way out, and the roof of the club house is black against a black sky.
   else if(fogDensity>7.2){
    out_=length(max(abs(at.xz-vec2(0.,8.9))-vec2(41.5,51.1),0.));
    gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(1.,.52,smoothstep(0.,4.,out_))*mix(1.,.44,smoothstep(7.,30.,out_))*mix(1.,.06,smoothstep(30.,64.,out_))*mix(1.,mix(.34,.80,smoothstep(8.,1.,abs(at.z-8.9)-51.1)),smoothstep(8.,18.,at.y));
   }
   else if(fogDensity>6.95)gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(1.,.03,smoothstep(10.,44.,out_))*(1.-.5*smoothstep(13.,24.,at.y));
   // Another that stands as it really is, under the lamps every ring has. Its masts are behind the last rows and light those as well: the top
   // of a stand has two thirds of what the first row has. What lies behind the masts has only its own windows.
   else if(fogDensity>6.5){vec2 q=(abs(at.xz)-vec2(21.,30.))/vec2(26.,32.);gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(.74+.34*exp(-dot(q,q))),vec3(.66,.67,.69)*mix(1.,.62,smoothstep(3.,24.,at.y))*mix(1.,.045,smoothstep(30.,72.,out_)),smoothstep(-.5,7.,out_));}
   // Paris, the prize-giving. The beams are in web/sun-shadow.ts and stay as they are. What
   // is left of the house light lies on the seats, and one wide soft lamp on the stairs.
   else if(fogDensity>5.5){
    vec2 k=vec2(at.x/10.,(at.z+${nave.stair})/7.5);float carpet=exp(-dot(k,k));
    gl_FragColor.rgb*=mix(1.,mix(.95,.30,smoothstep(9.,17.,at.y)),max(smoothstep(0.,5.,out_),up))+2.6*carpet*(1.-smoothstep(9.,13.,at.y));
   }
   // Paris: a pool under every group of lamps on the long trusses and on the two short
   // ones, less between them and at the rail. Lamps at the foot of the ribs shine up
   // the iron, and the light is gone before it reaches the crown.
   else if(fogDensity>3.5){
    vec2 p=abs(vec2(at.x,at.z-${nave.z}));out_=length(max(p-vec2(${nave.x},${nave.l}),0.));
    vec2 q=vec2((p.x-11.)/8.,(mod(p.y-7.,14.)-7.)/6.),k=vec2(at.x/10.,(p.y-35.)/8.);
    // A ring is lit for the cameras: between two pools there is two thirds of the light, and
    // it falls off over the last metres to the rail. A rider's face must not go out on the way.
    float pool=.62+.36*exp(-dot(q,q))+.20*exp(-dot(k,k)),wall=smoothstep(25.,38.,max(p.x,p.y-28.))*smoothstep(9.,12.,at.y);
    pool*=1.-.56*smoothstep(-8.,1.,max(p.x-${nave.x},p.y-${nave.l}));
    // The sand lights the vault from below.
    float high=mix(mix(.30,.17,smoothstep(3.,12.,at.y)),.46,smoothstep(15.,26.,at.y));
    // At dusk nobody has lit the ribs yet, and the iron is black against the sky.
    // The people under the gallery have the light that comes off the sand and through the panes.
    // They sit in less than half of the light of the ring, or the wall behind a rider is brighter than his face.
    float foot=fogDensity>4.5?.35:1.25;if(fogDensity>4.5)high*=mix(1.05,.30,smoothstep(12.,20.,at.y));
    gl_FragColor.rgb*=mix(vec3(pool),vec3(high)+vec3(1.10,.93,.70)*wall*foot*exp(-max(0.,at.y-11.)/8.),max(smoothstep(0.,5.,out_),up));
   }
   // Four banks aimed at a quarter of the ring each: brightest there, a little less in
   // the middle and at the rail. The faces of the first rows are lit, the tenth row and the roof hardly, and what stands a
   // hundred metres off has only the light of its own windows.
   else if(fogDensity>2.5){vec2 q=(abs(at.xz)-vec2(21.,30.))/vec2(26.,32.);gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(.60+.50*exp(-dot(q,q))),vec3(.60,.61,.63)*(1.-.88*smoothstep(1.,9.5,at.y))*mix(1.,.045,smoothstep(16.,80.,out_)),smoothstep(-.5,7.,out_));}
   // Doha. Broad pools thirty metres apart. Between them there is less of the white lamps and the
   // blue of the sky shows on the sand; whoever stands there has the light of the masts on his
   // side and loses little. The last metres to the rail are left to the shells, and gold.
   else{
    float c_=.5+.5*cos(3.14159*(at.x+at.z)/30.)*cos(3.14159*(at.x-at.z)/30.),pool=c_*sqrt(c_)*(1.-.45*smoothstep(.55,1.15,length(at.xz/vec2(46.,62.))));
    vec3 ring=mix(vec3(.15,.19,.30),vec3(1.34,1.27,1.14),pool);ring=mix(ring,.62+.40*ring,smoothstep(.10,.60,at.y));
    gl_FragColor.rgb*=mix(ring,vec3(.62,.50,.40),smoothstep(-2.,7.,out_-2.*(1.-up)));
   }
  }
  #endif`)
}
