// The plan of a dressage test while it is ridden, in the corner where the course has its map:
// the ring with its letters, the way of this movement in white and of the next one thin, and
// the pair. Whoever does not know the letters sees where to turn. The gate is below, as always.
import './test-plan.css'
import type {P} from '../../content/courses'
import type {Judge} from '../dressage'
import {letters} from '../venue/kit'
const k=3.3,edge=20,em=12.5,W=20*k+2*edge,H=60*k+2*edge
const px=([x,y]:readonly number[]):[number,number]=>[edge+(x+10)*k,H-edge-y*k]
const trace=(way:readonly P[])=>way.map(p=>px(p).map(v=>v.toFixed(1)).join(' ')).map((p,i)=>(i?'L':'M')+p).join('')
// Beside the boards: the letters stand outside, those of the centre line on it.
const named=letters.map(([t,x,y])=>{const side=Math.abs(x)>8,[a,b]=px([side?Math.sign(x)*10:x,Math.min(60,Math.max(0,y))]);return {t,a:side?a+Math.sign(x)*11:a,b:side?b:y>58?b-11:y<2?b+11:b,mid:!side&&y>2&&y<58}})
let of:unknown,at=-1
export function testPlan(j:Judge,s:Float32Array,goal:string){
 const box=document.getElementById('radar');if(!box)return
 if(of!==box||!box.firstChild||!box.querySelector('.court')){
  of=box;at=-1
  box.innerHTML=`<svg class="court" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="width:${(W/em).toFixed(2)}em;height:${(H/em).toFixed(2)}em"><rect x="${edge}" y="${edge}" width="${20*k}" height="${60*k}"/>${named.filter(q=>!q.mid).map(q=>`<text data-letter="${q.t}" x="${q.a.toFixed(1)}" y="${(q.b+4.6).toFixed(1)}">${q.t}</text>`).join('')}<path class="then under"/><path class="then"/><path class="ahead under"/><path class="ahead"/><g class="dot"><circle r="8"/><circle r="5.4"/></g></svg>`
 }
 if(at!==j.index){
  at=j.index
  const now=j.m?.path??[],then=j.moves[j.index+1]?.path??[]
  for(const e of box.querySelectorAll('.ahead'))e.setAttribute('d',trace(now))
  for(const e of box.querySelectorAll('.then'))e.setAttribute('d',trace(then))
  for(const e of box.querySelectorAll<SVGTextElement>('text'))e.classList.toggle('on',e.dataset.letter===goal)
 }
 const [x,y]=px([Math.max(-13,Math.min(13,s[1])),Math.max(-4,Math.min(64,s[2]))]);box.querySelector('.dot')!.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`)
}
