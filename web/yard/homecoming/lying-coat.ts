// How dark a fold of his skin is was worked out once, on a horse that stands: the armpit, the
// groin and the throat are black there, because no light ever gets in. On his back they lie
// open, and the black of them stayed on him like a stroke of ink. In here they open with him.
// What lies in straw also has its dust on him afterwards.
import * as T from 'three'
import {coat} from '../../../content/coats'
import type {Loose} from '../loose'

// `rain` is how wet it is, how much falls and the seconds, as the ride tells its coats (`web/light/soak.ts`): x, y, z.
export function lyingCoat(l:Loose,rain?:T.Vector4){
 const m=l.material,before=m.onBeforeCompile,key=m.customProgramCacheKey,open={value:0},dusty={value:0},locks={value:0},wool={value:0},lit={value:0},straw={value:new T.Vector3()},red={value:{Chestnut:1,Bay:.35}[coat(l.look.coat).group as string]??0},door={value:new T.Vector2(0,1)}
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);if(rain)s.uniforms.soakNow={value:rain};s.uniforms.openNow=open;s.uniforms.dustyNow=dusty;s.uniforms.locksNow=locks;s.uniforms.woolNow=wool;s.uniforms.redNow=red;s.uniforms.strawNow=straw;s.uniforms.strawFrom=door
  s.fragmentShader='uniform float openNow,dustyNow,locksNow,woolNow,redNow;uniform vec3 strawNow;uniform vec2 strawFrom;float strandNow_=0.,red_lc=0.;\n'+(rain?s.fragmentShader
   // The dark speckle on croup and ribs of a wet bay: the points of wet hair are finer than a point of the picture, and what one point
   // happened to hit was black or brown. From where they cannot be told apart they are one colour.
   .replace('float point_=clump_.x,light2_','float point_=clump_.x*smoothstep(.0013,.0004,px),light2_')
   // Water gathers in a few places and not in a row.
   .replace('drop_=step(.60,own_h)*','drop_=step(.60,own_h)*step(.56,cloud3(vec3(R.x*11.,R.z*8.,2.)+cloudOwn))*'):s.fragmentShader).replace('hideAO=texture2D(normalMap,vNormalMapUv).b;',`hideAO=texture2D(normalMap,vNormalMapUv).b;
    // The mouth, the nostrils and the ears are as deep as ever.
    hideAO=mix(hideAO,max(hideAO,.62+.38*hideAO),openNow*smoothstep(1.24,1.12,restAt.x));`)
   // Under one lamp near by a coat is not a skin. The hair lies in locks, along him on the trunk and down on the legs, each
   // with a light side. And straw leaves its dust on him, in patches where he had his weight.
   .replace('hideDye=dye;diffuseColor.rgb=dye;',`{float leg_=smoothstep(1.02,.80,R.y),fine_=smoothstep(.0045,.0016,px);vec3 run_=mix(vec3(R.x*26.+R.y*22.,R.y*190.-R.x*70.,R.z*190.),vec3(R.x*230.,R.y*30.,R.z*230.),leg_);
     float lock_=cloud3(run_+cloudOwn),wisp_=cloud3(run_*vec3(1.7,2.1,2.1)+cloudOwn*3.1);float hair_=(.62*lock_+.38*wisp_-.5)*locksNow*fine_*(1.-hideBare)*smoothstep(1.34,1.22,R.x)*(1.-smoothstep(.13,.07,R.y));
     dye*=1.+.55*hair_;foldUp+=.0016*hair_;
     // From five metres no lock is seen any more, but where a hundred of them lie together the coat is a little lighter or
     // darker along the way it grows. Without that he was smooth leather in the evening. On a foal it is still wool.
     if(woolNow>0.){vec3 lies2_=mix(vec3(R.x*8.+R.y*7.,R.y*58.-R.x*21.,R.z*58.),vec3(R.x*70.,R.y*9.,R.z*70.),leg_);float far_=smoothstep(.0008,.0022,px)*smoothstep(.012,.0045,px)*(1.-hideBare)*smoothstep(1.34,1.22,R.x),hanks_=(.60*cloud3(lies2_+cloudOwn*1.7)+.40*cloud3(lies2_*vec3(1.9,2.2,2.2)+cloudOwn*2.3)-.5)*far_*woolNow;float foal_lc=smoothstep(.8,1.,woolNow);dye*=1.+mix(.50,.26,foal_lc)*hanks_;foldUp+=.0016*hanks_;
      // The first coat of a foal is wool: soft waves as wide as a finger, mousy and not red, and paler where it is thin, under the belly and inside the legs.
      // Fine grain on bright orange made felt of it.
      if(foal_lc>0.){float curl_lc=.6*cloud3(R*vec3(34.,46.,34.)+cloudOwn*2.)+.4*cloud3(R*vec3(71.,95.,71.)+cloudOwn)-.5,l_lc=dot(dye,vec3(.3,.6,.1));
       dye=mix(dye,l_lc*vec3(1.62,.88,.60),.55*foal_lc*smoothstep(.55,.90,(dye.r-dye.b)/max(.004,dye.r)));dye*=1.+.34*curl_lc*foal_lc*far_;foldUp+=.0030*curl_lc*foal_lc*far_;
       dye=mix(dye,dye*1.25+vec3(.050,.038,.025),.55*foal_lc*smoothstep(.030,.075,l_lc)*max(smoothstep(1.18,1.02,R.y)*step(.80,R.y),.7*smoothstep(.62,.30,R.y))*(1.-hideHorn));}
      // Finer than that the hair is seen only where it shines: each strand of it as wide as a point of the picture, a hand long.
      strandNow_=((.72*cloud3(lies2_*mix(vec3(5.2,8.,8.),vec3(5.2,3.,5.2),leg_)/(1.+260.*px)+cloudOwn)+.28*cloud3(lies2_*2.3/(1.+160.*px)+cloudOwn*2.))-.5)*2.4*far_;
      // Under an open sky brown hair keeps its brown. Its shade was milk with a drop of lilac in it.
      float most_=max(dye.r,max(dye.g,dye.b)),hue_=(most_-dye.b)/max(.004,most_);dye*=mix(vec3(1.),mix(vec3(1.07,.92,.76),vec3(.92,1.02,1.10),smoothstep(.80,.88,hue_)),smoothstep(.22,.60,hue_)*smoothstep(.12,.035,dot(dye,vec3(.3,.6,.1)))*woolNow);
      // A chestnut was orange felt: one bright tone with a grain in it. It is dark brown hair with a copper shine, and the brightness is all in the
      // shine. The hair is long along him and as fine as before across.
      red_lc=redNow*(1.-foal_lc)*smoothstep(.62,.82,hue_)*(1.-hideWhite)*(1.-hideHorn)*(1.-hideBare)*smoothstep(1.60,1.30,R.x);
      if(red_lc>0.){dye*=mix(vec3(1.),vec3(.76,.80,.84),red_lc);
       // A strand is never narrower than three points of the picture. At one point what is drawn is chance, and that chance was the felt.
       float fine_lc=min(7.,.0060/px);strandNow_=mix(strandNow_,(cloud3(lies2_*mix(vec3(min(1.5,fine_lc),fine_lc,fine_lc),vec3(fine_lc,min(1.5,fine_lc),fine_lc),leg_)+cloudOwn)-.5)*1.3*far_,red_lc);hideFine*=1.-.7*red_lc*smoothstep(.0006,.0016,px);}
      // In the rain the hair sticks together: points as long as a finger with the dark between them, and out of them water runs down his
      // sides in threads that wander. On his back it stands, under him he stays dry for a long time.
      if(hideRain>.02){float up2_lc=clamp((1.52-R.y)/.12,0.,1.),run_lc=.62*cloud3(vec3(R.x*58.+1.5*cloudB,R.y*3.1+rainNow.y*.16,7.*sign(R.z)))+.38*cloud3(vec3(R.x*127.+1.1*cloudC,R.y*6.3+rainNow.y*.30,19.*sign(R.z))),thread_lc=smoothstep(.52,.74,run_lc)*up2_lc*smoothstep(.55,.90,R.y)*hideRain;
       float point_lc=smoothstep(-.10,.30,hanks_/max(.2,woolNow)+.5*(cloud3(lies2_*vec3(2.6,1.7,1.7)+3.)-.5));
       // The scales on forearm, thigh and flank: which way a surface looks is worked out for four points of the picture at a time, and the points of
       // wet hair are finer than that. So they came out as small tiles in rows. Out here they have a colour and no height, and on the legs,
       // where the hair lies in one wet sheet, there are hardly any.
       float sheet_lc=clamp(.45+.55*smoothstep(1.34,1.08,R.y+.06*cloudA),0.,1.)*smoothstep(.0003,.0009,px);foldUp-=hideRain*(.00026*clump_.x*smoothstep(.0013,.0004,px)+.0004*hideRun)*smoothstep(.0003,.0007,px);clump_.x*=1.-.94*sheet_lc;hideFine*=1.-.75*sheet_lc*hideRain;
       float many_lc=smoothstep(.0012,.0034,px);dye*=mix(1.,.80/(1.+.50*hanks_*many_lc),hideRain);dye*=1.-hideRain*(.30*mix(1.-point_lc,.45,many_lc)*(1.-.5*sheet_lc)+.24*thread_lc);strandNow_*=1.-.95*hideRain;hideFine*=1.-.8*hideRain*smoothstep(.0008,.0020,px);hideRun=max(hideRun,.6*thread_lc);}
      // A grey was plaster out here: one white all over. What is left of his dapples lies on quarters, ribs and shoulder, pale discs in
      // a net of slate hair. Between the locks of white hair one looks onto dark skin. He has lain in the field, more on one side than on the
      // other, and on white hair one sees it: earth at hip, ribs and elbow, green at the hocks and the knees, brushed out along the hair.
      float white_lc=greyish*smoothstep(.10,.30,dot(dye,vec3(.3,.6,.1)))*(1.-hideWhite)*(1.-hideHorn)*(1.-hideBare)*smoothstep(1.52,1.30,R.x);
      if(white_lc>.01){
       float own_lc=fract(cloudOwn.x*3.7+.31),side_lc=mix(.70,1.,step(0.,R.z*(own_lc-.5)));vec2 net_lc=cells(R*vec3(14.,16.5,13.)*(1.+.16*cloudA)+1.15*vec3(cloudA,cloudB,cloudC)+.55*vec3(cloudC,cloudA,cloudB)+cloudOwn*3.);
       float deep_lc=clamp(dapples.x,0.,1.),disc_lc=smoothstep(.76,.16,net_lc.x+.26*cloudB+.40*hanks_)*smoothstep(-.06,.30,net_lc.y-net_lc.x+.08),where_lc=smoothstep(.74,1.06,R.y)*smoothstep(.98,.60,R.x)*smoothstep(-.35,.45,cloudA+.45*smoothstep(-.1,-.6,R.x)+.25);
       float thin_lc=clamp(.5+1.15*hanks_/max(.2,woolNow)-.55*strandNow_,0.,1.);
       dye*=mix(vec3(1.),mix(mix(vec3(.56,.57,.61),vec3(.36,.365,.40),deep_lc),vec3(1.03,1.025,1.01),disc_lc),white_lc*where_lc*mix(.60,1.,smoothstep(-.35,.45,cloudC+.6*cloudA)));
       dye*=mix(vec3(1.),vec3(.66,.665,.69),white_lc*thin_lc*.62*(1.+.5*leg_));
       // Where a horse lies his weight is on the elbow, the point of the hip, the stifle and the outside of the hock, and there the earth is, in
       // patches with a torn edge and more on one side. Laid along his whole belly it was a band, and he was of two colours.
       float rag_lc=.9*(cloud3(R*vec3(7.,10.,7.)+cloudOwn*5.)-.5)+.7*(cloud3(R*vec3(19.,31.,19.)+cloudOwn*2.)-.5)+.45*hanks_;
       #define LAIN_LC(x_,y_,w_,h_) smoothstep(1.25,.10,length((R.xy-vec2(x_,y_))/vec2(w_,h_))+1.35*rag_lc)
       float lain_lc=max(max(LAIN_LC(.46,.98,.19,.15),.80*LAIN_LC(-.68,1.33,.19,.17)),max(.75*LAIN_LC(-.47,1.02,.12,.12),.45*LAIN_LC(.02,1.02,.30,.10)));
       float joint_lc=max(LAIN_LC(-.83,.55,.10,.12),.7*LAIN_LC(.62,.50,.08,.09));
       float earth_lc=smoothstep(.12,.72,max(lain_lc,joint_lc)*side_lc*(1.05+1.1*(.5-thin_lc)))*.68*white_lc*(1.-.8*hideRain);
       dye=mix(dye,mix(vec3(.140,.094,.050),vec3(.098,.106,.036),clamp(joint_lc*.75+.5*cloudC,0.,1.))*(1.+.5*hanks_),earth_lc);
       foldUp+=.0012*(disc_lc-.5)*white_lc*where_lc;}}
     // On a dark coat a little of it is seen as much as a lot on a grey, and as a film with soft ends: he is not a pinto.
     // The mane has kept it off the crest: a brown hem came out there when he threw his mane over.
     float dust_=dustyNow*smoothstep(.95,1.45,R.y+.06*cloudA)*smoothstep(.62,.44,R.x)*(.55+.45*smoothstep(-.45,.45,cloudA))*(1.-hideBare),pale_=smoothstep(.03,.30,dot(dye,vec3(.3,.6,.1)));dye=mix(dye,vec3(.36,.275,.165)*(.55+.9*lock_),mix(.048,.40,pale_)*dust_);}
    // A hoof that has gone about in straw is dry and has the dust of it on the horn, and is paler where the hair ends.
    if(strawNow.x>0.&&R.y<.24){float grain_=cloud3(vec3(R.x*330.,R.y*26.,R.z*330.))-.5,rings_=cloud3(vec3(R.x*9.,(R.y-.30*R.x)*170.,R.z*9.))-.5;
     dye=mix(dye,vec3(.330,.272,.200)*(1.+.6*grain_+.8*rings_)*mix(.72,1.12,smoothstep(.0,.07,R.y)),.34*hideHorn);
     // The coronet: where the last hairs end over the horn there is a soft pale hem as wide as a finger, and under it a line of shade.
     float hem_lc=smoothstep(.02,.35,hideHorn)*smoothstep(.98,.55,hideHorn);dye=mix(dye,vec3(.265,.215,.160)*(1.+.7*grain_),.45*hem_lc);dye*=1.-.35*smoothstep(.55,.85,hideHorn)*smoothstep(1.,.90,hideHorn);
     dye+=vec3(.014,.011,.0075)*(1.-hideHorn)*smoothstep(.235,.09,R.y)*(.35+.9*smoothstep(-.1,.5,cloudA+.6*grain_));}
    hideDye=dye;diffuseColor.rgb=dye;`)
   // The fine dark grain on his trunk from three metres was no colour at all. Each hair leans the skin a little, and from there a hair is finer
   // than a point of the picture: what one point happened to hit looked up or down, and was light or dark. (Found by switching off one thing
   // after the other: only without the lean it was gone.) From where hairs cannot be told apart, the muscles alone lean the skin.
   .replace('#include <lights_physical_fragment>',`if(woolNow>0.){vec3 muscle_lc=normalize(tbn*vec3(hideRise,sqrt(max(.05,1.-dot(hideRise,hideRise)))));normal=normalize(mix(normal,muscle_lc,smoothstep(.0006,.0015,px)*mix(.78,.94,hideRain)*(1.-hideHorn)*(1.-.8*hideBare)*smoothstep(1.34,1.16,R.x)));}
    #include <lights_physical_fragment>`)
   // A lamp a man's height over him burnt a white patch into the shoulder of a black horse. The more a place mirrors, the less is added.
   // (Wet hair lies flat and mirrors the white sky as water does, so in the rain more of it is left.)
   .replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;',`vec3 totalSpecular=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    // On black he burnt out where the lamp shines straight on the shoulder, and a patch with an edge lay there like chalk: that
    // was the whitish patch. What he mirrors is held down two and a half times as hard as before.
    totalSpecular/=1.+locksNow*mix(46.,1.5,smoothstep(.02,.25,dot(hideDye,vec3(.3,.6,.1))))*max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));
    // The straw is the brightest thing in the box, and all that hangs over it has its light from below: the belly, the insides
    // of the legs, the fetlocks. Most of it comes from in front, where his own shade does not lie. Black hair and horn show their form by what they mirror of it at the edge.
    if(strawNow.x>0.){vec3 upV_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),toDoor_=normalize((viewMatrix*vec4(strawFrom.x,0.,strawFrom.y,0.)).xyz),eye_=normalize(vViewPosition);
     float high_=max(0.,cameraPosition.y-dot(vViewPosition,upV_)-.06),low_=exp(-high_/.46),under_=.5-.5*dot(normal,upV_),front_=.5+.5*dot(normal,toDoor_),come_=low_*(.18+.82*under_)*(.22+.78*front_*front_);
     float skim2_=1.-clamp(dot(normal,eye_),0.,1.);// Next to straw a black leg would be forty times darker, and then it is a hole in the picture. The eye, which has got used to a dark box, sees more than that.
     vec3 from_=strawNow*come_*(.55+.45*hideAO)*mix(3.2,1.,smoothstep(.015,.22,dot(hideDye,vec3(.3,.6,.1))));
     totalDiffuse+=from_*RECIPROCAL_PI*(hideDye*1.15+.010);
     totalSpecular+=from_*RECIPROCAL_PI*(.016+.085*skim2_*skim2_*skim2_)*mix(1.,1.7,hideHorn)*(.55+.9*clamp(.5+hideFine,0.,1.));}
    // White hair gives back all that falls on it, and so his belly was as bright as his back. Under him there is only the grass.
    if(woolNow>0.){vec3 up_lc=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float pale_lc=smoothstep(.10,.34,dot(hideDye,vec3(.3,.6,.1)))*(1.-hideHorn),down_lc=smoothstep(.30,.95,.5-.5*dot(normal,up_lc));
     totalDiffuse*=mix(vec3(1.),vec3(.50,.53,.44),pale_lc*down_lc)*mix(1.,.86,pale_lc*woolNow);}
    // A white sky in brown hair is brown as well.
    if(woolNow>0.){float most_=max(.004,max(hideDye.r,max(hideDye.g,hideDye.b)));totalSpecular=mix(totalSpecular,dot(totalSpecular,vec3(.3,.6,.1))*sqrt(hideDye/most_)*1.25,.75*woolNow*(1.-.75*hideRain)*smoothstep(.22,.55,(most_-hideDye.b)/most_));}
    // The sky lies on his back. On wet hair it is white, and it is what one knows a wet horse by; on a chestnut it is copper.
    if(woolNow>0.&&max(red_lc,hideRain)>.01){vec3 sky_lc=reflectedLight.indirectDiffuse/max(hideDye,vec3(.012)),smooth_lc=normalize(mix(normalize(vNormal),normal,.4));float skim_lc=pow(1.-clamp(dot(smooth_lc,normalize(vViewPosition)),0.,1.),3.),top_lc=smoothstep(-.1,.95,dot(smooth_lc,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
     totalSpecular+=sky_lc*top_lc*(red_lc*(1.-hideRain)*vec3(1.,.56,.32)*(.016+.070*skim_lc)*(1.+.4*strandNow_)+hideRain*(1.-hideHorn)*vec3(.95,1.,1.04)*top_lc*(.004+.060*skim_lc)*(1.-.35*hideRun));}
    #if NUM_DIR_LIGHTS > 0
    // The hair stands off at his outline, and where the sun comes from behind it lets the light through.
    // The skin says where the outline is and not the drawn folds: the groove behind his shoulder glowed like a tear in him.
    if(woolNow>0.){vec3 sun_=directionalLights[0].direction;vec3 skin_lc=normalize(vNormal);float edge_=pow(1.-clamp(dot(normalize(mix(skin_lc,normal,.25)),normalize(vViewPosition)),0.,1.),3.);totalSpecular+=woolNow*edge_*smoothstep(-.30,.50,dot(skin_lc,sun_))*directionalLights[0].color*(hideDye*.95+.012)*.30*(.45+1.1*clamp(.5+strandNow_,0.,1.));
     // And where the sun lies on him it is not one tone: strands of it glint, and between them one looks into the coat.
     float sees_=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/max(1e-4,dot(hideDye*directionalLights[0].color,vec3(1.))*.22),0.,1.);
     vec3 half_=normalize(sun_+normalize(vViewPosition));float ridge_=pow(clamp(dot(normal,half_),0.,1.),9.);
     totalDiffuse*=1.+.34*strandNow_*sees_*woolNow;totalSpecular+=woolNow*sees_*ridge_*smoothstep(-.05,.75,strandNow_)*directionalLights[0].color*sqrt(hideDye)*.078;
     // Copper: a wide sheen over the muscles and a narrow one on top of it, both of the colour of the hair.
     if(red_lc>0.){float broad_lc=clamp(dot(normalize(mix(normalize(vNormal),normal,.35)),half_),0.,1.);totalSpecular+=red_lc*(1.-hideRain)*sees_*(.017*pow(broad_lc,7.)+.036*pow(broad_lc,30.))*(1.+.55*strandNow_)*directionalLights[0].color*vec3(1.,.52,.27);}}
    #endif`)
 }
 m.customProgramCacheKey=()=>key.call(m)+'-lying15'+(rain?'-rain':'');m.needsUpdate=true
 // The lamp hangs a man's height above him, and a coat that was brushed for a show gives it back.
 const gloss=m.specularIntensity
 // The lamp is nearer to his crest than to anything else on him, and a black mane was brown under it.
 const dark=new Map<T.MeshStandardMaterial,T.Color>(),shines=new Map<T.MeshStandardMaterial,number>(),tone=new T.Color(coat(l.look.coat).hair.mane)
 if(tone.r*.3+tone.g*.6+tone.b*.1<.03)l.mane.traverse(o=>{const q=(o as T.Mesh).material as T.MeshStandardMaterial|undefined;if(q?.userData?.shine){dark.set(q,q.color.clone());shines.set(q,q.userData.shine.value);lampless(q)}})
 // When he throws his mane up it is a hand's breadth from the lamp, and black hair was as white as an old man's. Whatever it mirrors there
 // is held down the more, the brighter it gets.
 function lampless(q:T.MeshStandardMaterial){
  const own=q.onBeforeCompile,name=q.customProgramCacheKey
  q.onBeforeCompile=(s,r)=>{own.call(q,s,r);s.uniforms.boxNow=locks;s.uniforms.fieldNow=wool;s.uniforms.lampNow=lit;s.fragmentShader='uniform float boxNow,fieldNow,lampNow;\n'+s.fragmentShader.replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;',`vec3 totalSpecular=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
   totalSpecular/=1.+(boxNow*step(fieldNow,0.)*70.+lampNow*90.)*max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));
   // In the evening the lamp hangs a metre from his crest, and the hairs that the summer had rusted were blond stripes in it.
   totalDiffuse/=1.+max(0.,lampNow-1.)*42.*max(totalDiffuse.r,max(totalDiffuse.g,totalDiffuse.b));`)}
  q.customProgramCacheKey=()=>name.call(q)+'-lampless3';q.needsUpdate=true
 }
 return {
  // Out in the yard one stands at his neck and sees single hairs. There the coat is as it always was.
  // `woolly` is how much of it one sees from a few metres, under the sky.
  box(on:boolean,woolly=0){locks.value=Number(on);wool.value=woolly;for(const [q,c] of dark){q.color.copy(c).multiplyScalar(on&&!woolly?.42:1);q.userData.shine.value=shines.get(q)!*(on&&!woolly?.45:1)};m.specularIntensity=gloss*(on?dark.size?.8:1.7:1)},
  // In the yard and the aisle he walks right under a lamp as well, and a bay with a black mane came home blond.
  under(lamp:number){lit.value=lamp},
  // The light that the bed under him gives back, and from which side most of it comes.
  bed(light?:T.Color,from?:T.Vector3){if(light)straw.value.set(light.r,light.g,light.b);else straw.value.set(0,0,0);if(from)door.value.set(from.x,from.z).normalize()},
  set(opens:number,dust:number){open.value=opens;dusty.value=dust},
  dispose(){m.onBeforeCompile=before;m.customProgramCacheKey=key;m.specularIntensity=gloss}
 }
}
void T
