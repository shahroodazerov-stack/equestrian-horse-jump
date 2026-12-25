// The album on the screen: one page at a time, as large as the window, with one key that
// turns it and one that leaves it. It stands before the page of the winter, and before the
// page of the horses on the day one of them leaves.
//
//   const book=album({page,toast})
//   book.open({leaves,book,file,then})    shows it, `then` comes after it
//   book.act(a)                                      true if the button was one of its own
import {say,tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import {horseAt} from '../../interface/pictures'
import {saveFile} from '../../save-file'
import {announce,btn,legend,ui} from '../../ui'
import {sound} from '../../interface/sound'
import {urlOf} from '../photos/store'
import type {Leaf} from './choose'
import {marginOf,paint,type Page,type Picture} from './paint'
import {aloud,wordsOf,type Book} from './words'
import './album.css'

export type Open={leaves:Leaf[],book:Book,file:string,then:()=>void}
type Host={page(name:string,back?:string):void,toast(text:string):void}
// The size of a page that is saved: what is posted fills a screen.
const sheet=[1920,1080] as const
const stable='12',photo=(d:Leaf)=>d.place?places[d.place].land?'land-'+places[d.place].land:String(places[d.place].site):stable
const loaded=new Map<string,Promise<Picture|undefined>>()
function load(src:string,at:number,print:boolean):Promise<Picture|undefined>{
 let p=loaded.get(src)
 if(!p)loaded.set(src,p=new Promise(done=>{const i=new Image();i.onload=()=>done({image:i,w:i.naturalWidth,h:i.naturalHeight,at,print});i.onerror=()=>done(undefined);i.src=src}))
 return p
}
// The print, or the photograph of the place where there is none.
const pictureOf=async(d:Leaf)=>{const own=d.print&&urlOf(d.print),got=own?await load(own,.5,true):undefined;return got??load(`./venues/${photo(d)}.webp`,horseAt(photo(d)),false)}

export function album(h:Host){
 let now:Open|undefined,i=0,saving=false,turn=0,way=0,edge=''
 const pageOf=async(n:number):Promise<Page>=>{
  const q=now!,d=q.leaves[n],strip=d.k==='sum'||d.k==='count'?(await Promise.all(q.leaves.filter(l=>l!==d&&(l.print||l.k==='day')).map(pictureOf))).filter((p):p is Picture=>!!p):undefined,picture=d.k==='sum'?undefined:await pictureOf(d)
  return {key:d.key,i:n,n:q.leaves.length,words:wordsOf(d,q.book),foot:q.book.horse?tr`${q.book.horse} and ${q.book.name}`:[q.book.name,tr`season ${q.book.season}`].join(', '),...(picture?{picture}:{}),...(strip?{strip:d.k==='count'&&picture?[...strip,picture]:strip}:{})}
 }
 const fonts=()=>Promise.all(["800 90px 'Saira Variable'","470 20px 'Saira Variable'"].map(f=>document.fonts?.load(f).catch(()=>[]))).then(()=>{})
 async function draw(){
  const c=ui.querySelector<HTMLCanvasElement>('.leaf canvas:not(.under)'),n=i,q=now,mine=++turn;if(!c||!q)return
  await fonts();if(now!==q)return;const p=await pageOf(n);if(now!==q||i!==n||mine!==turn||!c.isConnected)return
  const {clientWidth:w,clientHeight:hh}=c,dpr=Math.min(3,devicePixelRatio||1);if(!w||!hh)return
  edge=marginOf(w,hh).toFixed(1)+'px';ui.querySelector<HTMLElement>('.leaf')!.style.setProperty('--m',edge)
  c.width=Math.round(w*dpr);c.height=Math.round(hh*dpr);const g=c.getContext('2d')!;g.scale(dpr,dpr);paint(g,w,hh,p,w<700||hh<460?13:14);c.dataset.drawn=String(n)
  // The new page slides over the one that lay there, and only then that one goes.
  const under=ui.querySelector('.leaf .under');if(under){c.classList.add(way<0?'from-left':'from-right');setTimeout(()=>under.remove(),200)}
  if(q.leaves[n+1])void pageOf(n+1)
 }
 function show(){
  const was=way?[...ui.querySelectorAll<HTMLCanvasElement>('.leaf canvas')].filter(c=>c.dataset.drawn).pop():undefined,q=now!,last=i===q.leaves.length-1,text=aloud(wordsOf(q.leaves[i],q.book));h.page('career','c-leafoff')
  // At the end it can be kept, and before that nobody is asked.
  ui.innerHTML=`<div class="cover leaf"${edge&&` style="--m:${edge}"`}><button class="paper" data-act="c-leafon" tabindex="-1" aria-label="${say(text)}"><canvas></canvas></button><footer class="bar"><div class="actions">${btn('c-leafon',last?tr`Close`:tr`Next page`,'primary')}${last?btn('c-leafsave',tr`Save as pictures`,'secondary'):''}</div><div class="legend">${i?btn('c-leafback',tr`Page before`,'crumb'):''}${last?'':`<button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Skip`}</button>`}</div></footer></div>`
  if(was){was.className='under';ui.querySelector('.leaf .paper')!.prepend(was);sound('paper')}
  announce(text);void draw();ui.querySelector<HTMLElement>('.primary')?.focus({preventScroll:true})
 }
 function leave(){const q=now;now=undefined;turn++;loaded.clear();q?.then()}
 async function save(){
  if(saving||!now)return
  saving=true;const q=now,c=document.createElement('canvas');[c.width,c.height]=sheet;let to=''
  try{
   await fonts()
   for(let n=0;n<q.leaves.length&&now===q;n++){
    paint(c.getContext('2d')!,...sheet,await pageOf(n))
    const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.92));if(b)to=await saveFile(`${q.file}, page ${n+1}.jpg`,b)
    // A browser drops a file if the next one comes in the same moment.
    await new Promise(r=>setTimeout(r,120))
   }
   if(to)h.toast(tr`${q.leaves.length} pictures saved, 1920 × 1080. The last one is ${to}.`)
  }finally{saving=false}
 }
 window.addEventListener('resize',()=>{if(now&&ui.querySelector('.leaf'))void draw()})
 return {
  get on(){return !!now},
  open(q:Open){if(!q.leaves.length){q.then();return}now=q;i=0;way=0;show()},
  act(a:string):boolean{
   if(!now)return false
   if(!ui.querySelector('.leaf')){now=undefined;return false}
   if(a==='c-leafon'||a==='go-right'||a==='tab-next'){if(i<now.leaves.length-1){i++;way=1;show()}else if(a==='c-leafon')leave()}
   else if(a==='c-leafback'||a==='go-left'||a==='tab-prev'){if(i){i--;way=-1;show()}}
   else if(a==='c-leafoff')leave()
   else if(a==='c-leafsave')void save()
   else return false
   return true
  }
 }
}
