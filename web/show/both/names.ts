// Who is who in the picture of the two, and by how much: a name over each of them, and at the
// one behind the seconds, which stop when he takes off as well. At the lower edge stands which fences these are and
// what the one did better. It looks like the lines of every replay (replay/replay.css).
import type {PerspectiveCamera} from 'three'
import {tr} from '../../../content/text'
import {teamStyle} from '../../interface/team'
import {Label} from '../replay/label'
import {seen} from '../replay/lines'
import type {At} from '../replay/stock'
import '../replay/replay.css'
// Metres from the middle of the horse to over the helmet.
const over=1.5
const make=<K extends keyof HTMLElementTagNameMap>(k:K,cls='')=>{const e=document.createElement(k);if(cls)e.className=cls;return e}
export class Names{
 private readonly box=make('div','tv');private readonly label=new Label()
 private readonly tips=[make('span','tip pair'),make('span','tip pair')].map(tip=>{const name=make('b'),by=make('span');by.hidden=true;tip.append(name,by);return {tip,name,by}})
 constructor(){
  this.box.id='lines';this.box.setAttribute('aria-hidden','true');this.box.append(...this.tips.map(t=>t.tip),this.label.box)
 }
 begin(hud:Element,q:{tag:string,no:string,head:string,mine:string,his:string,colour:string}){
  this.label.set(q);this.tips[0].name.textContent=q.mine;this.tips[1].name.textContent=q.his;this.tips[1].tip.style.cssText=teamStyle(q.colour)
  hud.prepend(this.box);hud.classList.add('explains')
 }
 end(){this.box.parentElement?.classList.remove('explains');this.box.remove()}
 // `late` are the seconds of the one behind, `sure` when he has taken off as well.
 draw(eye:PerspectiveCamera,mine:At,his:At,won:boolean,late:number|undefined,sure:boolean,words:string){
  this.label.say(words)
  const {right,top}=this.label.box.getBoundingClientRect()
  const put=this.tips.map((t,i)=>{
   const p=i?his:mine,at=seen([p[0],p[1]+over,p[2]],eye),shows=late!==undefined&&late>=.05&&!!i===won,text=shows?'+'+(sure?tr`${late!.toFixed(2)} s`:late!.toFixed(1)):''
   t.by.hidden=!shows;if(t.by.textContent!==text)t.by.textContent=text
   t.tip.hidden=!at||at[0]<-20||at[0]>innerWidth+20;if(!at||t.tip.hidden)return
   const w=t.tip.offsetWidth,h=t.tip.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,at[0]-w/2)),y=Math.max(8,Math.min((x<right+6?top:innerHeight)-h-6,at[1]-h-4))
   return {x,y,w,h,far:Math.hypot(...p.map((v,j)=>v-eye.position.getComponent(j)))}
  }),[a,b]=put
  // Two plates never lie on each other. The one of the horse further off goes up.
  if(a&&b&&a.x<b.x+b.w+6&&b.x<a.x+a.w+6&&Math.abs(a.y-b.y)<a.h+4){const [up,low]=a.far>b.far?[a,b]:[b,a];up.y=low.y-up.h-4;if(up.y<8){up.y=low.y+low.h+4}}
  put.forEach((q,i)=>{if(q)this.tips[i].tip.style.transform=`translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`})
 }
}
