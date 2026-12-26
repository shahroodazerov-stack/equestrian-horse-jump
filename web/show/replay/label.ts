// What stands at the lower left of a replay: the number of the fence in white, what happened there and why, and
// that it is a replay. The plate that fills the screen before it ends up exactly here (wipe.ts).
import {capitals} from '../../interface/names'
import './label.css'
const make=(tag:string,cls:string)=>{const e=document.createElement(tag);e.className=cls;return e}
const put=(e:HTMLElement,text:string)=>{if(e.textContent!==text)e.textContent=text;e.hidden=!text}
export class Label{
 readonly box=make('div','')
 private readonly no=make('b','no');private readonly head=make('b','head');private readonly text=make('p','');private readonly tag=make('span','re')
 constructor(){const words=make('div','words');words.append(this.head,this.text);this.box.id='why';this.box.append(this.no,words,this.tag)}
 set(q:{no:string,head:string,tag?:string}){put(this.no,q.no);put(this.head,capitals(q.head));put(this.tag,capitals(q.tag??''));this.say('')}
 say(text:string){put(this.text,text)}
}
