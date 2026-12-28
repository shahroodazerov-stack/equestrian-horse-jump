// Reads public/crowd/near.bin: the shapes and bearings of the people who are drawn as
// figures when the camera is close. Their pictures are the sheets public/crowd/figures* and heads*, one layer
// for everybody in the order of the table. Written by tools/assets/people/crowd_near.py and crowd_heads.py.
export const bones=['pelvis','spine_01','spine_02','spine_03','neck_01','head',...['clavicle','upperarm','lowerarm','hand','fingers','tips','thumb','thigh','calf','foot'].flatMap(b=>[b+'_l',b+'_r'])]
const at=(n:string)=>bones.indexOf(n)
// Which bone carries each bone. Every one comes after the one that carries it.
export const carrier=bones.map(b=>{
 const s=b.slice(-2),up:Record<string,string>={spine_01:'pelvis',spine_02:'spine_01',spine_03:'spine_02',neck_01:'spine_03',head:'neck_01',clavicle:'spine_03',upperarm:'clavicle'+s,lowerarm:'upperarm'+s,hand:'lowerarm'+s,fingers:'hand'+s,tips:'fingers'+s,thumb:'hand'+s,thigh:'pelvis',calf:'thigh'+s,foot:'calf'+s}
 return b==='pelvis'?-1:at(up[b]??up[b.slice(0,-2)])
})
type Row={kind:'seated'|'standing'|'rail'|'job',who:number,n:number,points:number,faces:number,moves?:number,full:number,lite:number,floor:number,poses:number[],far:[points:number,faces:number],at:[number,number][],eye:number[]}
export type Shape={n:number,
 point:Uint16Array,// the place of the surface each corner is at: where the picture has a seam, two share one
 position:Int16Array,uv:Int16Array,
 skin:Uint8Array,// three bones, the matter, three weights, and what is held plus sixteen times what is worn: 0 a shirt, 1 what keeps its colour, 2 trousers
 // A laugh in the first three numbers of eight, a fright in the three from the fifth, and of a shout how far forward in
 // the fourth and how far up in the last: a jaw does not go to the side.
 face:Int8Array,full:Uint16Array,lite:Uint16Array,
 joints:Float32Array,// 26 places at rest, in metres from the hips
 turns:Float32Array,// a quaternion for each bone in each pose, against its carrier
 poses:Int16Array,// where to find a pose by its number, -1 if this person does not know it
 floor:number,
 far:Far}
