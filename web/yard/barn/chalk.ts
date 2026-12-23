// Chalk on slate. The letters are those of the game, written with a stick that
// breaks up on the grain of the stone, and yesterday's text is still there
// where somebody wiped it off with a sleeve.
import * as T from 'three'
import {rand} from '../../mesh'
import type {Slate} from '../../../content/yard/box'

export const size=[.40,.56] as const
const W=1024,H=Math.round(W*size[1]/size[0]),chalk='226,221,206'
export type Chalk=ReturnType<typeof chalk_>
function chalk_(){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const x=canvas.getContext('2d')!,map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const material=new T.MeshStandardMaterial({map,roughness:.82,color:0xffffff})
 function write(s:Slate){
  const r=rand(s.name.length*97+s.trust*13+5)
  const stone=x.createLinearGradient(0,0,W,H);stone.addColorStop(0,'#1d2022');stone.addColorStop(.55,'#24282a');stone.addColorStop(1,'#1b1d1f');x.fillStyle=stone;x.fillRect(0,0,W,H)
  // Wiped with a sleeve, in arcs.
  x.lineCap='round';for(let i=0;i<34;i++){x.strokeStyle=`rgba(${chalk},${.008+.016*r()})`;x.lineWidth=40+90*r();x.beginPath();x.arc(W*(r()*1.2-.1),H*(r()*1.3+.1),220+500*r(),-2.4+r(),-1.2+r());x.stroke()}
  const text=document.createElement('canvas');text.width=W;text.height=H;const q=text.getContext('2d')!,left=66,right=W-66
  q.fillStyle=`rgb(${chalk})`;q.textBaseline='alphabetic'
  const font=(px:number,weight=520,wide=100)=>{q.font=`${weight} ${px}px "Archivo Variable",Arial,sans-serif`;(q as unknown as {fontStretch:string}).fontStretch=wide>105?'expanded':'normal'}
  // A line that is too long is written smaller, as anybody would.
  const line=(t:string,at:number,y:number,px:number,weight=500,most=right-at,align:CanvasTextAlign='left')=>{font(px,weight);const w=q.measureText(t).width;if(w>most)font(px*Math.max(.62,most/w),weight);q.textAlign=align;q.save();q.translate(at,y);q.rotate((r()-.5)*.006);q.fillText(t,0,0,most);q.restore()}
  const rule=(y:number)=>{q.strokeStyle=`rgba(${chalk},.75)`;q.lineWidth=3.5;q.beginPath();q.moveTo(left,y+2*r());q.bezierCurveTo(W*.3,y-3*r(),W*.7,y+4*r(),right,y-2*r());q.stroke()}
  let y=176;line(s.name,left-5,y,158,680);y+=84;line(s.about,left,y,55);y+=68;line(s.blood,left,y,49,430);y+=50;rule(y);y+=86
  for(const [k,v,n] of s.rows){line(k,left,y,53,430);line(v,left+226,y,55,600,right-left-226-(n?108:0));if(n)line(n,right,y,53,430,96,'right');y+=83}
  if(s.rows.length){y-=30;rule(y);y+=84}
  for(const [k,v] of s.found){line(k,left,y,53,430);line(v,left+226,y,53,560,right-left-226);y+=80}
  if(s.found.length){y-=28;rule(y)}y+=94;line(s.standing,left,y,53,560,right-left-150);line(String(s.trust),right,y+10,96,660,140,'right')
  // The stone shows through where the stick skipped.
  q.globalCompositeOperation='destination-out'
  for(let i=0;i<26000;i++){q.fillStyle=`rgba(0,0,0,${.25+.6*r()})`;q.fillRect(r()*W,r()*H,1+2.2*r(),1+1.6*r())}
  x.globalAlpha=.30;x.filter='blur(3px)';x.drawImage(text,0,0);x.filter='none';x.globalAlpha=.93;x.drawImage(text,0,0);x.globalAlpha=1
  // Scratches and dust.
  for(let i=0;i<60;i++){x.strokeStyle=`rgba(${chalk},${.03+.06*r()})`;x.lineWidth=.6+r();const a=r()*W,b=r()*H,d=r()*6.3,n=20+140*r();x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(d)*n,b+Math.sin(d)*n);x.stroke()}
  map.needsUpdate=true
 }
 return {material,write,dispose(){map.dispose();material.dispose()}}
}
export {chalk_ as chalk}
