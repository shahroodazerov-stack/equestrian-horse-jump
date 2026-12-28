// The second half of scans.py: three levels of triangles for each scan, and one file for the game.
//
//   node tools/assets/people/scans.mjs WORK public/crowd/scans.bin eric carla ...
//
// It also lays the pictures of all of them side by side, four in a row, as web/view/textures.ts cuts them:
// scans.webp and scans-worn.webp beside the file. Then: node tools/assets/compress.mjs crowd/scans
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {MeshoptSimplifier} from 'meshoptimizer'
await MeshoptSimplifier.ready;MeshoptSimplifier.useExperimentalFeatures=true
const [,,work,out,...names]=process.argv,want=[9000,2800,760],unit=20000
// The skeleton of the public, web/people/crowd-pack.ts: 26 bones, and behind them two that turn half as far as the hand.
// Which bone of the scan goes with which of them. The bend of a back lies lower in ours.
const ours=['pelvis','spine_01','spine_02','spine_03','neck_01','head',...['clavicle','upperarm','lowerarm','hand','fingers','tips','thumb','thigh','calf','foot'].flatMap(b=>[b+'_l',b+'_r']),'twist_l','twist_r']
const finger=/^(index|middle|ring|pinky)/,pair={shoulder:'clavicle',upperarm:'upperarm',lowerarm:'lowerarm',twist:'twist',hand:'hand',upperleg:'thigh',lowerleg:'calf',foot:'foot',ball:'foot'}
const goes=b=>{const s=b.slice(-2),n=b.slice(0,-2);return ours.indexOf(b==='hip'?'pelvis':b==='spine1'?'spine_02':b==='spine2'||b==='spine3'?'spine_03':b==='neck'?'neck_01':b==='head'?b:n.startsWith('thumb')?'thumb'+s:finger.test(n)?(n.endsWith('1')?'fingers':'tips')+s:pair[n]+s)}
// Front of the eyes, their height, the middle between them and half their distance. And whose chin was down when
// the picture was taken, by how much of a turn: web/people/crowd-scans.ts lifts it.
const looked={kana:[.108,.592,-.004,.033],shorts:[.092,.710,.002,.031]},bowed={shorts:.28}
const table=[],data=[];let at=0
const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;data.push(b,Buffer.alloc(pad));const r=[at,a.length];at+=b.length+pad;return r}
for(const name of names){
 const q=JSON.parse(readFileSync(`${work}/${name}.json`)),b=readFileSync(`${work}/${name}.raw`),n=q.corners,take=(T,c)=>{const a=new T(b.buffer.slice(b.byteOffset+p,b.byteOffset+p+c*T.BYTES_PER_ELEMENT));p+=c*T.BYTES_PER_ELEMENT;return a};let p=0
 const V=take(Float32Array,3*n),N=take(Float32Array,3*n),U=take(Float32Array,2*n),B=take(Uint8Array,4*n),W=take(Float32Array,4*n),F=take(Uint32Array,3*q.triangles)
 // A face and a hand keep more than a leg does: their slope and their place on the picture weigh more.
 const w=9,fields=new Float32Array(w*n),head=q.bones.indexOf('head'),fingers=q.bones.map(b=>/^(thumb|index|middle|ring|pinky|hand)/.test(b))
 for(let i=0;i<n;i++){let f=0,h=0;for(let k=0;k<4;k++){if(B[4*i+k]===head)f+=W[4*i+k];if(fingers[B[4*i+k]])h+=W[4*i+k]}const m=1+1.6*f+.4*h;for(let k=0;k<3;k++)fields[w*i+k]=N[3*i+k]*m;fields[w*i+3]=U[2*i]*m;fields[w*i+4]=U[2*i+1]*m
  // Which bones carry it, so that a sleeve keeps its rings of corners at the elbow.
  let s=0,l=0;for(let k=0;k<4;k++){const j=B[4*i+k];s+=W[4*i+k]*q.at[j][0];l+=W[4*i+k]*q.at[j][1]}fields[w*i+5]=s;fields[w*i+6]=l;fields[w*i+7]=f;fields[w*i+8]=h}
 const levels=want.map((t,i)=>MeshoptSimplifier.simplifyWithAttributes(F,V,3,fields,w,[.22,.22,.22,.5,.5,.25,.25,.3,.2].map(x=>x*[1,.7,.35][i]),null,3*t,1,i?['Prune']:[])[0])
 const map=new Int32Array(n).fill(-1),order=[];for(const l of levels)for(const i of l)if(map[i]<0){map[i]=order.length;order.push(i)}
 // Forward, up and to the right of the hips, as our own people are measured.
 const m=order.length,P=new Int16Array(4*m),S=new Int8Array(4*m),T=new Uint16Array(2*m),J=new Uint8Array(4*m),K=new Uint8Array(4*m),clip=(x,a,b)=>Math.max(a,Math.min(b,x)),hip=q.at[0],turned=(p,k=0)=>[p[k+2]-hip[2],p[k+1]-hip[1],hip[0]-p[k]],to=q.bones.map(goes)
 order.forEach((i,k)=>{turned(V,3*i).forEach((x,c)=>{P[4*k+c]=Math.round(x*unit)});[N[3*i+2],N[3*i+1],-N[3*i]].forEach((x,c)=>{S[4*k+c]=clip(Math.round(x*127),-127,127)});for(let c=0;c<2;c++)T[2*k+c]=clip(Math.round(U[2*i+c]*65535),0,65535)
  const pull=new Map();for(let c=0;c<4;c++)if(W[4*i+c]>0){const b=to[B[4*i+c]];pull.set(b,(pull.get(b)??0)+W[4*i+c])}
  const best=[...pull].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=best.reduce((n,b)=>n+b[1],0);let left=255;for(let c=best.length-1;c>0;c--){K[4*k+c]=Math.round(best[c][1]/sum*255);left-=K[4*k+c]}K[4*k]=left;best.forEach(([b],c)=>{J[4*k+c]=b})})
 const joint=n=>turned(q.at[q.bones.indexOf(n)]),mean=l=>[0,1,2].map(c=>l.reduce((n,p)=>n+p[c],0)/l.length),along=(a,b,t)=>a.map((x,c)=>x+(b[c]-x)*t),neck=joint('neck')
 const joints=ours.map(b=>{const s=b.slice(-2),n=b.slice(0,-2);return b==='pelvis'?joint('hip'):b==='spine_01'?along(joint('hip'),neck,.16):b==='spine_02'?along(joint('hip'),neck,.27):b==='spine_03'?along(joint('hip'),neck,.40):b==='neck_01'?neck:b==='head'?joint('head'):n==='fingers'||n==='tips'?mean(['index','middle','ring','pinky'].map(f=>joint(f+(n==='tips'?2:1)+s))):n==='thumb'?joint('thumb1'+s):joint(Object.keys(pair).find(k=>pair[k]===n)+s)})
 // A hand that was scanned without fingers of its own: they lie half way to its end, the thumb in front of it.
 for(const e of ['_l','_r']){const h=joints[ours.indexOf('hand'+e)],f=ours.indexOf('fingers'+e);if(Math.hypot(...h.map((x,c)=>x-joints[f][c]))>.01)continue
  const k=q.bones.indexOf('hand'+e),own=[];for(let i=0;i<n;i++)for(let c=0;c<4;c++)if(B[4*i+c]===k&&W[4*i+c]>.9)own.push(turned(V,3*i));const far=own.sort((a,b)=>Math.hypot(...b.map((x,c)=>x-h[c]))-Math.hypot(...a.map((x,c)=>x-h[c]))).slice(0,own.length>>2)
  joints[f]=along(h,mean(far),.55);joints[ours.indexOf('tips'+e)]=along(h,mean(far),.85);joints[ours.indexOf('thumb'+e)]=[h[0]+.045,h[1]-.03,h[2]]}
 // Where a cap sits: how long and how broad the head is above the ears, hair and all, and how high.
 const nod=bowed[name]??0,mid=joint('head'),lifted=p=>{const x=p[0]-mid[0],y=p[1]-mid[1],c=Math.cos(nod),s=Math.sin(nod);return [mid[0]+x*c-y*s,mid[1]+x*s+y*c,p[2]]},skull=[];for(let i=0;i<n;i++)if(fields[w*i+7]>.6)skull.push(lifted(turned(V,3*i)));const top=Math.max(...skull.map(p=>p[1])),ring=skull.filter(p=>p[1]>top-.11&&p[1]<top-.05),span=c=>{const l=ring.map(p=>p[c]).sort((a,b)=>a-b);return [l[Math.floor(l.length*.01)],l[Math.floor(l.length*.99)]]},[back,front]=span(0),[left_,right]=span(2),size=1.03*Math.max((front-back)/2/.113,(right-left_)/2/.096)
 const crown=[(front+back)/2+.008*size,top+.010-.179*size,(left_+right)/2,size]
 // The eyes are balls of their own in most scans. In the others somebody has looked where they are.
 const root=Int32Array.from({length:n},(_,i)=>i),of=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i},same=new Map();for(let i=0;i<n;i++){const k=V[3*i].toFixed(5)+V[3*i+1].toFixed(5)+V[3*i+2].toFixed(5);if(same.has(k))root[of(i)]=of(same.get(k));else same.set(k,i)}
 for(let i=0;i<F.length;i+=3){root[of(F[i])]=of(F[i+1]);root[of(F[i+1])]=of(F[i+2])}
 const lumps=new Map();for(let i=0;i<n;i++)if(fields[w*i+7]>.6){const k=of(i),p=turned(V,3*i),l=lumps.get(k)??[p.slice(),p.slice()];for(let c=0;c<3;c++){l[0][c]=Math.min(l[0][c],p[c]);l[1][c]=Math.max(l[1][c],p[c])}lumps.set(k,l)}
 const balls=[...lumps.values()].filter(([a,b])=>(l=>Math.min(...l)>.022&&Math.max(...l)<Math.min(.038,1.2*Math.min(...l)))(b.map((x,c)=>x-a[c]))).map(([a,b])=>[b[0],(a[1]+b[1])/2,(a[2]+b[2])/2]),eyes=balls.length>1?[mean(balls.map(b=>[b[0]]).concat([[0]]).slice(0,-1).map(b=>[b[0],0,0]))[0],mean(balls)[1],mean(balls)[2],balls.reduce((m,b)=>m+Math.abs(b[2]-mean(balls)[2]),0)/balls.length]:looked[name]
 if(!eyes)console.log(name,'no eyes found, put them into `looked`')
 // The band of a cap lies two fingers above the brows.
 if(eyes)crown[1]=eyes[1]+.046-.080*size
 const tidy=l=>l.map(x=>+x.toFixed(5))
 table.push({name,nod,light:q.light,joints:tidy(joints.flat()),crown:tidy(crown),eyes:tidy(eyes??[crown[0]+.09,crown[1]+.03,crown[2],.031]),tall:+(top+hip[1]).toFixed(3),corners:m,shape:[put(P),put(S),put(T),put(J),put(K)],levels:levels.map(l=>put(Uint16Array.from(l,i=>map[i])))})
 if(m>65535)throw Error('too many corners')
 console.log(name,m,'corners',levels.map(l=>l.length/3).join(' '),'triangles',table.at(-1).tall,'m','cap',crown.map(x=>x.toFixed(3)).join(' '),'eyes',eyes?.map(x=>x.toFixed(3)).join(' '))
}
const head=Buffer.from(JSON.stringify({unit,people:table})),pad=(4-(4+head.length)%4)%4,size=Buffer.alloc(4);size.writeUInt32LE(head.length+pad)
writeFileSync(out,Buffer.concat([size,head,Buffer.alloc(pad,32),...data]));console.log(out,4+head.length+pad+at,'bytes')
const sheet=`import sys\nfrom PIL import Image\nout,work,names=sys.argv[1],sys.argv[2],sys.argv[3:]\nfor end,size,q in (('',2048,90),('-worn',1024,88)):\n S=Image.new('RGB',(4*size,(len(names)+3)//4*size))\n for i,n in enumerate(names):S.paste(Image.open(f'{work}/{n}{end}.png').convert('RGB').resize((size,size)),(i%4*size,i//4*size))\n S.save(out.replace('.bin',end+'.webp'),quality=q,method=4)\n`
execFileSync('python3',['-I','-c',sheet,out,work,...names],{stdio:'inherit'})
//   node tools/assets/people/scans.mjs WORK public/crowd/public.bin --public f01 f02 ...        the same for public.py
const many=process.argv.includes('--public'),[,,work,out,...names]=process.argv.filter(a=>a!=='--public'),want=many?[5200,1900,620]:[9000,2800,760],unit=20000
 // Loose sheets of hair may go where nobody can count them, but not the whole body with them.
 const made=(t,i,how)=>MeshoptSimplifier.simplifyWithAttributes(F,V,3,fields,w,[.22,.22,.22,.5,.5,.25,.25,.3,.2].map(x=>x*[1,.7,.35][i]),null,Math.min(3*t,F.length),1,how)[0]
 const levels=want.map((t,i)=>{const l=made(t,i,i?['Prune']:[]);return l.length>2*t?l:made(t,i,[])})
 const seen=q.eyes??eyes;if(!seen)console.log(name,'no eyes found, put them into `looked`')
 if(seen)crown[1]=seen[1]+.046-.080*size
 table.push({name,nod,light:q.light,...(q.top===undefined?{}:{top:q.top,legs:q.legs}),joints:tidy(joints.flat()),crown:tidy(crown),eyes:tidy(seen??[crown[0]+.09,crown[1]+.03,crown[2],.031]),tall:+(top+hip[1]).toFixed(3),corners:m,shape:[put(P),put(S),put(T),put(J),put(K)],levels:levels.map(l=>put(Uint16Array.from(l,i=>map[i])))})
 console.log(name,m,'corners',levels.map(l=>l.length/3).join(' '),'triangles',table.at(-1).tall,'m','cap',crown.map(x=>x.toFixed(3)).join(' '),'eyes',seen?.map(x=>x.toFixed(3)).join(' '))
const sheet=`import sys\nfrom PIL import Image\nout,work,names=sys.argv[1],sys.argv[2],sys.argv[3:]\nfor end,size,q in (('',${many?1024:2048},90),('-worn',${many?512:1024},88)):\n kind='${many?'RGBA':'RGB'}' if not end else 'RGB'\n S=Image.new(kind,(4*size,(len(names)+3)//4*size))\n for i,n in enumerate(names):S.paste(Image.open(f'{work}/{n}{end}.png').convert(kind).resize((size,size)),(i%4*size,i//4*size))\n S.save(out.replace('.bin',end+'.webp'),quality=q,method=4)\n`
