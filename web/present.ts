import type {Renderer} from './render'
import {arriving} from './view/textures'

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
  // It is drawn, but a file that this place shows is still being read.
  if(finished)return arriving()&&performance.now()-start<8000?'pending':'ready'
  // The first ride after a new version makes every shader. On Windows that can take minutes.
  if(failed||performance.now()-start>300000)return 'failed'
  return 'pending'
 }}
}
