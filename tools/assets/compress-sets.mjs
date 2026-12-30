import {readFileSync} from 'node:fs'
// Which pictures are compressed and how. The name is a folder and a pattern.
//   srgb    colour that the shader reads as light (colorSpace=SRGBColorSpace)
//   up      drawn from the bottom up, as three does with new Texture and TextureLoader
//           (leave it out where flipY=false, and for layers)
//   layers  a sheet of squares, four in a row, that becomes a texture array
//   repeat  the picture is a tile
//   how     'small' for tiles and for what is seen from afar: as small as the WebP. Without it:
//           three times that on the disk and almost no loss. For skin, hair, faces and smooth relief
//   also    the WebP ships as well, because the game reads it with a canvas
//   loss    .5 for relief and skin, 1 or 2 for colour. Higher is smaller
// Not in the table: the weaves of public/cloth, wear/wear and footing/thrown. Their three channels
// have nothing to do with each other, and packed they lose more than one may see (32 to 38 dB). And pictures that the game also reads with a canvas (the maps
// of the estates, horizons, skies) and grey ones that take one byte already.
export const sets={
 'horse/relief|pigment|form|work':{up:1},
 'rider/elena|marcus|marta|halvard|luana|valentin':{up:1},
 'rider/(elena|marcus|marta|halvard|luana|valentin)-shade':{up:1,loss:.5,also:1},
 'rider/glove':{up:1},
 'crowd/figures':{srgb:1,layers:111,how:'small'},
 'crowd/figures-far':{srgb:1,layers:111,how:'small'},
 'crowd/figures-slope':{layers:111,loss:1},
 'crowd/heads-slope':{layers:111,loss:1.2},
 'crowd/heads':{srgb:1,layers:111,loss:1},
 'crowd/scans':{srgb:1,layers:8,how:'small'},
 'crowd/scans-worn':{layers:8,how:'small'},
 'crowd/public':{srgb:1,layers:48,how:'small'},
 'crowd/posed-warm':{srgb:1,layers:40,how:'small'},
 'crowd/posed-cool':{srgb:1,layers:46,how:'small'},
 'crowd/public-worn':{layers:48,how:'small'},
 'crowd/standing|rail|upright':{srgb:1,up:1,loss:2},
 'stable/hand-own.*':{up:1,how:'small'},
 'stable/straw':{srgb:1,up:1,repeat:1,loss:2,also:1},
 'stable/straw-n':{up:1,repeat:1,loss:1,also:1},
 'crowd/.*-relief':{up:1,loss:1},
 'crowd/seated|horses':{srgb:1,up:1,how:'small'},
 'crowd/horses-n':{up:1,how:'small'},
 'arena/craft':{srgb:1,layers:27,repeat:1,how:'small'},
 'arena/craft-n':{layers:27,repeat:1},
 'arena/greens':{srgb:1,up:1,loss:2},
 'arena/(cypress-wall|fieldwall|thuja|trodden-sand)':{srgb:1,up:1,repeat:1,loss:2},
 'arena/(cypress-wall|fieldwall|thuja)-n':{up:1,repeat:1,loss:1},
 'arena/(thuja-frond|show-pictures|geneva-prints)':{srgb:1,up:1,loss:2},
 'places/walls':{layers:16,repeat:1,how:'small'},
 'places/walls-n':{layers:16,repeat:1},
 'places/finishes':{layers:12,repeat:1,how:'small'},
 'places/finishes-n':{layers:12,repeat:1},
 'places/(?!walls|finishes|.*-shade).*':{loss:2,also:1},
 'flora/flora|meadow|palm|wilds|park|south':{srgb:1,how:'small'},
 'wild/ground|homes':{srgb:1,layers:12,repeat:1,how:'small'},
 'wild/ground-n':{layers:12,repeat:1,how:'small'},
 'wild/homes-n':{layers:12,repeat:1},
 'footing/turf|sand':{srgb:1,up:1,repeat:1,how:'small',also:1},
 'footing/meadow|dry|trail':{srgb:1,up:1,repeat:1,how:'small',also:1}, // also the ground outside the stable door (web/yard/barn/gate.ts, morning.ts)
 'footing/sand-groomed|sand-ridden':{up:1,repeat:1,how:'small'},
 'footing/sand-crumb':{repeat:1},
 'footing/sward|sward-lean':{up:1,repeat:1}, // grown leaf by leaf, tools/assets/sward
 'footing/sward-wide':{up:1,repeat:1,how:'small'},
 'footing/trail-n':{up:1,repeat:1,also:1},
 'footing/.*-n':{up:1,repeat:1},
 'country/carved-.*-o':{up:1,loss:1},
 'country/carved-.*':{srgb:1,up:1,loss:2},
 'country/(?!stone).*-n':{up:1,repeat:1},
 'country/stone-n':{up:1,repeat:1,also:1},
 'country/.*':{srgb:1,up:1,repeat:1,how:'small'},
 'trees/.*-light':{up:1,how:'small'},
 // The stems of these stand beside the ride: packed small, their bark falls apart into squares.
 // What stands round a ring is looked at through a long lens, and in dark needles the small way leaves squares.
 'trees/(oak|beech|maple|birch|pine|poplar|roman|monterey|abele|stone[23]).*':{srgb:1,up:1,loss:2},
 'trees/.*':{srgb:1,up:1,how:'small'},
 'trees/near/(?!bark|hedge).*-n':{how:'small'},
 'trees/near/hedge-.*':{repeat:1},
 'trees/near/bark-.*':{srgb:1,repeat:1,loss:1.5,also:1},
 'trees/near/(?!bark|hedge).*':{srgb:1,loss:2},
 'props/sheet':{srgb:1,layers:8,how:'small'},
 'props/sheet-n':{layers:8,loss:1},
 'crags/worn|rubble|face|tower':{up:1,repeat:1,how:'small'},
 'cars/cars':{srgb:1,how:'small'},
 // What stands round a ring (tools/assets/gear).
 'arena/alebrijes':{srgb:1,how:'small'},
 'gear/sheet':{srgb:1,how:'small'},
 'gear/sheet-n':{loss:1},
 'sky/.*':{up:1,loss:2,also:1},
 'sky/fine/.*':{up:1,loss:2,also:1},
 'land/glacier':{srgb:1,how:'small'},
 'land/(asama|atholl)-near':{srgb:1,loss:2},
 'land/(glacier|asama-near|atholl-near)-form':{loss:.5},
 'land/vista-(?!.*-form|.*-small).*':{srgb:1,up:1,loss:2,also:1},
 'land/(?!glacier|heads|vista-|.*-near|.*-form).*':{up:1,loss:2,also:1},
 'moments/plume':{}
}
// The people with a name carry their two pictures inside the file of their body. The master is
// there, and beside it lies crowd/cast/tomek.ktx2 for the colour and tomek-slope.ktx2 for the relief.
export const bodies={'crowd/cast.bin':'crowd/cast','crowd/givers.bin':'crowd/cast'}
export function mastersIn(file){
 const b=readFileSync(file),head=b.readUInt32LE(0),part=([a,n])=>b.subarray(4+head+a,4+head+a+n)
 return Object.fromEntries(JSON.parse(b.subarray(4,4+head).toString('utf8')).people.flatMap(p=>[[p.who,part(p.colour)],[p.who+'-slope',part(p.slope)]]))
}
// The WebP that a compressed picture was made from.
export function master(at,name){
 for(const [file,folder] of Object.entries(bodies))if(name.startsWith(folder+'/')){const found=mastersIn(at+file)[name.slice(folder.length+1)];if(found)return found}
 return readFileSync(at+name+'.webp')
}
// Whether the game needs the WebP of a compressed picture as well.
export const alsoWebp=name=>Object.entries(sets).some(([names,how])=>{
 const at=names.lastIndexOf('/')
 return how.also&&name.startsWith(names.slice(0,at+1))&&new RegExp('^('+names.slice(at+1)+')$').test(name.slice(at+1))
})
