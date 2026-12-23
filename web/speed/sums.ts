// From the frames of a ride to the figures of the report. No page and no
// graphics here, so tests/speed/sums.test.ts can check it.
export type Cell={place:string,preset:string,load:number,intervals:number[],cpu:number[],held:number,calls:number,triangles:number,textures:number,geometries:number,width:number,height:number}
export type Machine={game:string,gpu:string,software:boolean,threads:number,memory:number,system:string,browser:string,window:string,ratio:number,display:number,unlimited:boolean}
// The value that this share of the frames stays under.
export const share=(of:number[],p:number)=>{const s=[...of].sort((a,b)=>a-b);return s.length?s[Math.min(s.length-1,Math.max(0,Math.ceil(p*s.length)-1))]:NaN}
export function figures(c:Cell){
 const {intervals:t}=c,total=t.reduce((a,b)=>a+b,0)
 return {frames:t.length,rate:t.length?1000*t.length/total:0,median:share(t,.5),p95:share(t,.95),p99:share(t,.99),worst:t.reduce((a,b)=>Math.max(a,b),0),stalls:t.filter(v=>v>50).length,cpu:share(c.cpu,.5)}
}
// In words: 99 of 100 frames have to be there in time.
export const verdict=(c:Cell)=>{const f=figures(c);return !f.frames?'no picture':f.p95<=17.5&&f.p99<=25?'smooth at 60':f.p95<=34?'fine at 30':f.median<=34?'uneven':'too slow'}
const n=(v:number,d=1)=>Number.isFinite(v)?v.toFixed(d):'-'
export function summary(m:Machine,cells:Cell[],failed:string[],hidden:boolean){
 const head=['Place','Preset','Frames/s','Median ms','95% ms','99% ms','Worst ms','Over 50 ms','CPU ms','Load s','Held','Draw calls','Triangles','Textures','Pixels','Verdict']
 const rows=cells.map(c=>{const f=figures(c);return [c.place,c.preset,n(f.rate,0),n(f.median),n(f.p95),n(f.p99),n(f.worst,0),String(f.stalls),n(f.cpu),n(c.load),String(c.held),String(c.calls),n(c.triangles/1e6,2)+' M',String(c.textures),c.width+' × '+c.height,verdict(c)]})
 const wide=head.map((h,i)=>Math.max(h.length,...rows.map(r=>r[i].length))),line=(r:string[])=>r.map((v,i)=>i<2||i===15?v.padEnd(wide[i]):v.padStart(wide[i])).join('  ').trimEnd()
 const notes=[
  m.software?'NO GRAPHICS CARD WAS USED. The browser drew in software, so these figures say nothing about the game on a real card.':'',
  hidden?'The window was covered or in the background for a while. Run the test again for figures to rely on.':'',
  m.unlimited?'':`The browser holds the picture at the rate of the display, about ${m.display} a second. A faster card does not show.`,
  ...failed.map(f=>'Failed: '+f)
 ].filter(Boolean)
 const text=['Speed test',`Game ${m.game}`,'',`Graphics card  ${m.gpu}`,`Processor      ${m.threads} threads, at least ${m.memory||'?'} GB of memory`,`System         ${m.system}`,`Browser        ${m.browser}`,
  `Window         ${m.window}, pixel ratio ${m.ratio}`,`Display        ${m.display} pictures a second with nothing to draw${m.unlimited?' (limit lifted)':''}`,'',...notes,...(notes.length?['']:[]),line(head),...rows.map(line),'',
  'Data',JSON.stringify({machine:m,hidden,failed,cells:cells.map(({intervals,cpu,...c})=>({...c,...figures({...c,intervals,cpu}),intervals:intervals.map(v=>Math.round(v*10)/10)}))}),''].join('\n')
 const safe=(s:string)=>s.replace(/[&<>]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[k]!)
 const keep=[0,1,2,4,5,9,15]
 const table=`<p>${safe(m.gpu)}</p>${notes.map(t=>`<p>${safe(t)}</p>`).join('')}<table><tr>${keep.map(i=>`<th>${head[i]}</th>`).join('')}</tr>${rows.map(r=>`<tr>${keep.map(i=>`<td>${safe(r[i])}</td>`).join('')}</tr>`).join('')}</table>`
 return {text,table}
}
