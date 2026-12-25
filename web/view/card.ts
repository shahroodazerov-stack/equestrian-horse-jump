// HOW LONG DOES THE GRAPHICS CARD WORK ON A PICTURE? A picture that comes late says only that
// somebody was late. This asks the card itself: every few pictures, and every other one while it knows little, it takes the time from the
// first call to the last, and once the answer has come, some pictures later, it is read. Nobody
// ever waits for it. Not every browser hands these times out. Then `ms` stays undefined, and
// whoever asks does without (web/budget.ts).
type Query=WebGLQuery
type Gl=Pick<WebGL2RenderingContext,'createQuery'|'deleteQuery'|'beginQuery'|'endQuery'|'getQueryParameter'|'getParameter'|'getExtension'|'isContextLost'>
const available=0x8867,result=0x8866
type Timer={TIME_ELAPSED_EXT:number,GPU_DISJOINT_EXT:number}
// What the picture is made of: one step for each surface that is drawn on, by name.
export type Steps={targets:{setRenderTarget:(...of:never[])=>void},name:()=>string}
export class CardClock{
 private readonly timer:Timer|null
 private open:{q:Query,name:string,at:number}[]=[]
 private last:number[]=[]
 private count=0
 private nested=false
 // Milliseconds of each step in the pictures that were taken apart, while `apart` is set.
 apart:Steps|undefined
 readonly steps=new Map<string,number[]>()
 constructor(private readonly gl:Gl,private readonly every=5){this.timer=gl.getExtension('EXT_disjoint_timer_query_webgl2') as Timer|null}
 get works(){return !!this.timer}
 // The middle of the last five answers. The one before a cut or a new place says nothing about now.
 get ms(){const l=[...this.last].sort((a,b)=>a-b);return l.length<3?undefined:l[l.length>>1]}
 forget(){this.last.length=0;this.count++;this.steps.clear();this.drop()}
 private drop(){for(const o of this.open)this.gl.deleteQuery(o.q);this.open=[]}
 private begin(name:string){const q=this.gl.createQuery();if(!q)return false;this.gl.beginQuery(this.timer!.TIME_ELAPSED_EXT,q);this.open.push({q,name,at:this.count});return true}
 private end(){this.gl.endQuery(this.timer!.TIME_ELAPSED_EXT)}
 private read(){
  if(!this.open.length)return
  // The card was busy with something else or changed its pace: none of the times is right.
  if(this.gl.getParameter(this.timer!.GPU_DISJOINT_EXT)){this.drop();return}
  while(this.open.length&&this.gl.getQueryParameter(this.open[0].q,available)){
   const {q,name}=this.open.shift()!,ms=this.gl.getQueryParameter(q,result)/1e6;this.gl.deleteQuery(q)
   if(!name){this.last.push(ms);if(this.last.length>5)this.last.shift()}
   else{const l=this.steps.get(name)??[];l.push(ms);this.steps.set(name,l)}
  }
  // Somebody who never answers must not be asked for ever.
  if(this.open.length&&this.count-this.open[0].at>200)this.drop()
 }
 // Draws, and takes the time of it now and then. With `apart` it takes each step on its own, for the speed test.
 of<Q>(draw:()=>Q,apart=this.apart):Q{
  if(!this.timer||this.nested||this.gl.isContextLost())return draw()
  this.count++;this.read()
  if(this.count%(this.last.length<3&&!apart?2:this.every)||!apart&&this.open.length>2)return draw()
  this.nested=true
  if(!apart){const on=this.begin('');try{return draw()}finally{if(on)this.end();this.nested=false}}
  const {targets}=apart,own=targets.setRenderTarget,times=new Map<string,number>();let on=false
  // Several steps are drawn on surfaces of the same name. They are told apart by their turn.
  const next=(name=apart.name())=>{if(on)this.end();const n=(times.get(name)??0)+1;times.set(name,n);on=this.begin(n>1?name+' ('+n+')':name)}
  targets.setRenderTarget=(...of)=>{own.apply(targets,of);next()}
  try{next('before');return draw()}finally{targets.setRenderTarget=own;if(on)this.end();this.nested=false}
 }
}
