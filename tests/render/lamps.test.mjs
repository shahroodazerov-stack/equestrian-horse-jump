// The card has to give the same light as the C++ that sorts the lamps, in each kind of material.
import {serve,start,listen} from '../../tools/shoot/host.mjs'
const trouble=[],{vite,base}=await serve(t=>trouble.push(t),5231),browser=await start();let bad=0
try{
 const p=await browser.newPage();listen(p,(t,e)=>{if(e)trouble.push(t)})
 await p.route('**/lamps.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));await p.goto(base+'lamps.html')
 for(const kind of ['lambert','standard','physical']){
  const {rows,error,report}=await p.evaluate(async k=>(await import('/tests/render/lamps-page.ts')).run(k),kind)
  // Standard has a faint gloss on top, that no sum of light on a surface knows of.
  const limit=kind==='standard'?.10:.012,off=rows.map(r=>Math.abs(r.got-r.want)/Math.max(.2,r.want)),worst=Math.max(...off)
  console.log(kind,'worst',(100*worst).toFixed(2)+'%','of',rows.length,JSON.stringify(report))
  if(!(worst<limit)||error){bad++;console.log(rows.filter((_,i)=>!(off[i]<limit)).slice(0,5),error)}
 }
}finally{await browser.close();await vite.close()}
for(const t of trouble){bad++;console.log('! '+t)}
process.exit(bad?1:0)
