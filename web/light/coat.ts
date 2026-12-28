// The light that comes back from the outside of the hair.
//
// A hair is a rod of glass with dye in it. A twentieth of the light that meets it never gets as
// far as the dye: it is thrown back from the outside, in the colour of the light. On a grey nobody sees
// that. On a dark bay, whose dye gives back two parts in a hundred, it is more than half of all that one
// sees of him, and it is what shows the muscle under the skin: the broad pale band along back, croup
// and neck of every horse in a photograph is glass roof or sky.
//
// We had thrown it away. The coat (web/hide.ts) takes the mirror of a smooth skin off him, down to six
// parts in a hundred, for a horse isn't varnished, and lays a shine of its own on the hills of the muscles.
// That shine is only there where the mirror is brighter than all the light around him, and he is under
// a bright roof over bright sand, so it nearly never was: on the shoulder in Paris .0045 came back
// of a light of .42, a hundredth part. What was left was the dye alone, five stops under the sand, and he
// was a dark hole in the middle of the picture. Here is the rest of it, at every place and every hour.
//
// It is no veil: it comes along the cone that each hair mirrors (furRadiance), so roof, stand and sand lie on
// him where they stand, and move over him as he moves. It lies on the hills of the muscles and breaks up
// with the hairs, it is several times as strong where the eye skims over them, and black hair, legs and
// tail keep their black. Straight on nearly all of it has gone through a hair and come back from its far
// wall: it has the colour of the coat. At a flat angle more of it is sky.
//
// And it comes from above. The same on all sides it was powder: from behind the croup lay there like
// felt, pale all round its edge. Now the back and the top of the croup have the sky, the buttocks and the
// belly have the ring, and in between the round of the muscle turns from one to the other.
import * as T from 'three'

