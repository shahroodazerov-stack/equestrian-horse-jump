// The slates beside the stable doors: the name of whoever lives there, in chalk,
// over what was wiped off before.
import * as T from 'three'
import {canvasTexture,rand} from '../mesh'
export const cell=(i:number)=>[(i%4)*.25+.004,1-(Math.floor(i/4)+1)*.25+.004,(i%4+1)*.25-.004,1-Math.floor(i/4)*.25-.004] as const
// Places on the sheet: six names, then letters of the riding school on old boards.
export const letterCell=(l:string)=>cell(8+'AKEHCMBF'.indexOf(l))
export function slates(names:readonly (string|undefined)[]):T.Texture{
 const q=rand(331)
 const map=canvasTexture(1024,512,c=>{
  c.fillStyle='#2c2f31';c.fillRect(0,0,1024,512)
  for(let i=0;i<16;i++){
   const x=i%4*256,y=Math.floor(i/4)*128,letter=i>=8;c.save();c.beginPath();c.rect(x,y,256,128);c.clip()
   if(letter){
    c.fillStyle='#b8ae98';c.fillRect(x,y,256,128);for(let k=0;k<90;k++){c.fillStyle=`rgba(${q()<.5?'88,74,56':'214,206,190'},${.05+.14*q()})`;c.fillRect(x+256*q()-20,y,2+9*q(),128)}
    c.font="700 104px 'Archivo Variable',Arial,sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(38,34,30,.86)';c.fillText('AKEHCMBF'[i-8],x+128,y+70)
    for(let k=0;k<26;k++){c.fillStyle='rgba(176,165,142,.55)';c.fillRect(x+70+116*q(),y+20+90*q(),1+5*q(),1+3*q())}
   }else{
    for(let k=0;k<26;k++){c.fillStyle=`rgba(210,214,212,${.015+.035*q()})`;c.beginPath();c.ellipse(x+256*q(),y+128*q(),30+60*q(),8+18*q(),q()-.5,0,7);c.fill()}
    const name=names[i];if(name){let size=54;do{c.font=`600 ${size}px 'Archivo Variable',Arial,sans-serif`;size-=3}while(c.measureText(name).width>222&&size>18)
     c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(226,226,218,.90)';c.save();c.translate(x+128,y+56);c.rotate((q()-.5)*.03);c.fillText(name,0,0);c.restore()
     c.fillStyle='rgba(214,214,206,.42)';c.font="500 19px 'Archivo Variable',Arial,sans-serif";c.fillText(['7 · 12 · 18','7 · 18','hay 2 ×','7 · 12 · 18','oats 1 ½','7 · 18'][i%6],x+128+20*(q()-.5),y+104)
     for(let k=0;k<60;k++){c.fillStyle='rgba(44,47,49,.5)';c.fillRect(x+20+216*q(),y+20+90*q(),2+6*q(),1.5)}}
   }
   c.restore()
  }
 })
 map.anisotropy=4;return map
}
