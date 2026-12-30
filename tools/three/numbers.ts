// THE NUMBERS OF A MATRIX LIE NEXT TO EACH OTHER. Three.js reads the column of a matrix, and copies one, with the same line of code
// that reads any list at all. Once that line has met a list of mixed things, the browser turns every list that comes along into
// one of single objects, and so matrix after matrix. In a ride 1,600 of them were like that: every number that was written into
// one was a small object of its own, and the lines that work with matrices were made for both sorts.
// So columns and copies have lines of their own here, and a matrix is a list of broken numbers from its birth.
//
// The package itself stays as it was published. Each line has to be found exactly once, or the build stops here.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import type {Plugin} from 'vite'
const lists:[was:string,is:string][]=[4,3,2].map(n=>{
 const rows=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)).join(', ')),gap=n>2?'\n':'',end=n>2?'':','
 const list=(first:string)=>`\t\tthis.elements = [\n${gap}\t\t\t${rows.map((r,i)=>i?r:first+r.slice(1)).join(',\n\t\t\t')}${end}\n${gap}\t\t];\n`
 return [list('1'),list('.5')+'\t\tthis.elements[ 0 ] = 1;\n']
})
const column=(n:number):[string,string]=>[`\t\treturn this.fromArray( m.elements, index * ${n} );\n`,`\t\tconst e = m.elements, i = index * ${n};\n\n\t\tthis.x = e[ i ];\n\t\tthis.y = e[ i + 1 ];\n\t\tthis.z = e[ i + 2 ];\n\n\t\treturn this;\n`]
lists.push(
 column(4),
 column(3),
 ['return new Matrix4().fromArray( this.elements );','return new Matrix4().copy( this );'],
 ['return new this.constructor().fromArray( this.elements );','return new this.constructor().copy( this );'],
 // Track scene graph add/remove mutations in O(1) so cached render lists invalidate automatically.
 ['\t\t\tobject.parent = this;\n\t\t\tthis.children.push( object );','\t\t\tobject.parent = this;\n\t\t\tthis.children.push( object );\n\t\t\tglobalThis.__eqTopologyVersion = ( globalThis.__eqTopologyVersion || 0 ) + 1;'],
 ['\t\t\tobject.parent = null;\n\t\t\tthis.children.splice( index, 1 );','\t\t\tobject.parent = null;\n\t\t\tthis.children.splice( index, 1 );\n\t\t\tglobalThis.__eqTopologyVersion = ( globalThis.__eqTopologyVersion || 0 ) + 1;']
)
export const broken=(text:string)=>{
 for(const [was,is] of lists){const parts=text.split(was);if(parts.length!==2)throw Error(`three.js has changed: "${was.trim().slice(0,60)}" is there ${parts.length-1} times and not once. See tools/three/numbers.ts`);text=parts.join(is)}
 return text
}
const mine=/[\\/]three[\\/]build[\\/]three\.core\.js$/
export const numbered='three-numbers-'+createHash('sha1').update(JSON.stringify(lists)).digest('hex').slice(0,8)
export function brokenNumbers():Plugin{
 const name=numbered // another name makes Vite copy three.js anew
 return {name,enforce:'pre',
  config:()=>({optimizeDeps:{esbuildOptions:{plugins:[{name,setup(b:{onLoad:(o:{filter:RegExp},f:(a:{path:string})=>{contents:string,loader:'js'})=>void}){b.onLoad({filter:mine},a=>({contents:broken(readFileSync(a.path,'utf8')),loader:'js'}))}}]}}}),
  transform(code,id){return mine.test(id.split('?')[0])?{code:broken(code),map:null}:undefined}
 }
}
