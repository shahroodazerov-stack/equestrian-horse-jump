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
// In September in New York and in April on the beach half of them have come in shorts or in a short skirt, and a stand full of
// long trousers belongs to another month. Above 2 the legs are bare from the hem down, above 3 they are dark. y is the height on
// a body that stands with its hips at nought.
const shorts=9.137
export const bared=(phase:number,share:number,tone:number)=>tone>0&&part(phase*shorts)<share?1+tone+.002+.99*part(phase*share_):0
const share_=3.719
export const baredOf=(phase:string,share:string,tone:string)=>`(${tone}>.5&&fract(${phase}*${shorts})<${share}?1.002+${tone}+.99*fract(${phase}*${share_}):0.)`
export const hemGL=`float hem_(float own){return -.25-.15*fract(own*13.7);}`
export const trousersGL=`
 ${hemGL}
 vec3 trousers_(vec3 c,float own,float y){
  if(own>1.5){
   if(y<-.79||c.r>1.75*max(c.b,.01)&&c.r>.05)return c;
   float l=dot(c,vec3(.2126,.7152,.0722)),r=fract(own);
   vec3 t=own>3.?mix(vec3(.150,.078,.050),vec3(.075,.038,.026),r):mix(vec3(.640,.440,.335),vec3(.430,.262,.180),r*r);
   // Of the cloth that was painted there only the folds are left, as the shape of a shin. The knees are a little redder.
   vec3 leg=t*(.80+.42*smoothstep(.02,.45,l))*mix(vec3(1.),vec3(1.05,.93,.90),exp(-pow((y+.44)/.05,2.)));
   vec3 cloth=mix(c,(r<.34?vec3(.30,.36,.46):r<.56?vec3(.42,.36,.27):r<.78?vec3(.035,.037,.045):vec3(.62,.61,.58))*(.45+1.1*l),.8);
   return mix(leg,cloth,smoothstep(-.012,.012,y-hem_(own)));
  }
  if(own<=0.||own>.999||own<.34)return c;
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 t=own<.50?vec3(.030,.040,.070):own<.63?vec3(.058,.060,.064):own<.73?vec3(.110,.105,.066):own<.84?vec3(.120,.078,.048):vec3(.075,.115,.190);
  return mix(c,t*(.35+1.5*l),smoothstep(.13,.27,l)*(1.-smoothstep(1.75,2.2,c.r/max(c.b,.01))));
 }
 // Pale skin in low sun burns out to a mask, so it gets a little darker. The pictures of it were painted
 // under white light, and in the sun of an afternoon some of them are orange: those go half the way to
 // the colour that skin has. Dark skin was painted as red as brick there, and gets its brown back.
 vec3 skin_(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,l*vec3(1.72,.86,.58),.6-.6*smoothstep(.04,.12,l));c=mix(c,l*vec3(1.42,.91,.70),.5*smoothstep(.07,.22,l));
  // Some of the skins are painted orange, and in the light of a hall they look like a bad tan.
  c=mix(c,l*vec3(1.50,.90,.56),.75*smoothstep(3.1,4.8,c.r/max(c.b,.004))*smoothstep(.07,.15,l));return c*mix(vec3(1.),vec3(.78,.71,.66),smoothstep(.16,.50,l));}
 // All caps came out of one navy box. A third keep it, the others are black, olive, dark red, sand or grey.
 // Where a cap ends on its picture, compressing has taken some of the blue: what is as dark as navy and not brown counts as well.
 vec3 cap_(vec3 c,float own){
  float k=fract(own*5.77),l=dot(c,vec3(.2126,.7152,.0722));if(own<=0.||k<.34||c.b<c.r*(l<.035?.8:1.3))return c;
  vec3 t=k<.50?vec3(.026,.026,.028):k<.61?vec3(.062,.064,.036):k<.72?vec3(.120,.022,.028):k<.86?vec3(.250,.200,.128):vec3(.130,.132,.138);
  return t*clamp(l/.026,.35,1.7);
 }
 // One in four has come in white shoes. The rest wear leather, black, brown or tan, or grey canvas.
 vec3 shoes_(vec3 c,float own){
  float k=fract(own*7.31);if(own<=0.||k<.26)return min(c,vec3(.62));
  vec3 t=k<.52?vec3(.030):k<.74?vec3(.085,.050,.030):k<.87?vec3(.150,.092,.050):vec3(.13,.135,.15);
  return mix(c,t*(.5+dot(c,vec3(.8))),smoothstep(.10,.30,min(c.r,min(c.g,c.b))));
 }
`
