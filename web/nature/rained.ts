// Rain on the ground of a landscape. The blades that stand in it get wet by web/light/soak.ts and lose up to two fifths of their
// light; the drawn turf under them, the fallen leaves and the bare soil have to go the same way, or a wet meadow stands on dry
// ground. Then the wet gives back the sky, and in the ribbon that forty horses have trodden (treads.ts) it stands in puddles
// with the grass coming through. The mud of the line itself has its own water: mire.ts and track.ts.
import {lands} from '../light/places'
const soaks=(wet:number)=>{const t=Math.min(1,wet/.45);return 1-.44*t*t*(3-2*t)}
export const rained=(land?:string)=>{const night=lands[land??'']?.damp??0;return {night,turf:soaks(1)/soaks(night)}}
// In the fragment shader of wild-ground.ts, before `damp` darkens what the river has wetted. On a fair day `weather.x` is the
// damp that the night has left, and nothing here runs: that morning is painted already.
export const rainedShader=(land:string|undefined,sandy:boolean)=>{const {night,turf}=rained(land);return `{float rained_=max(clamp((weather.x-${(night+.02).toFixed(3)})/${(.80-night*.8).toFixed(3)},0.,1.),min(1.,weather.z*2.5)*.85)*step(depth,0.);
     if(rained_>.01){
      // First in spots, then everywhere; the crests of grass and soil dry first.
      float spots_=noise(q*.41+61.)*.6+noise(q*1.9+17.)*.4,here_=clamp(rained_*1.5-.5*spots_,0.,1.)*(1.-damp);
      col*=mix(vec3(1.),mix(${sandy?'vec3(.60,.585,.58)':'vec3(.56,.525,.485)'},vec3(${turf.toFixed(3)}),${sandy?'0.':'clamp(g_,0.,1.)'}),here_);
      film=max(film,here_*mix(${sandy?'.30':'.34'},.10,clamp(g_,0.,1.))*(.45+.55*smoothstep(.62,.35,cavity)));
      ${sandy?'':`float low2_=noise(q*.37+12.)*.52+noise(q*1.15+4.)*.31+noise(q*3.9)*.17,flat2_=smoothstep(.10,.03,tilt),pool2_=smoothstep(.600,.635,low2_+.20*ribbon_+.10*(rained_-1.)+.05*(fine2_-.5))*smoothstep(.12,.5,ribbon_)*flat2_*(1.-rock)*(1.-mown*.5)*(1.-puddle_);
      // Blades come up through it one by one; from afar it is half a mirror.
      float through2_=mix(smoothstep(.36,.60,noise(q*vec2(43.,37.))),.62,smoothstep(3.,12.,d));pool2_*=through2_;
      col*=1.-.55*pool2_;film=max(film,pool2_);puddle_=max(puddle_,pool2_);slope_*=1.-.92*pool2_;cavity=mix(cavity,1.,.6*pool2_);`}
     }}`}
