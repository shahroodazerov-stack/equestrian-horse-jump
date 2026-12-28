// The two lamps with a shadow are parallel light, as a sun is, and would light the last tent and the palms behind the car park
// as brightly as the sand. The banks of a real mast are aimed at the ring, and a few metres behind the rail one stands in the dark.
// So in a ring with its own masts they fade outside of it. Where the ring lies travels in the colour of the distant light, like
// clouds and follow spots (web/sun-shadow.ts): red and blue are its half widths, with its middle behind the point, green is
// minus four less a twentieth of the metres in which the light falls to a third.
import * as T from 'three'

export const mastFall=(l:T.DirectionalLight,x:readonly [number,number],z:readonly [number,number],reach:number)=>{
 const pack=(a:number,b:number)=>Math.floor((b-a)/2)+Math.min(.99,Math.max(0,((a+b)/2+50)/100));l.intensity=1;l.color.setRGB(pack(...x),-4-reach/20,pack(...z))
}
const known='float mastFall(',chunk=T.ShaderChunk.lights_fragment_begin,at=chunk.lastIndexOf('RE_Direct( directLight')
if(!T.ShaderChunk.lights_pars_begin.includes(known)){
 if(at<chunk.indexOf('directionalLight = directionalLights[ i ]'))throw Error('Unexpected directional lighting')
 T.ShaderChunk.lights_pars_begin+=`
#if NUM_DIR_LIGHTS > 1
 float mastFall(vec3 kind,vec3 at){
  if(kind.g>-4.||kind.g<-8.)return 1.;
  vec2 mid=fract(kind.rb)*100.-50.;float out_=length(max(abs(at.xz-mid)-floor(kind.rb),0.));
  return .03+.97*exp(out_/((kind.g+4.)*20.));
 }
#endif
`
 T.ShaderChunk.lights_fragment_begin=chunk.slice(0,at)+`
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX != 1
  directLight.color*=mastFall(directionalLights[ 1 ].color,cameraPosition-vViewPosition*mat3(viewMatrix));
  #endif
 `+chunk.slice(at)
}
