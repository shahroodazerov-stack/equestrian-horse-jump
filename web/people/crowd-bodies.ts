// No two people are built alike. How tall somebody is comes from the seat, how broad from
// the same number that says when they clap, so the card far away and the figure close by
// have one body. Most are near the middle, a few stand out, as in any queue.
const part=(x:number)=>x-Math.floor(x)
// From 1.54 to 1.90 m for a person of 1.74 m. r from 0 to 1.
export const stature=(r:number)=>{const x=2*r-1;return .993+.052*x+.050*x*x*x}
// Slight, sturdy or stout. Few are as broad as the broadest.
const narrow=.935,broad=.18,seed=7.913,bend=1.6
export const girth=(phase:number)=>narrow+broad*part(phase*seed)**bend
export const girthGL=(phase:string)=>`(${narrow}+${broad}*pow(fract(${phase}*${seed}),${bend}))`
// The painted trousers are pale on every other person. A third keep them, the others have navy,
// charcoal, olive, brown or jeans, and what is dark already stays as it is. Skin is left alone:
// it holds far more red than any cloth of that light. own from 0 to 1, below 0 for a uniform.
const share=5.371
export const trousers=(phase:number)=>.002+.996*part(phase*share)
export const trousersOf=(phase:string)=>`(.002+.996*fract(${phase}*${share}))`
export const trousersGL=`
 vec3 trousers_(vec3 c,float own){
  if(own<=0.||own>.999||own<.34)return c;
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 t=own<.50?vec3(.030,.040,.070):own<.63?vec3(.058,.060,.064):own<.73?vec3(.110,.105,.066):own<.84?vec3(.120,.078,.048):vec3(.075,.115,.190);
  return mix(c,t*(.35+1.5*l),smoothstep(.13,.27,l)*(1.-smoothstep(1.75,2.2,c.r/max(c.b,.01))));
 }
 // Pale skin in low sun burns out to a mask, so it gets a little darker. The pictures of it were painted
 // under white light, and in the sun of an afternoon some of them are orange: those go half the way to
 // the colour that skin has. Dark skin stays.
 vec3 skin_(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,l*vec3(1.42,.91,.70),.5*smoothstep(.07,.22,l));return c*mix(vec3(1.),vec3(.78,.71,.66),smoothstep(.16,.50,l));}
 // One in four has come in white shoes. The rest wear leather, black, brown or tan, or grey canvas.
 vec3 shoes_(vec3 c,float own){
  float k=fract(own*7.31);if(own<=0.||k<.26)return min(c,vec3(.62));
  vec3 t=k<.52?vec3(.030):k<.74?vec3(.085,.050,.030):k<.87?vec3(.150,.092,.050):vec3(.13,.135,.15);
  return mix(c,t*(.5+dot(c,vec3(.8))),smoothstep(.10,.30,min(c.r,min(c.g,c.b))));
 }
`
