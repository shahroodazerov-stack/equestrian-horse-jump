// What the answers of the scenes cost and how they are felt, in the order in
// which they are offered. Nothing here is free: `cost` names what you pay with.
// `half` is the number of weeks after which half of the feeling is gone, where
// it differs from the person's own.
import type {Who} from '../../web/career/facts'

export type Cost='money'|'fresh'|'horse'|'warmth'|'promise'|'chance'
export type Weight={cost:Cost,warm?:Partial<Record<Who,number>>,half?:number}
export const answers:Record<string,Weight[]>={
 dream:[{cost:'promise'},{cost:'promise',warm:{tomek:1}},{cost:'promise'}],
 water:[{cost:'promise',warm:{hanneke:1.2,tomek:.6}},{cost:'fresh',warm:{hanneke:2}},{cost:'warmth',warm:{hanneke:-1.4,tomek:-1}}],
 double:[{cost:'fresh',warm:{hanneke:1.2}},{cost:'fresh',warm:{hanneke:2}},{cost:'warmth',warm:{hanneke:-1.2,tomek:-.8}}],
 week:[{cost:'chance',warm:{tomek:1.4}},{cost:'promise',warm:{tomek:-.6}}],
 dontask:[{cost:'warmth',warm:{hanneke:-1.5,tomek:-.6}},{cost:'chance',warm:{hanneke:2.2,tomek:1.4}},{cost:'warmth',warm:{hanneke:-.8,tomek:-.6}}],
 phone:[{cost:'chance',warm:{philippa:3,tomek:.6}},{cost:'warmth',warm:{philippa:-1,tomek:-.4}},{cost:'warmth',warm:{philippa:-1.6,tomek:-.8}}],
 note:[{cost:'promise',warm:{philippa:1}},{cost:'money',warm:{philippa:1.4}},{cost:'chance',warm:{philippa:.6}}],
 figure:[{cost:'promise',warm:{philippa:2}},{cost:'warmth',warm:{philippa:-1.5}}],
 askme:[{cost:'promise',warm:{halvard:2.5},half:40},{cost:'warmth',warm:{halvard:-1}}],
 favour:[{cost:'fresh',warm:{luana:3},half:20},{cost:'warmth',warm:{luana:-1.2}}],
 rein:[{cost:'money',warm:{luana:3},half:20},{cost:'warmth',warm:{luana:-1.2}}],
 price:[{cost:'horse',warm:{valentin:.4}},{cost:'money',warm:{valentin:1}},{cost:'warmth',warm:{valentin:-3}}],
 lastone:[{cost:'fresh'},{cost:'chance',warm:{hanneke:.6}}],
 herquestion:[{cost:'chance'},{cost:'chance'},{cost:'chance'}],
 lasttime:[{cost:'chance'},{cost:'chance'}],
 condition:[{cost:'promise',warm:{philippa:1}},{cost:'chance',warm:{philippa:.6}}],
 legs:[{cost:'horse',warm:{tomek:-1,hanneke:-.8}},{cost:'chance',warm:{tomek:2,philippa:1.4,hanneke:1}},{cost:'warmth',warm:{tomek:-.6,philippa:-1.2}}],
 thelorry:[{cost:'horse',warm:{philippa:1,tomek:.6}},{cost:'horse',warm:{philippa:.6}}],
 sentback:[{cost:'money',warm:{philippa:3}},{cost:'chance',warm:{philippa:.4}}],
 nodate:[{cost:'money',warm:{philippa:2}},{cost:'chance'}],
 doweask:[{cost:'chance',warm:{hanneke:.8}},{cost:'chance',warm:{tomek:1}}],
 howhigh:[{cost:'promise',warm:{hanneke:1.6,tomek:.6}},{cost:'promise',warm:{hanneke:1.4,tomek:1}},{cost:'warmth',warm:{hanneke:-1.4,tomek:-.6}}],
 saywhich:[{cost:'promise',warm:{tomek:2.4,hanneke:.8}},{cost:'promise',warm:{tomek:1.8,hanneke:.6}},{cost:'warmth',warm:{tomek:-1}}],
 question:[{cost:'money',warm:{valentin:2.5}},{cost:'horse'},{cost:'money',warm:{valentin:.4}}]
}