// The third level, for those under ninety pixels: its own points, each with its slope in
// the fourth number, and its own small picture.
export type Far={n:number,position:Int16Array,uv:Int16Array,skin:Uint8Array,index:Uint16Array}
// How many people there are, and so how many layers each of the three sheets has.
export const heads=111
// Two people who share a card: which figures they are, how both stand, and the
// quiet colour of the second.
export type Couple={of:[number,number],quiet:number,acts:[string,string],turns:[Float32Array,Float32Array]}
// `eye`: where the right one is, from the joint of the head, the colour of its iris and that of the hair, each as the
// roots of red, green and blue in one number.
export type Folk={key:string,shape:Shape,layer:number,eye:number[]}
export const unit=6000,shift=2000
const root=Math.SQRT2
async function inflate(b:Uint8Array){return new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())}
// A turn in 32 bits: which part is the largest, and the other three.
export function turnsOf(view:DataView,from:number,n:number){
 const turns=new Float32Array(n*4)
 for(let i=0;i<n;i++,from+=4){
  const w=view.getUint32(from,true),big=w>>>30,v=[w>>>20&1023,w>>>10&1023,w&1023].map(q=>(q/1023-.5)*root)
  let k=0,sum=0;for(let c=0;c<4;c++)if(c!==big){turns[i*4+c]=v[k];sum+=v[k]*v[k];k++}
  turns[i*4+big]=Math.sqrt(Math.max(0,1-sum))
 }
 return turns
}
// Low bytes and high bytes apart, each value as the difference to the last.
const reader=(data:Uint8Array)=>{let from=0;return (rows:number,cols:number,wide:1|2)=>{
 const out=wide===1?new Uint8Array(rows*cols):new Uint16Array(rows*cols),n=rows*cols
 for(let c=0;c<cols;c++){let last=0;for(let r=0;r<rows;r++){const k=c*rows+r;last+=data[from+k]+(wide===2?data[from+n+k]<<8:0);out[r*cols+c]=last}}
 from+=n*wide;return out
}}
export function farOf([n,faces]:[number,number],data:Uint8Array):Far{
 const read=reader(data),position=new Int16Array(read(n,4,2).buffer),S=read(n,6,1),uv=new Int16Array(read(n,2,2).buffer),skin=new Uint8Array(n*8),view=new DataView(data.buffer,data.byteOffset+n*18),index=new Uint16Array(faces*3)
 // Matter 8 and up is this level: the shader takes the small picture then.
 for(let i=0;i<n;i++){const s=i*6,b=S[s+3],c=S[s+4],a=63-b-c;skin.set([S[s],S[s+1],S[s+2],8+S[s+5],Math.round(a*255/63),Math.round(b*255/63),Math.round(c*255/63),0],i*8)}
 for(let i=0;i<faces*3;i++)index[i]=view.getUint16(i*2,true)
 return {n,position,uv,skin,index}
}
export function shapeOf(row:Row,data:Uint8Array,names:number,far:Far):Shape{
 let from=0
 // Low bytes and high bytes apart, each value as the difference to the last.
 const read=(rows:number,cols:number,wide:1|2)=>{
  const out=wide===1?new Uint8Array(rows*cols):new Uint16Array(rows*cols)
  // Rows of `cols*rows*wide` bytes were laid out as columns of low and high.
  const n=rows*cols
  for(let c=0;c<cols;c++){let last=0;for(let r=0;r<rows;r++){const k=c*rows+r;last+=data[from+k]+(wide===2?data[from+n+k]<<8:0);out[r*cols+c]=last}}
  from+=n*wide
  return out
 }
 // Each number as the distance to the highest one so far.
 const behind=(n:number)=>{const out=new Uint16Array(n);let top=0;for(let i=0;i<n;i++){const k=top-(data[from+i]+(data[from+n+i]<<8));out[i]=k;if(k===top)top++}from+=n*2;return out}
 const wide=row.moves??6,P=read(row.points,3,2),S=read(row.points,6,1),M=read(row.faces,wide,1),U=read(row.n,2,2),own=behind(row.n),full=behind(row.full*3),lite=read(row.lite*3,1,2) as Uint16Array
 const position=new Int16Array(row.n*4),uv=new Int16Array(row.n*2),skin=new Uint8Array(row.n*8),face=new Int8Array(row.n*8),place=new Int32Array(row.points).fill(-1)
 for(let i=0,k=0;i<row.points;i++)if(S[i*6+5]&8)place[i]=k++
 for(let i=0;i<row.n;i++){
  const p=own[i],s=p*6,b=S[s+3],c=S[s+4],a=63-b-c,what=S[s+5]
  for(let k=0;k<3;k++)position[i*4+k]=P[p*3+k]<<16>>16
  uv[i*2]=U[i*2]&1023;uv[i*2+1]=U[i*2+1]
  skin.set([S[s],S[s+1],S[s+2],what&7,Math.round(a*255/63),Math.round(b*255/63),Math.round(c*255/63),(what>>4)+16*(U[i*2]>>10)],i*8)
  if(place[p]>=0){const m=place[p]*wide;for(let k=0;k<3;k++){face[i*8+k]=M[m+k];face[i*8+4+k]=M[m+3+k]}if(wide>6){face[i*8+3]=M[m+6];face[i*8+7]=M[m+7]}}
 }
 const view=new DataView(data.buffer,data.byteOffset),joints=new Float32Array(78);for(let i=0;i<78;i++,from+=2)joints[i]=view.getInt16(from,true)/unit
 const turns=turnsOf(view,from,row.poses.length*26)
 const poses=new Int16Array(names).fill(-1);row.poses.forEach((p,i)=>poses[p]=i)
 return {n:row.n,point:own,position,uv,skin,face,full,lite,joints,turns,poses,floor:row.floor,far}
}
export async function unpack(file:ArrayBuffer){
 const view=new DataView(file),head=view.getUint32(0,true),table=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,head))) as {poses:string[],people:Row[],pairs?:{who:number,of:[number,number],quiet:number,acts:[string,string],at:[number,number]}[]},base=4+head
 const part=([a,n]:[number,number])=>new Uint8Array(file,base+a,n)
 // In the order of the table, whoever is unpacked first: tests pick people by their place in it.
 const people=new Map((await Promise.all(table.people.map(async (row,layer)=>{
  const key=row.kind+row.who,shape=shapeOf(row,await inflate(part(row.at[0])),table.poses.length,farOf(row.far,await inflate(part(row.at[1]))))
  const e=row.eye,ink=(k:number)=>[0,1,2].reduce((n,i)=>n+Math.round(255*Math.sqrt(Math.max(e[k+i]??.05,.008)))*256**i,0);return {key,shape,layer,eye:[...e.slice(0,3),ink(3),ink(6)]} as Folk
 }))).map(f=>[f.key,f] as const))
 const couples=new Map((table.pairs??[]).map(p=>[p.who,{of:p.of,quiet:p.quiet,acts:p.acts,turns:[turnsOf(view,base+p.at[0],26),turnsOf(view,base+p.at[0]+104,26)]} as Couple]))
 return {poses:table.poses,people,couples}
}
