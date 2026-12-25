// The dials of the camera and what is engraved on them. Whole stops as on a real
// lens, so that a photographer finds the numbers they know.
import {tr} from '../../content/text'
export type Dial='on'|'lens'|'stop'|'focus'|'tilt'|'light'|'grid'
export const order:readonly Dial[]=['on','lens','stop','focus','tilt','light','grid']
const range=(a:number,b:number,step:number)=>Array.from({length:Math.round((b-a)/step)+1},(_,i)=>+(a+i*step).toFixed(3))
// Distances grow by the same share at every click, as on a focusing ring. The
// first click is the eye of the horse, wherever it goes.
const metres=[0,...new Set(Array.from({length:49},(_,i)=>{const m=.6*1.1**i;return m<10?+m.toFixed(1):Math.round(m)}))]
export const marks:Record<Dial,readonly number[]>={
 on:[0,1,2,3],lens:[24,28,35,40,50,60,70,85,100,135,200],stop:[1.4,1.8,2,2.8,4,5.6,8,11,16],focus:metres,tilt:range(-20,20,1),light:range(-2,2,1/3),grid:[0,1,2]
}
export const starts:Record<Dial,number>={on:0,lens:85,stop:2.8,focus:0,tilt:0,light:0,grid:0}
export const names=():Record<Dial,string>=>({on:tr`Subject`,lens:tr`Lens`,stop:tr`Aperture`,focus:tr`Focus`,tilt:tr`Tilt`,light:tr`Exposure`,grid:tr`Grid`})
export const nearest=(k:Dial,v:number)=>marks[k].reduce((n,m,i,all)=>Math.abs(m-v)<Math.abs(all[n]-v)?i:n,0)
export function read(k:Dial,v:number):string{
 switch(k){
  case 'on':return [tr`Pair`,tr`Head`,tr`Rider`,tr`Legs`][v]
  case 'lens':return v+' mm'
  case 'stop':return 'f/'+v
  case 'focus':return v?v.toFixed(v<10?1:0)+' m':tr`Eye`
  case 'tilt':return (v>0?'+':v<0?'−':'')+Math.abs(v)+'°'
  case 'light':{const t=Math.abs(v).toFixed(1);return (t==='0.0'?'':v>0?'+':'−')+t}
  case 'grid':return [tr`Off`,tr`Thirds`,tr`Level|bubble`][v]
 }
}
// One click on, and no further than the end of the scale.
export function turned(k:Dial,v:number,clicks:number):number{const all=marks[k];return all[Math.max(0,Math.min(all.length-1,nearest(k,v)+clicks))]}
// From the eye to a distance in metres one begins where it is sharp now.
export const byHand=(metres:number,clicks:number)=>{const i=marks.focus.reduce((n,m,i,all)=>i&&Math.abs(m-metres)<Math.abs(all[n]-metres)?i:n,1);return marks.focus[Math.max(1,Math.min(marks.focus.length-1,i+clicks))]}
