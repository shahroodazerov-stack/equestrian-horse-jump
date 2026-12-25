// The number at the bucket: what the horse will have in it on Friday, with what
// lies in the trough now. It moves with every scoop, and the ride reads it.
// The page of the yard knows nothing of this. The number comes when somebody
// begins to feed and goes with the page.
import './bucket.css'
import {energyWord} from '../../../content/yard/effect'
import {app} from '../../app/state'
import {ui} from '../../ui'
import {energyOf} from '../effect'
import type {Life} from '../life'
import {peek} from './yard'

type Trough={state:{ration:Life['feed'],phase:string},spots:{oats:never},screen(p:never):readonly [number,number]}
let ticking=false
function look(){
 const w=peek(),open=app.screen==='yard'&&w.mode==='work';if(!open){ticking=false;return}
 requestAnimationFrame(look)
 const work=w.made?.work,page=ui.querySelector<HTMLElement>('.yard.work');if(work?.kind!=='feed'||!page||!w.life||!w.showing)return
 const scene=work.scene as unknown as Trough,s=scene.state;let p=page.querySelector<HTMLElement>('.energy')
 if(!p){p=document.createElement('p');p.className='energy';p.innerHTML=`<span>${energyWord()}</span><b></b>`;page.prepend(p)}
 // As long as nothing is in the trough the feed of last week counts.
 const fed=s.ration.some(n=>n>0),n=String(energyOf(w.life,w.all.at,fed?s.ration[1]:w.life.feed[1])),b=p.lastElementChild!;if(b.textContent!==n)b.textContent=n
 // It stands below the oats and above the words and their row, and once the horse eats it stays where it was.
 if(s.phase==='fill'){const [x,y]=scene.screen(scene.spots.oats),half=p.offsetWidth/2/innerWidth*100;const words=page.querySelector('.said')?.getBoundingClientRect(),row=words?.height?words.top:page.querySelector('footer .actions')?.getBoundingClientRect().top??innerHeight,low=(row-p.offsetHeight-8)/innerHeight*100;p.style.left=Math.min(98-half,Math.max(2+half,50*(x+1))).toFixed(1)+'%';p.style.top=Math.min(80,low,50*(1-y)+9).toFixed(1)+'%'}
}
new MutationObserver(()=>{if(!ticking&&app.screen==='yard'&&ui.querySelector('.yard.work')){ticking=true;requestAnimationFrame(look)}}).observe(ui,{childList:true})
