// From the frames of a ride to the figures of the report. No page and no
// graphics here, so tests/speed/sums.test.ts can check it.
export type Cell={place:string,preset:string,load:number,intervals:number[],cpu:number[],card?:number,steps?:[string,number][],engine?:[string,number][],held:number,calls:number,triangles:number,textures:number,geometries:number,width:number,height:number}
export type Machine={game:string,gpu:string,auto?:string,software:boolean,threads:number,memory:number,system:string,browser:string,window:string,ratio:number,display:number,engine?:string,unlimited:boolean}
// The value that this share of the frames stays under.
export const share=(of:number[],p:number)=>{const s=[...of].sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.max(0,Math.ceil(p*s.length)-1))]:NaN}
export function figures(c:Cell){
 const {intervals:t}=c,total=t.reduce((a,b)=>a+b,0)
 return {frames:t.length,rate:t.length?1000*t.length/total:0,median:share(t,.5),p95:share(t,.95),p99:share(t,.99),worst:t.reduce((a,b)=>Math.max(a,b),0),stalls:t.filter(v=>v>50).length,cpu:share(c.cpu,.5)}
}
// In words: 99 of 100 frames have to be there in time.
export const verdict=(c:Cell)=>{const f=figures(c);return !f.frames?'no picture':f.p95<=17.5&&f.p99<=25?'smooth at 60':f.p95<=34?'fine at 30':f.median<=34?'uneven':'too slow'}
// The same for somebody who does not read tables. A picture has to wait for the
// game's own work and for the card, and the longer of the two sets the pace.
const good=(c:Cell)=>/smooth|fine/.test(verdict(c))
export function plain(m:Machine,cells:Cell[]){
 const out:string[]=[],presets=['Cinematic','Balanced','Performance'].filter(p=>cells.some(c=>c.preset===p))
 if(m.software)return out
 for(const p of presets){
  const all=cells.filter(c=>c.preset===p),bad=all.filter(c=>!good(c))
  if(!bad.length){out.push(`${p} runs well everywhere${all.every(c=>/60/.test(verdict(c)))?'':', at 30 to 60 pictures a second'}.`);continue}
  // Where the browser says how long the card worked, one need not conclude it from the rest.
  const own=bad.filter(c=>{const f=figures(c);return c.card===undefined?f.cpu>.7*f.median:f.cpu>c.card}).length*2>bad.length
  out.push(`${p} is too slow or uneven in ${bad.length} of ${all.length} places: ${bad.map(c=>c.place.split(',')[0]).join(', ')}. ${own?'The processor is the brake: the game thinks too long about each picture.':'The graphics card is the brake.'}`)
 }
 const jerks=cells.filter(c=>figures(c).median<34&&figures(c).stalls>2)
 if(jerks.length)out.push(`It jerks now and then although it is fast enough: ${jerks.map(c=>c.place.split(',')[0]+' on '+c.preset).join(', ')}.`)
 const slow=cells.reduce<Cell|undefined>((a,c)=>!a||c.load>a.load?c:a,undefined)
 if(slow)out.push(`The longest wait before a ride was ${Math.round(slow.load)} seconds, for ${slow.place.split(',')[0]}.`)
 if(m.auto){const best=presets.find(p=>cells.filter(c=>c.preset===p).every(good));out.push(`Auto chooses ${m.auto} on this computer. ${best===m.auto?'That is right.':best?`${best} would be right.`:'None of the three runs well everywhere.'}`)}
 return out
}
// Which steps of a picture the card works on longest. Surfaces by their size, in the order of the picture.
const parts=(cells:Cell[])=>{const with_=cells.filter(c=>c.steps?.length);return with_.length?['What the card works on, in ms',...with_.map(c=>`${c.place}, ${c.preset}: `+[...c.steps!].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+' '+n(v,2)).join(', ')),'']:[]}
// What our own engine did for a picture, which is within the milliseconds of the processor unless other threads did it.
const ours=(cells:Cell[])=>{const with_=cells.filter(c=>c.engine?.length);return with_.length?['What the engine works on, in ms',...with_.map(c=>`${c.place}, ${c.preset}: `+[...c.engine!].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>k+' '+n(v,2)).join(', ')),'']:[]}
const n=(v:number,d=1)=>Number.isFinite(v)?v.toFixed(d):'-'
// One glance is enough: a large number for each preset, over all places, and where it was lowest.
export function glance(cells:Cell[]){
 return ['Cinematic','Balanced','Performance'].flatMap(preset=>{
  const all=cells.filter(c=>c.preset===preset&&c.intervals.length);if(!all.length)return []
  const each=all.map(c=>({place:c.place.split(',')[0],...figures(c)})),low=each.reduce((a,b)=>b.rate<a.rate?b:a)
  return [{preset,rate:Math.round(share(each.map(f=>f.rate),.5)),low:Math.round(low.rate),where:low.place,late:each.reduce((a,f)=>a+f.stalls,0)}]
 })
}
export function summary(m:Machine,cells:Cell[],failed:string[],hidden:boolean){
 const head=['Place','Preset','Frames/s','Median ms','95% ms','99% ms','Worst ms','Over 50 ms','CPU ms','Card ms','Load s','Held','Draw calls','Triangles','Textures','Pixels','Verdict']
 const rows=cells.map(c=>{const f=figures(c);return [c.place,c.preset,n(f.rate,0),n(f.median),n(f.p95),n(f.p99),n(f.worst,0),String(f.stalls),n(f.cpu),c.card===undefined?'-':n(c.card),n(c.load),String(c.held),String(c.calls),n(c.triangles/1e6,2)+' M',String(c.textures),c.width+' × '+c.height,verdict(c)]})
 const wide=head.map((h,i)=>Math.max(h.length,...rows.map(r=>r[i].length))),line=(r:string[])=>r.map((v,i)=>i<2||i===16?v.padEnd(wide[i]):v.padStart(wide[i])).join('  ').trimEnd()
 const notes=[
  m.software?'NO GRAPHICS CARD WAS USED. The browser drew in software, so these figures say nothing about the game on a real card.':'',
  hidden?'The window was covered or in the background for a while. Run the test again for figures to rely on.':'',
  m.unlimited?'':`The browser holds the picture at the rate of the display, about ${m.display} a second. A faster card does not show.`,
  ...failed.map(f=>'Failed: '+f)
 ].filter(Boolean)
 const words=plain(m,cells)
 const text=['Speed test',`Game ${m.game}`,'',...(words.length?['In short',...words.map(t=>'- '+t),'']:[]),`Graphics card  ${m.gpu}`,`Processor      ${m.threads} threads, at least ${m.memory||'?'} GB of memory`,`System         ${m.system}`,`Browser        ${m.browser}`,
  `Window         ${m.window}, pixel ratio ${m.ratio}`,`Display        ${m.display} pictures a second with nothing to draw${m.unlimited?' (limit lifted)':''}`,...(m.engine?[`Our engine     ${m.engine}`]:[]),'',...notes,...(notes.length?['']:[]),line(head),...rows.map(line),'',...parts(cells),...ours(cells),
  'Data',JSON.stringify({machine:m,hidden,failed,cells:cells.map(({intervals,cpu,...c})=>({...c,...figures({...c,intervals,cpu}),intervals:intervals.map(v=>Math.round(v*10)/10)}))}),''].join('\n')
 const safe=(s:string)=>s.replace(/[&<>]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[k]!)
 const keep=[0,1,2,4,5,10,16]
 const table=`<p>${safe(m.gpu)}</p>${words.map(t=>`<p><b>${safe(t)}</b></p>`).join('')}${notes.map(t=>`<p>${safe(t)}</p>`).join('')}<table><tr>${keep.map(i=>`<th>${head[i]}</th>`).join('')}</tr>${rows.map(r=>`<tr>${keep.map(i=>`<td>${safe(r[i])}</td>`).join('')}</tr>`).join('')}</table>`
 const big=`<div>${glance(cells).map(g=>`<section><b>${g.preset}</b><strong>${g.rate}</strong><span>pictures a second</span><span>Lowest ${g.low}, ${safe(g.where)}</span><span>${g.late?g.late+(g.late===1?' jerk':' jerks'):'No jerks'}</span></section>`).join('')}</div>`
 return {text,table,big}
}
