import type {Renderer} from './render'

// Keep the ride at its initial state until the first submitted view is
// ready. Poll on animation frames. Never spin or synchronously read pixels.
export function firstView(renderer:Renderer){
 const start=performance.now()
 let finished=false,failed=false
 const gl=renderer.getContext() as WebGL2RenderingContext
 let sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 gl.flush()
 if(!sync)failed=true
 const dispose=()=>{if(sync)gl.deleteSync(sync);sync=null}
 return {dispose,poll(){
  if(sync){
   const status=gl.clientWaitSync(sync,0,0)
   finished=status===gl.CONDITION_SATISFIED||status===gl.ALREADY_SIGNALED
   failed=status===gl.WAIT_FAILED||gl.isContextLost()
  }
  if(finished)return 'ready'
  // The first ride after a new version makes every shader. A slow computer may take a minute for it.
  if(failed||performance.now()-start>90000)return 'failed'
  return 'pending'
 }}
}
