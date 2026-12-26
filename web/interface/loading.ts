// Something true about the sport while the horses are brought in. Each line
// has its source beside it, and a line without one does not go in.
import {tr} from '../../content/text'
const facts:[text:()=>string,source:string][]=[
 [()=>tr`Highest fence jumped with a rider: 2.47 m, 1949.`,'https://www.guinnessworldrecords.com/world-records/highest-jump-by-a-horse'],
 [()=>tr`A horse sees about 350 degrees around itself, and nothing right in front of its forehead.`,'https://en.wikipedia.org/wiki/Equine_vision'],
 [()=>tr`Olympic riding is open to women and men in the same class. Dressage began it in 1952.`,'https://en.wikipedia.org/wiki/Equestrian_events_at_the_Summer_Olympics']
]
const sign=document.getElementById('load'),stage=document.getElementById('stage')
if(sign&&stage){
 // What is being loaded goes to those who hear it. To the eye there is one line
 // that grows: a third at once, and more with everything that has arrived.
 const p=document.createElement('small'),pole=document.createElement('div'),foot=document.createElement('footer'),full=9
 p.textContent=facts[Math.floor(Math.random()*facts.length)][0]();pole.id='pole';pole.innerHTML='<i></i>'.repeat(full)
 let on=0;const lay=()=>{on=Math.min(full,on+3);[...pole.children].forEach((e,i)=>e.classList.toggle('on',i<on))};lay()
 foot.append(p,pole);sign.append(foot);stage.className='sr';stage.setAttribute('role','status')
 new MutationObserver(()=>{lay();if(document.getElementById('load')?.querySelector('[data-act=reload]'))stage.className=''}).observe(sign,{childList:true,subtree:true,characterData:true})
}
