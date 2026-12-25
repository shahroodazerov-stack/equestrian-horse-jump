// The films behind the menus. The game drew them itself, a fence of 1.60 m four
// times slower than life: tools/interface/film.mjs. One picture stands there at
// once, the film begins when it can play, and one shot is cut to the next. With
// reduced motion and on the lightest picture the still remains.
import {app} from '../app/state'
import {low} from '../app/apply'
import {ui} from '../ui'
import './film.css'
// Each film opens in the place that its line names. Both shots have a still.
const shots:Record<string,string[]>={rome:['sun','clock'],paris:['clock','sun']}
// The film of a venue. Every other venue has its photograph.
export const filmOf=(site?:number)=>site===undefined||site===4?'rome':site===5?'paris':undefined
// The still is the picture at this second of the shot, so the film goes on from it and does
// not jump. In both the rider can be seen beside the horse's neck.
const begins:Record<string,number>={clock:1.2,sun:26/30}
const layer=document.createElement('div');layer.id='film';layer.hidden=true;ui.before(layer)
const still=new Image();still.alt='';layer.append(still)
const reels=[0,1].map(()=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');layer.append(v);return v})
let list:string[]=[],at=0,on=0,name=''
const src=(shot:string)=>`./film/${shot}.webm`
const calm=()=>app.cfg.reduced||low()||matchMedia('(prefers-reduced-motion:reduce)').matches
const load=(v:HTMLVideoElement,shot:string)=>{if(v.dataset.shot!==shot){v.dataset.shot=shot;v.src=src(shot)}else v.currentTime=0}
// The reel that waits holds the next shot already, so that a cut is a cut.
function cut(){
 const now=reels[on]
 void now.play().then(()=>{if(!name)return now.pause();for(const v of reels)v.classList.toggle('on',v===now);load(reels[1-on],list[(at+1)%list.length])},()=>{})
}
for(const v of reels)v.addEventListener('ended',()=>{if(v!==reels[on]||!name)return;on=1-on;at=(at+1)%list.length;cut()})
// A shot that cannot be read is left out, and the film goes on without it.
for(const v of reels)v.addEventListener('error',()=>{
 const bad=v.dataset.shot;if(!name||!bad)return
 const now=list[at];list=list.filter(s=>s!==bad);delete v.dataset.shot;if(!list.length)return
 at=Math.max(0,list.indexOf(now));if(v===reels[on])v.classList.remove('on');load(v,list[(at+(v===reels[on]?0:1))%list.length])
 if(v===reels[on])cut()
})
export function film(want?:string){
 if(want===name)return
 name=want&&shots[want]?want:''
 layer.hidden=!name
 for(const v of reels){v.pause();v.classList.remove('on')}
 if(!name)return
 list=shots[name];at=0
 still.src=`./film/${list[0]}.webp`
 if(calm())return
 load(reels[on],list[0]);reels[on].currentTime=begins[list[0]];cut()
}
document.addEventListener('visibilitychange',()=>{if(name&&!calm())document.hidden?reels[on].pause():void reels[on].play().catch(()=>{})})
