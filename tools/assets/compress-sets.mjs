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
// Not in the table: pictures that the game also reads with a canvas (the maps
// of the estates, horizons, skies) and grey ones that take one byte already.
export const sets={
 'horse/relief|pigment|form|work':{up:1},
 'rider/elena|marcus|marta|halvard|luana|valentin':{up:1},
 'crowd/figures':{srgb:1,layers:105,how:'small'},
 'crowd/figures-far':{srgb:1,layers:105,how:'small'},
 'crowd/figures-slope|heads-slope':{layers:105,loss:1},
 'crowd/heads':{srgb:1,layers:105,loss:1},
 'crowd/standing|rail|upright':{srgb:1,up:1,loss:2},
 'stable/hand-own.*':{up:1,how:'small'},
 'crowd/.*-relief':{up:1,loss:1},
 'crowd/seated|horses':{srgb:1,up:1,how:'small'},
 'crowd/horses-n':{up:1,how:'small'},
 'arena/craft':{srgb:1,layers:27,repeat:1,how:'small'},
 'arena/craft-n':{layers:27,repeat:1},
 'arena/greens':{srgb:1,up:1,loss:2},
 'places/walls':{layers:16,repeat:1,how:'small'},
 'places/walls-n':{layers:16,repeat:1},
 'places/finishes':{layers:12,repeat:1,how:'small'},
 'places/finishes-n':{layers:12,repeat:1},
 'flora/flora|meadow|palm|wilds|park|south':{srgb:1,how:'small'},
 'wild/ground|homes':{srgb:1,layers:12,repeat:1,how:'small'},
 'wild/ground-n':{layers:12,repeat:1,how:'small'},
 'wild/homes-n':{layers:12,repeat:1},
 'footing/turf|sand':{srgb:1,up:1,repeat:1,how:'small',also:1},
 'footing/meadow|dry|trail':{srgb:1,up:1,repeat:1,how:'small'},
 'footing/sand-groomed|sand-ridden':{up:1,repeat:1,how:'small'},
 'footing/sand-crumb':{repeat:1},
 'footing/.*-n':{up:1,repeat:1},
 'country/carved-.*-o':{up:1,loss:1},
 'country/carved-.*':{srgb:1,up:1,loss:2},
 'country/(?!stone).*-n':{up:1,repeat:1},
 'country/stone-n':{up:1,repeat:1,also:1},
 'country/.*':{srgb:1,up:1,repeat:1,how:'small'},
 'trees/.*-light':{up:1,how:'small'},
 // The stems of these stand beside the ride: packed small, their bark falls apart into squares.
 'trees/(oak|beech|maple|birch|pine).*':{srgb:1,up:1,loss:2},
 'trees/.*':{srgb:1,up:1,how:'small'},
 'trees/near/(?!bark|hedge).*-n':{how:'small'},
 'trees/near/hedge-.*':{repeat:1},
 'trees/near/(?!bark|hedge).*':{srgb:1,loss:2},
 'props/sheet':{srgb:1,layers:8,how:'small'},
 'props/sheet-n':{layers:8,loss:1},
 'land/glacier':{srgb:1,how:'small'},
 'moments/plume':{}
}
// Whether the game needs the WebP of a compressed picture as well.
export const alsoWebp=name=>Object.entries(sets).some(([names,how])=>{
 const at=names.lastIndexOf('/')
 return how.also&&name.startsWith(names.slice(0,at+1))&&new RegExp('^('+names.slice(at+1)+')$').test(name.slice(at+1))
})
