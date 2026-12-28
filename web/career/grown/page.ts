// A horse on the day he came, and today, as one page. Both pictures lie on the same spot from
// edge to edge, and under his name stand the two dates with what he was ready for. The page
// opens on the first day and passes over into today once. After that the cursor decides: the
// date it stands on is the one that is seen.
//
//   const g=growth({life,page,store,back})
//   g.button(h)      the way there from his own page, or nothing
//   g.act(a)         true if the button was one of its own
//   g.think(winter)  after every press: takes the pictures of a horse that may come by itself,
//                    behind the page that is being read
//   g.due(winter,then)   shows them if they are ready, and `then` comes after them
import {tr} from '../../../content/text'
import {primary} from '../../app/format'
import {app} from '../../app/state'
import * as K from '../../career'
import {current,take} from '../../focus'
import {sheet} from '../../interface/season'
import {btn,ui} from '../../ui'
import {dayOf} from '../album/words'
import {seasonOf} from '../memory'
import {able,develop,forget,keep,taken,type Pair} from './develop'
import {arrives,grown,told,type Day,type Grown} from './rules'
import './grown.css'
import {drawable} from '../../view/drawable'

type Host={life():K.Career,page(name:string,back?:string):void,store():void,back(h:K.Horse):void}
const lasts=1500
const still=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
export function growth(h:Host){
 let open:{g:Grown,then?:()=>void}|undefined,timer=0
 const root=()=>ui.querySelector<HTMLElement>('.grown_'),day=(n:number)=>ui.querySelector<HTMLElement>(`[data-act=c-grownday${n}]`)
 function turn(n:number,slow=false){
  clearTimeout(timer);const r=root();if(!r)return
  r.classList.toggle('slow',slow);r.dataset.day=String(n);for(const i of [0,1])day(i)?.setAttribute('aria-pressed',String(i===n))
 }
 async function hang(p:Pair){
  const r=root(),list=[...r?.querySelectorAll<HTMLImageElement>('.ground img')??[]];if(!r||list.length<2)return
  list[0].src=p.then;list[1].src=p.now;await Promise.all(list.map(drawable));if(root()!==r)return
  r.classList.add('there');if(still())return
  // The number board goes along if it was on the first day, and stays where somebody put it.
  timer=window.setTimeout(()=>{const at=current();turn(1,true);if(at&&at===day(0)){const to=day(1);if(to){slowly=true;take(to,false)}}},lasts)
 }
 let slowly=false
 function show(g:Grown,then?:()=>void){
  const both=seasonOf(g.then.at)!==seasonOf(g.now.at),of=(d:Day)=>both?tr`${dayOf(d.at)}, season ${seasonOf(d.at)}`:dayOf(d.at)
  open={g,then};h.page('grown',then?'c-grownon':'c-horse'+g.horse.id)
  sheet({kind:'grown_',picture:'',door:'<div class="ground"><img alt=""><img alt=""></div>',title:g.horse.name,purse:[],back:tr`Back`,
   body:`<div class="days" role="group" aria-label="${g.horse.name}">${[g.then,g.now].map((d,i)=>`<button data-act="c-grownday${i}" aria-pressed="${!i}"${i||then?'':' data-first'}><span>${of(d)}</span><i>${tr`Ready for`}</i><b>${K.metres(d.grade)}</b></button>`).join('')}</div>`,
   actions:then?primary('c-grownon',tr`Next`):''})
  if(still())turn(1);else turn(0)
  const had=then&&taken(g);keep(true)
  void(had?Promise.resolve(had):develop(g)).then(p=>{if(open?.g!==g||!root())return;if(p)return hang(p);h.back(g.horse)}).catch(e=>{console.error(e);if(open?.g===g&&root())h.back(g.horse)})
 }
 // The cursor is the choice. What the page itself has laid it on turns as slowly as the page.
 ui.addEventListener('laid',e=>{
  const n=/^c-grownday(\d)$/.exec((e as CustomEvent<HTMLElement>).detail.dataset?.act??'');if(!n||!root())return
  const slow=slowly;slowly=false;if(root()!.dataset.day!==n[1])turn(+n[1],slow)
 })
 // A press on the picture is a look at the other one.
 ui.addEventListener('click',e=>{
  const r=root();if(!r?.classList.contains('there')||!e.detail||(e.target as HTMLElement).closest('button'))return
  const n=1-Number(r.dataset.day);turn(n);if(current()?.dataset.act?.startsWith('c-grownday'))take(day(n),false)
 })
 return {
  button(q:K.Horse){return able()&&grown(h.life(),q)?btn('c-grown'+q.id,tr`Then and now`):''},
  act(a:string):boolean{
   if(!a.startsWith('c-grown'))return false
   const x=a.slice(7)
   if(x==='on'){const then=open?.then;open=undefined;clearTimeout(timer);then?.()}
   else if(x.startsWith('day')){turn(+x.slice(3));take(day(+x.slice(3)),false)}
   else{const q=h.life().state!.horses.find(p=>p.id===+x),g=q&&able()?grown(h.life(),q):undefined;if(g)show(g);else if(q)h.back(q)}
   return true
  },
  think(winter:boolean){if(!able()||app.screen!=='career')return;const list=arrives(h.life(),winter);if(list.length&&!list.some(taken))void develop(list[0])},
  due(winter:boolean,then:()=>void):boolean{
   if(!able())return false
   const g=arrives(h.life(),winter).find(taken);if(!g)return false
   const p=taken(g)!;told(g.horse);h.store();show(p.of,then);return true
  }
 }
}
