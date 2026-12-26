// Names keep their room. One that is longer than its column loses the first name down to its letter,
// and what is still too long is set smaller. Nothing is cut.
const least=.72
function fit(e:HTMLElement){
 const first=e.firstChild,box=e.dataset
 e.style.fontSize='';if(box.first&&first)first.textContent=box.first
 const over=()=>e.scrollWidth>e.clientWidth+.5
 if(!e.clientWidth||!over())return
 if(first?.nodeType===Node.TEXT_NODE&&first.nextSibling&&first.textContent!.trim().length>1){box.first??=first.textContent!;first.textContent=box.first.trim()[0]+'. ';if(!over())return}
 e.style.fontSize=Math.max(least,e.clientWidth/e.scrollWidth-.01).toFixed(3)+'em'
}
// The lines along the lower edge need a second row in a small window. What stands over them at the right
// is told how high they reach.
export function overLines(page:HTMLElement,lines:HTMLElement){
 const set=()=>page.style.setProperty('--low',(page.getBoundingClientRect().bottom-lines.getBoundingClientRect().top).toFixed(1)+'px')
 set();const watch=new ResizeObserver(()=>page.isConnected?set():watch.disconnect());watch.observe(page);watch.observe(lines)
}
export function fitNames(list:HTMLElement,which:string){
 const all=()=>list.querySelectorAll<HTMLElement>(which).forEach(fit)
 all();void document.fonts?.ready.then(all)
 let wide=list.clientWidth;const watch=new ResizeObserver(()=>{if(!list.isConnected){watch.disconnect();return}if(list.clientWidth!==wide){wide=list.clientWidth;all()}});watch.observe(list)
}
