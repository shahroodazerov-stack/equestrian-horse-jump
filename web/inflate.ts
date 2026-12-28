// Unpacks what lies packed inside of our own files. The bytes go straight into the stream: made into a Blob first
// they are sent to another process and back, which took half a second for the people of one ring.
export async function inflate(b:Uint8Array){
 const {readable,writable}=new DecompressionStream('deflate'),to=writable.getWriter()
 // A damaged file is reported by whoever reads.
 to.write(b as BufferSource).catch(()=>{});to.close().catch(()=>{})
 return new Uint8Array(await new Response(readable).arrayBuffer())
}
