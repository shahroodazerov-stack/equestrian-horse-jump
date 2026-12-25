// The spoken line at the lower left, with the name of the voice on it. It looks
// at the list of what was said and at the clock of the ride, and keeps nothing
// else, so a replay can jump to any tick and shows the words of that tick.
import './captions.css'
import type {Said,Voice} from './commentary'
import {shown} from './reading'

// For a screen reader. It reads aloud over the ride, so by default it only gets
// what changes the round, never more than one line in five seconds, and nothing
// that is already old. With a recorded voice it is off: two voices saying the
// same words help nobody.
export type Aloud='off'|'main'|'all'
const main=new Set<Said['group']>(['who','rail','recap','wet','stop','out','end','fall','unseated','runout'])
export class Captions{
 private readonly box=document.createElement('div')
 private readonly name=document.createElement('b')
 private readonly line=document.createElement('p')
 private readonly live=document.createElement('div')
 private key=''
 private told?:Said
 private spoke=-1e9
 private typed=false
 aloud:Aloud='main'
 constructor(private readonly names:Readonly<Record<Voice,string>>){
  this.box.id='spoken';this.box.hidden=true;this.box.setAttribute('aria-hidden','true');this.box.append(this.name,this.line)
  this.live.className='sr';this.live.setAttribute('aria-live','polite');document.body.append(this.live)
 }
 // The HUD is written anew for every screen. The box goes in first, so that the
 // number over the fence and every call to the rider lie above it.
 attach(hud:Element){hud.prepend(this.box)}
 // Once a frame. What is heard is not written as well: `heard` says so for each line. `seconds` is real time,
 // for the screen reader.
 step(list:readonly Said[],tick:number,heard:(s:Said)=>boolean=()=>false,seconds=performance.now()/1000){
  const s=shown(list,tick),key=s?s.said.id+'|'+s.from+'|'+s.text:''
  if(key===this.key)return
  this.key=key;this.box.hidden=!s||heard(s.said)
  if(!s||this.box.hidden)return
  this.box.dataset.voice=s.voice;this.name.textContent=this.names[s.voice];this.line.textContent=s.text
  this.fit()
  // The first words can come before the type. It is asked for with the layout.
  if(!this.typed){this.typed=true;requestAnimationFrame(()=>document.fonts?.ready.then(()=>requestAnimationFrame(()=>this.fit())))}
  // The wipe starts again with each new voice, and only then.
  if(this.told?.voice!==s.voice||this.told?.id.split('/')[0]!==s.said.id.split('/')[0]){this.box.classList.remove('in');void this.box.offsetWidth;this.box.classList.add('in')}
  if(this.told!==s.said&&(this.aloud==='all'||this.aloud==='main'&&main.has(s.said.group))&&seconds-this.spoke>5){this.live.textContent=s.said.text;this.spoke=seconds}
  this.told=s.said
 }
 // The plate is as wide as its widest row, which the browser does not do for a
 // text in two rows. The caption for sounds stands above the voices, and in a
 // replay the voices stand above the bar, beside the results above the row of buttons.
 private fit(){
  if(this.box.hidden)return
  const p=this.line,r=document.createRange(),hud=this.box.parentElement;p.style.width='';r.selectNodeContents(p)
  const css=getComputedStyle(p),wide=Math.ceil(r.getBoundingClientRect().width+parseFloat(css.paddingLeft)+parseFloat(css.paddingRight))+1
  if(wide<p.offsetWidth)p.style.width=wide+'px'
  const bar=document.querySelector('.ride-ui')?.getBoundingClientRect();if(bar)hud?.style.setProperty('--bar',innerHeight-bar.top+'px')
  // Beside the results they stand above the row of buttons, which can have two lines.
  const row=hud?.classList.contains('beside')?document.querySelector('footer.bar')?.getBoundingClientRect():undefined;if(row?.height)hud!.style.setProperty('--row',innerHeight-row.top+'px')
  hud?.style.setProperty('--spoken',this.box.offsetHeight+'px')
 }
 clear(){this.key='';this.box.hidden=true;this.live.textContent=''}
 dispose(){this.box.remove();this.live.remove()}
}
