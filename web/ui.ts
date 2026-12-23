import {say,tr} from '../content/text'
const paths:Record<string,string>={
 ride:'M7 4l12 8-12 8z',right:'M5 12h14m-6-6 6 6-6 6',chev:'m9 6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',
 cup:'M7 3h10v6a5 5 0 0 1-10 0V3Zm0 2H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v5m-5 2h10m-7-2h4',
 fence:'M4 20V4m16 16V4M2 20h4m12 0h4M4 9h16M4 14h16M4 4h4L4 6m16-2h-4l4 2',
 replay:'M3 10a9 9 0 1 1 1 7M3 4v6h6m1-1 5 3-5 3z',
 settings:'M12 8a4 4 0 1 0 .01 8A4 4 0 1 0 12 8ZM10 2h4l.7 2.3 2 .9L19 4l2.2 3.6-1.7 1.8.4 2.2 2.1 1.3-1.3 4-2.5-.2-1.5 1.6.2 2.4-4 1.3-1.4-2.1-2.1-.4L7.6 21 4 18.8l1.1-2.2-.9-2L2 14v-4l2.3-.7.9-2L4 5 7.6 3l1.8 1.5z',
 sound:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m-6 0 6-6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',pause:'M8 5v14m8-14v14',camera:'M3 7h4l2-3h6l2 3h4v13H3zM12 9a4 4 0 1 1-.01 8A4 4 0 0 1 12 9Z',
 check:'m4 12 5 5L20 6',pin:'M12 21S4 14 4 9a8 8 0 1 1 16 0c0 5-8 12-8 12Zm0-9a3 3 0 1 0 0-6 3 3 0 1 0 0 6',
 close:'M6 6l12 12M6 18 18 6',restart:'M3 10a9 9 0 1 1 1 7M3 4v6h6',prev:'M6 4v16M18 4 8 12l10 8z',next:'M18 4v16M6 4l10 8-10 8z'
}
export const icon=(k:string)=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="'+k+'"><path d="'+paths[k]+'"/></svg>'
export const ui=document.getElementById('ui')!,live=document.getElementById('live')!
export const el=(q:string)=>document.getElementById(q)!
export const announce=(txt:string)=>{live.textContent=txt}
export const btn=(id:string,txt:string,cl='secondary',ico='')=>`<button class="${cl}" data-act="${id}">${say(txt)}${ico?icon(ico):''}</button>`
export const only=(id:string,k:string,desc:string)=>`<button class="iconbtn" data-act="${id}" title="${say(desc)}" aria-label="${say(desc)}">${icon(k)}</button>`
export const choice=(id:string,title:string,desc:string,on=false,side='')=>btn(id,`<div><h3>${say(title)}</h3><small>${say(desc)}</small></div>${side?`<em>${say(side)}</em>`:''}`,'choice'+(on?' selected':''))
export const row=(id:string,name:string,heading:string,side='')=>btn(id,`<div><strong>${say(name)}</strong>${heading?`<small>${say(heading)}</small>`:''}</div>${side?`<em>${side}</em>`:''}`,'selectrow')
export const tabs=(arr:string[],selected:number,id:string,main=false)=>`<div class="tabs"${main?' data-main':''}>`+arr.map((n,i)=>`<button class="tab${selected===i?' active':''}" data-act="${id+i}" aria-pressed="${selected===i}">${say(n)}</button>`).join('')+'</div>'
// What the buttons in reach do on this page. The marks follow the device in
// the player's hands.
export const legend={back:`<kbd>${tr`Esc`}</kbd>`,more:''}
export function relabel(back:string,more:string){
 legend.back=back;legend.more=more
 ui.querySelectorAll('.crumb i').forEach(e=>e.innerHTML=back)
 ui.querySelectorAll('.legend>span').forEach(e=>e.innerHTML=more)
}
// The photograph behind each page of the menu. A page without one lies
// over the arena itself.
// A photograph that is not in the package gives way to a general one.
ui.addEventListener('error',e=>{
 const i=e.target as HTMLImageElement,at=/venues\/(land-)?.*?(-small)?\.webp$/.exec(i.getAttribute?.('src')??'')
 if(!at)return
 if(i.dataset.spare)i.style.visibility='hidden'
 else{i.dataset.spare='1';i.src='./venues/'+(at[1]?'country':'0'+(at[2]??''))+'.webp'}
},true)
const settings:Record<string,string>={[tr`Championships`]:'night',[tr`Training`]:'0','Cross-country school':'country',[tr`Stable`]:'dressage','Start list':'1','Final standings':'1',[tr`Replays`]:'6'}
export function panel(title:string,kicker:string,body:string,actions='',wide=false,back=tr`Back`,photo=settings[title]??'',kind=''){
 const foot=back||actions?`<footer class="bar"><div class="actions">${actions}</div><div class="legend"><span>${legend.more}</span>${back?`<button class="crumb" data-act="back"><i>${legend.back}</i>${say(back)}</button>`:''}</div></footer>`:''
 ui.innerHTML=`<div class="cover panel ${wide?'wide':''} ${photo?'':'over'} ${kind}">${photo?`<img class="ground" alt="" src="./venues/${photo}.webp">`:''}<section class="sheet"><header><h2>${say(title)}</h2>${kicker?`<div class="kicker">${say(kicker)}</div>`:''}</header><div class="body click">${body}</div>${foot}</section></div>`
 announce(say(title))
}
export function filesLink(){
 return document.documentElement.dataset.kit && navigator.onLine ? `<a href="./kit/" target="_blank" class="kit" rel="noopener">${tr`Game files ↗`}</a>` : ''
}
export type Front={first?:string,career?:string,quick?:string,quit?:boolean}
export function home(active:string,mute:boolean,nosave:boolean,front:Front={}){
 const nav=(id:string,name:string,note='')=>btn(id,say(name)+(note?`<small>${note}</small>`:''),'navitem')
 ui.innerHTML=`<div class="cover home"><h1>${tr`The Last Stride`}</h1><nav class="mainnav" aria-label="${tr`Main menu`}">${active?nav('resume',tr`Continue`,active):''}${front.first?nav('lesson',front.first):''}${nav('career',tr`Career`,front.career)}${nav('circuit',tr`Grand Prix`)}${nav('trails',tr`Cross-country`)}${nav('ride',tr`Quick ride`,front.quick)}${nav('comp',tr`Championships`)}${nav('stable',tr`Stable`)}${nav('train',tr`Training`)}${nav('archive',tr`Replays`)}${nav('settings',tr`Settings`)}${front.quit?nav('quit',tr`Quit`):''}</nav><div class="foot"><button data-act="mute">${mute?tr`Sound off`:tr`Sound on`}</button><button data-act="full">${tr`Full screen`}</button>${filesLink()}${nosave?`<span>${tr`Progress cannot be saved in this browser.`}</span>`:''}</div></div>`
 announce(tr`The Last Stride. Main menu.`)
}