export const hair={
 // Straight on, and what is added where the eye skims along the coat: shares of the light that comes in.
 // Set so that a dark bay at speed lies where the brown horses in our photographs of shows begin, at a median
 // of about 50 of 255 on shoulder and croup, and the brightest tenth near 100. When the lens was shut by a stop for the
 // day (moods.ts) this went up with it, or he had been a hole in a bright ring.
 straight:.34,skim:.66,
 // Of both: the share on what faces the ground, and on what faces the roof.
 under:{straight:.95,skim:.32},over:{straight:.94,skim:1.0},
 // Under lamps, set by contact.ts for each place: how much of what a lamp throws straight at him comes back in the same way. A
 // hall or a ring at night has dozens of them in banks, each a little further round. The sun is one, and hide.ts has its
 // glint. What of it goes through the hairs and out on all sides is `sun`, a twelfth as much: so the side in the sun
 // stands out from the other one. With .45 a dark bay was pink on every lawn.
 lamps:{value:0},share:.5,sun:.08,
 // The share of all this for the lens of the place, set by contact.ts: 1 by day, .42 under lamps.
 lens:{value:.42},
 // The most of it where the shadow of a stand or a house lies over all of him.
 shaded:.42,
 // How much of the open sky there is over the place where he stands, 0 to 1 (bounce.ts asks nooks.ts). The picture of the surroundings
 // is taken in the middle of the ring, and under a tree or the roof of a stand he shone in the light of the sky over it.
 open:{value:1},
 // What is left at his belly and between his legs of the light from all sides. In the open he stands in his own shade and there he falls
 // almost to black. In a hall the lamps hang over the whole ring and the sand under him is nearly white: in photographs of Geneva and Stuttgart the belly
 // of a bay is as light as his flank and glows like copper, 107 to 155 parts of red of 255. Ours had 57. Those are horses in the air. On the ground
 // he hides more of it from himself, and with 1.05, which gives 130, his muscles had no depth any more. Set by contact.ts.
 below:{value:.32},lit:.75,
 // 0 takes it all away, for the picture tools: before and after in one page.
 much:{value:1}
}
const done=new WeakSet<T.Material>(),of=(a:number,b:number)=>a.toFixed(3)+','+b.toFixed(3)
export function offTheHair(m:T.Material){
 if(done.has(m)||!(m instanceof T.MeshPhysicalMaterial))return
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m)
 if(!/^hide-/.test(id)||id.includes('-hair'))return
 done.add(m);m.customProgramCacheKey=()=>key.call(m)+'-hair'
 m.onBeforeCompile=(shader,r)=>{
  compile.call(m,shader,r);shader.uniforms.hairMuch=hair.much;shader.uniforms.hairLamps=hair.lamps;shader.uniforms.hairLens=hair.lens;shader.uniforms.hairOpen=hair.open;shader.uniforms.hairBelow=hair.below
  shader.fragmentShader='uniform float hairMuch,hairLamps,hairLens,hairOpen,hairBelow;\n#define HIDE_BELOW hairBelow\n'+shader.fragmentShader.replace('vec3 totalDiffuse =',`{
   float most_=max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))),flat_=1.-saturate(dot(normal,normalize(vViewPosition)));
   // Black is hair without a colour of its own: legs, tail and points stay black.
   float ink_=smoothstep(.62,.30,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/most_)*(1.-hideWhite),dyed_=dot(hideDye,vec3(.3,.6,.1));
   float back_=furry*hideAO*(1.-hideDock)*(1.-.8*hideVelvet)*(1.-.5*hideWhite)*(1.-dyed_)*(1.-dyed_)*mix(.22,1.,smoothstep(.45,1.0,restAt.y))*(1.-.84*ink_)*hideDay*clamp(1.+.45*hideGlint+.20*hideLock+.35*hideForm,.24,2.0);
   vec3 tone_=min(hideDye/most_*vec3(1.,1.03,.88),vec3(1.));
   // Brown coats in eight photographs, in the sun and in halls: where they shine (120 to 180 of 255) blue is .72 to .81 of green.
   // Ours was at .87 to .97, and white with too much blue over red hair is pink. So the shine at a flat angle loses blue as well (skim, below), on hair that has a colour.
   vec3 up_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float high_=dot(normal,up_),lay_=smoothstep(-.45,.85,high_);
   // What lights him from all sides was made half as strong again in bounce.ts, for the way from hair to hair. This light goes no such way.
   #ifdef PLACE_
    vec3 all_=irradiance*(RECIPROCAL_PI/PLACE_);float even_=evenSky;
    // The strength of it by day is set for the shade side of a horse in the sun, beside sand in the sun. When the shadow of a stand lies over all of him the
    // sand is in it too, and he shone brighter than it (Stockholm: croup 165 of 255, sand 119). Then he needs what he needs under lamps. Whether the sun
    // reaches him is written on the ground where his own shadow falls, for the picture of the ground is taken without him.
    float sunny_=textureLod(groundLight,clamp((shadowAt.xy-groundBox.xy)/groundBox.zw,0.,1.),3.).a*dot(groundSun,vec3(.3,.6,.1))/max(1e-4,dot(groundSky,vec3(.3,.6,.1)));
    float lens_=mix(min(hairLens,${hair.shaded.toFixed(2)}),hairLens,max(even_,smoothstep(.10,.70,sunny_)));
   #else
    vec3 all_=(irradiance+iblIrradiance)*RECIPROCAL_PI;float even_=0.,lens_=hairLens;
   #endif
   // Under a grey lid all the light comes this way, there is no sun beside it, and half of it is enough: with all of it
   // a bay in the rain was pink.
   // The sky is blue, and the tone of the picture deepens every colour: as it comes, a bay under a clear sky was lilac.
   vec3 come_=mix(all_,radiance,.7);come_=mix(come_,vec3(1.02,1.,.97)*dot(come_,vec3(.3,.6,.1)),.65);
   // No more than arrives where he stands. The mirror of a coat is no brighter than the light that falls on him from all sides, and that
   // is less where a crown or a roof hangs over him.
   #ifdef PLACE_
   {float falls_=dot(all_,vec3(.3,.6,.1)),comes_=dot(come_,vec3(.3,.6,.1)),cap_=1.10*falls_;come_*=(comes_>cap_?cap_/comes_:1.)*mix(.22,1.,hairOpen);}
   #endif
   // Under lamps nobody tells him how bright the ring is: the picture of the surroundings knows only sky and stands. Three
   // tenths of what the lamps throw on the sand come back from below. A lamp with a colour below nought is no
   // lamp, it carries the places of the two spots of Paris (web/sun-shadow.ts).
   #if !defined(PLACE_)&&NUM_DIR_LIGHTS>0
    vec3 ring_=vec3(0.);for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 lamp_=directionalLights[i].color;if(min(lamp_.r,min(lamp_.g,lamp_.b))>=0.)ring_+=lamp_*max(0.,dot(directionalLights[i].direction,up_));}
    come_+=ring_*(.30*RECIPROCAL_PI)*(.5-.5*high_);
   #endif
   if(hairLamps>0.)come_+=min(hairLamps*${hair.share.toFixed(2)}*reflectedLight.directDiffuse/max(material.diffuseColor,vec3(.004)),vec3(2.));
   reflectedLight.indirectSpecular+=hairMuch*lens_*mix(1.,.5,even_)*back_*come_*(${hair.straight.toFixed(3)}*mix(${of(hair.under.straight,hair.over.straight)},lay_)*tone_+${hair.skim.toFixed(3)}*mix(${of(hair.under.skim,hair.over.skim)},lay_)*flat_*flat_*sqrt(flat_)*mix(vec3(1.),sqrt(tone_)*mix(vec3(1.),vec3(1.,1.02,.78),smoothstep(.30,.65,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/most_)*(1.-hideWhite)),mix(.80,.90,even_)));
  }
  vec3 totalDiffuse =`)
 }
 m.needsUpdate=true
}
