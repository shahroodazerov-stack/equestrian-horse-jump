// What makes each arena itself, in one table. docs/arena-ideas.md gives the
// idea behind every row. Fences, planters, number markers and masts read their
// form and paint from here, so a place is changed in one line.
import type {sow} from '../flora'
type Dyes=Parameters<typeof sow>[5]
export type Vessel='amphora'|'trough'|'barrel'|'stone-trough'|'terracotta'|'orangery'|'cube'|'brass'|'window-box'|'lead-tank'|'cut-hedge'|'parterre'|'urn'|'wicker'|'fernery'|'granite'|'log'|'delft'|'driftwood'|'coral'|'pastel-cube'|'zinc'|'talavera'|'jungle'|'lotus'|'moss-garden'|'tin-tank'|'boulders'|'white-jar'|'tile-box'|'pot-wall'|'broken-tile'
export type Marker='slab'|'lozenge'|'timber'|'street-sign'|'tablet'|'house-number'|'pennant'|'folding-board'|'pierced-lantern'|'dial'|'lamp-post'|'milestone'|'cartouche'|'saddle-cloth'|'lifebuoy'|'brick-pier'|'enamel'|'bell'|'delft-tile'|'net-float'|'coral-tablet'|'surfboard'|'roundel'|'talavera-tile'|'pebble'|'red-lantern'|'paper-lantern'|'road-sign'|'sandstone'|'oar'|'painted-tile'|'white-pier'|'medallion'
export type Mast='lattice'|'tube'|'timber'|'globe'|'yard'|'white'|'pylon'|'slim'|'banded'|'pennant'|'iron-lamp'|'lantern'|'none'
export type Identity={
 // The three paints of the show: body, second, accent.
 paint:[number,number,number]
 fence:string,vessel:Vessel,marker:Marker,mast:Mast
 // Two dyes for each kind of flower, the most common first: the colours of the florist (fence-plants.ts).
 dyes:Dyes[]
}
const row=(paint:Identity['paint'],fence:string,vessel:Vessel,marker:Marker,mast:Mast,...dyes:Dyes[]):Identity=>({paint,fence,vessel,marker,mast,dyes})
// In the order of `stops`. Stored rides count on that order.
export const identities:Identity[]=[
 row([0x0f63a8,0xf6f3ea,0xf0b63c],'aegean','amphora','slab','lattice',['white','white'],['white','white']),
 row([0x17503f,0xf4f1e4,0xe6c34a],'octagon','trough','lozenge','tube',['yellow','white'],['white','yellow']),
 row([0x8f2c24,0xf0e6cf,0x2f4a3b],'barn','barrel','timber','timber',['red','red'],['red','white']),
 row([0x1b5a3f,0xf1ede0,0xd9b35a],'fanlight','stone-trough','street-sign','globe',['lilac','violet'],['violet','lilac'],['white','lilac']),
 row([0xcdbb97,0x7b3a36,0xe0b367],'travertine','terracotta','tablet','none',['pink','white'],['white','pink']),
 row([0x7f9d93,0xf3f0e4,0xc9a24f],'ironwork','orangery','house-number','none',['white','white'],['white','white']),
 row([0xb32a35,0xf8f4ec,0x18284a],'runabout','cube','folding-board','yard',['red','rose'],['white','white']),
 row([0x7a1838,0xe9d9b4,0xc99b4c],'screen','brass','pierced-lantern','none',['white','white'],['white','white']),
 row([0xd5232b,0xfbfaf6,0x20262c],'clock','window-box','dial','none',['red','red'],['white','white']),
 row([0x1a2a4f,0xe9dfc6,0xb8453a],'porch','lead-tank','lamp-post','none',['pink','pink'],['lilac','violet'],['pink','white']),
 row([0xf7f6ee,0x24456b,0x6f9a45],'chalk-horse','cut-hedge','milestone','none',['white','white'],['violet','lilac'],['white','white']),
 row([0x1f3f7a,0xf5efdd,0xd9b04c],'sun-gate','parterre','cartouche','none',['white','white'],['white','apricot']),
 row([0x6d2238,0xe9dfc6,0x2f5a46],'stable-door','urn','saddle-cloth','none',['white','rose'],['rose','pink']),
 row([0x1f5fa8,0xfaf7ee,0xd0353a],'bathing-tent','wicker','lifebuoy','banded',['lilac','lilac'],['white','lilac']),
 row([0x93382d,0xf1eadb,0x2f4f3a],'warehouse','fernery','brick-pier','none',['violet','lilac'],['pink','violet']),
 row([0x1f4f91,0xf3c63c,0x7b4638],'brick-tower','granite','enamel','none',['white','white'],['violet','violet']),
 row([0x9b3029,0xc79a62,0x4d7a3f],'chalet','log','bell','none',['violet','white'],['white','violet'],['white','white']),
 row([0x1f4e9c,0xfbfaf4,0xef7d22],'windmill','delft','delft-tile','pennant',['orange','apricot'],['white','white']),
 row([0xc8352e,0xfaf8f0,0x2d74a6],'lighthouse','driftwood','net-float','none',['pink','white'],['white','pink']),
 row([0xf4f1e8,0x1f6a4d,0xe8a83c],'arcade','coral','coral-tablet','white',['white','white'],['orange','apricot']),
 row([0xf2a7a0,0x7fd0cb,0xfbf7ee],'neon','pastel-cube','surfboard','none',['pink','rose'],['pink','pink']),
 row([0x7a4433,0x1c2f4a,0xd6d2c6],'brownstone','zinc','roundel','pylon',['white','white'],['violet','lilac']),
 row([0x0f6a52,0xe2582c,0xe9b642],'clay-sun','talavera','talavera-tile','none',['orange','yellow'],['rose','red']),
 row([0x101418,0xfaf8f0,0x1b7a50],'wave','jungle','pebble','none',['violet','lilac'],['white','white']),
 row([0xb4262a,0x2b2a28,0xe0b256],'moon-gate','lotus','red-lantern','none',['rose','pink'],['white','white']),
 row([0xc9a26e,0xf4f0e6,0xc4452f],'cedar','moss-garden','paper-lantern','slim',['white','white'],['yellow','white']),
 row([0x5f7f8d,0xe9c347,0xa9542f],'bridge','tin-tank','road-sign','timber',['red','yellow'],['yellow','orange']),
 row([0xb9643c,0xe8cfa3,0x5d2e20],'tomb','boulders','sandstone','none',['apricot','white'],['apricot','apricot']),
 row([0x1f74a8,0xfaf6ec,0x1a2747],'lateen','white-jar','folding-board','none',['white','pink'],['lilac','violet']),
 row([0x2456a4,0xfaf8f1,0xe5b444],'tile-ship','tile-box','painted-tile','none',['lilac','violet'],['white','white']),
 row([0xfaf7ee,0x2a63a3,0xc4532c],'white-arch','pot-wall','white-pier','none',['red','pink'],['rose','red']),
 row([0x1f7f95,0xe9b53a,0xc9432f],'tile-serpent','broken-tile','medallion','iron-lamp',['yellow','orange'],['violet','lilac'])
]
export const identity=(site:number)=>identities[site]??identities[0]
