// Film the canvas and the game's sound while a replay runs. The graphics are
// page elements, so the clip holds the clean picture.
export function film(canvas:HTMLCanvasElement,sound?:MediaStream){
 const stream=canvas.captureStream(60)
 for(const t of sound?.getAudioTracks()??[])stream.addTrack(t)
 const type=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:24e6}),parts:Blob[]=[]
 recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 recorder.start(500)
 return {
  since:performance.now(),
  stop:()=>new Promise<{blob:Blob,ending:string}>(done=>{
   recorder.onstop=()=>{stream.getVideoTracks().forEach(t=>t.stop());done({blob:new Blob(parts,{type:recorder.mimeType}),ending:recorder.mimeType.includes('mp4')?'mp4':'webm'})}
   recorder.stop()
  })
 }
}
export const canFilm=()=>typeof MediaRecorder!=='undefined'&&'captureStream' in HTMLCanvasElement.prototype
