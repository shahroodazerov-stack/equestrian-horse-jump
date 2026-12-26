// tsx gives every function its name back, also the small ones that are made anew in each call, and
// that takes a tenth to a third of the time of a test. No test asks for such a name. This takes the
// helper out of what tsx hands over, and leaves all else to it:
//   node --import tsx --import ./tools/quick.mjs tests/<name>.ts
import {registerHooks} from 'node:module'
const helper=/\b__name\s*=\s*\((\w+),\s*\w+\)\s*=>\s*__defProp\(\1,\s*"name",\s*\{\s*value(?::\s*\w+)?,\s*configurable:\s*(?:true|!0)\s*\}\)/
const seen={helper,files:0}
registerHooks({load(url,context,next){
 const got=next(url,context)
 if(!/\.[mc]?tsx?(\?|$)/.test(url)||!got.source)return got
 const text=typeof got.source==='string'?got.source:Buffer.from(got.source).toString('utf8'),plain=text.replace(helper,'__name=q=>q')
 if(plain!==text)seen.files++
 return {...got,source:plain}
}})
if(process.env.QUICK_SAYS)process.on('exit',()=>console.error('names left out in '+seen.files+' files'))
