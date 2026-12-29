// Printing coordinates run from the staff to the fly and top to bottom.
// Use one design on the small hand-held cloths and the promenade flags.
const white=0xfffbf5,red=0xdb1c32,navy=0x102b62
// Right half of the Canadian maple leaf including the stem.
const maple=[
 [0,.041],[.057,.161],[.095,.14],[.075,.374],[.137,.261],[.154,.312],
 [.222,.292],[.202,.41],[.239,.425],[.13,.639],[.146,.713],
 [.007,.678],[.011,.929],[0,.929]
]
function leaf(x:number,y:number){
 let inside=false
 for(let i=1;i<maple.length;i++){
  const [a,b]=maple[i-1],[c,d]=maple[i]
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
// Inside a five-pointed star with one tip up.
const star=(x:number,y:number,r:number)=>{
 const d=Math.hypot(x,y);if(d>r)return false
 let hits=0
 for(let i=0;i<5;i++){const a=2*Math.PI*i/5;if(x*Math.sin(a)-y*Math.cos(a)<r*.309)hits++}
 return hits>=4
}
export function printInk(scene:string,u:number,v:number){
 const x=Math.abs(u-.5),y=Math.abs(v-.5)
 switch(scene){
  case 'cable':return v<1/3?0x1b1c20:v<2/3?0xd31824:0xffca17
  case 'alpine':return x>.25||leaf(x,v)?0xe51d32:white
  case 'iron':return u<1/3?0x008756:u<2/3?white:0xff802d
  case 'villa':return u<1/3?0x008c54:u<2/3?white:red
  case 'glass':return u<1/3?navy:u<2/3?white:red
  case 'harbour':return v<.5?0xce142e:white
  case 'crescent':return u<.363-.093*Math.abs(2*((9*v)%1)-1)?white:0x841b41
  case 'hall':return Math.max(x,y)<10/32&&Math.min(x,y)<3/32?white:0xe51b2a
  case 'royal':{
   // The diagonal red cross changes sides at the middle of the flag.
   if(x<.05||y<.1)return red
   if(x<1/12||y<1/6)return white
   const offset=(v<.5?y-x:x-y)*Math.sign(u-.5)
   return Math.abs(offset)>.112?navy:offset>0&&offset<.074?red:white
  }
  case 'gb':return printInk('royal',u,v)
  case 'fr':return printInk('glass',u,v)
  case 'ch':return printInk('hall',u,v)
  case 'de':return printInk('cable',u,v)
  case 'us':if(u<.4&&v<7/13){const i=u/.4*6,j=v/(7/13)*5,a=i%1-.5,b=j%1-.5;return a*a+b*b*.6<.055?white:navy}return Math.floor(v*13)%2?white:0xb3223a
  case 'se':return y<.1||Math.abs(u-.375)<.0625?0xfecc02:0x0b5ea8
  case 'nl':return v<1/3?0xae1c28:v<2/3?white:0x21468b
  case 'mx':return u<1/3?0x0a6b4a:u<2/3?x*x*.9+y*y<.017&&x*x*.9+y*y>.006?0x7a6a3a:white:0xc8202f
  case 'br':{const d=x*1.5;return d*d+y*y<.055?0x1b2f7a:x/.42+y/.40<1?0xffdc02:0x0c9340}
  case 'cn':{const a=(u-.17)*1.5,b=v-.25;if(star(a,b,.15))return 0xffde00;for(const [p,q] of [[.333,.1],[.4,.2],[.4,.35],[.333,.45]])if(star((u-p)*1.5,v-q,.05))return 0xffde00;return 0xde2910}
  case 'jp':return x*x*2.25+y*y<.09?0xbc1530:white
  case 'au':{if(u<.5&&v<.5)return printInk('royal',u*2,v*2);if(star((u-.25)*1.5,v-.75,.13))return white;for(const [p,q,r] of [[.75,.2,.07],[.65,.45,.07],[.86,.4,.07],[.75,.83,.07],[.8,.55,.035]])if(star((u-p)*1.5,v-q,r))return white;return navy}
  case 'sa':return v>.80&&v<.88?white:0x0f6b3a
  case 'pt':{const a=(u-.4)*1.5,b=v-.5,d=a*a+b*b;return d<.012?white:d<.032?0xffe000:u<.4?0x0b6b3c:0xd8202c}
  case 'es':return y<.25?0xf5c21b:0xb8162c
  case 'athens':{const n=Math.floor(v*9);if(u<10/27&&n<5)return Math.floor(u*13.5)===2||n===2?white:0x0d5eaf;return n%2?white:0x0d5eaf}
  default:throw Error('No home flag for '+scene)
 }
}
export function printFlag(scene:string,pixels:Uint8Array|Uint8ClampedArray,width:number,height:number){
 for(let y=0,k=0;y<height;y++)for(let x=0;x<width;x++){
  const color=printInk(scene,(x+.5)/width,(y+.5)/height)
  pixels[k++]=color>>16;pixels[k++]=(color>>8)&255;pixels[k++]=color&255;pixels[k++]=255
 }
}
// Cell 12 is reserved for the host on tour. Keep adjacent poles
// different even where the original atlas already has the same design.
const original:Record<string,number>={cable:3,iron:9,villa:1,glass:0}
export function parade(scene:string,site:number,side:number,i:number){
 if(!site)return (i+side*3+8)%16
 const offset=site*7+side*3
 if((i+offset)%5===0)return 12
 const foreign=[0,1,2,3,4,5,6,7,8,9,10,11,13,14,15].filter(n=>n!==original[scene])
 return foreign[(i+offset)%foreign.length]
}
