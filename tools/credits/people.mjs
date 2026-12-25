// The near figures of the public. They wear what the cards wear, so the same
// people made them.
const givers={author:'MakeHuman team and community: Elvaerwyn, Mindfront (Sweden), toigo, Joel Palmius; Showjumper (tailoring, bearing, faces, hair and maps)',
 source:'http://www.makehumancommunity.org via tools/assets/people/givers.py',rights:'CC0 1.0 (body, ankle boots by toigo) and CC BY 4.0: trousers (elvs_male_trouser) and pointed shoes (elvs_flatshoe_pointy1) by Elvaerwyn, oxford shoes and work trousers by Mindfront (Sweden), modified',
 modification:'The three people of the prize-giving and a groom, with 26 bones, a face that moves and two pictures each'}
export default id=>id.startsWith('crowd/givers')?givers:/^crowd\/(near|heads|lane)/.test(id)?{author:'MakeHuman team and community: toigo, Elvaerwyn, Joel Palmius, Namuhekam, Mindfront, punkduck, culturalibre; Showjumper (tailoring, bearing, faces and maps)',
 source:'http://www.makehumancommunity.org via tools/assets/people/crowd_near.py and crowd_heads.py',rights:'CC0 1.0 and CC BY 4.0: clothes by Elvaerwyn, Elvaerwyn and punkduck, Mindfront (Sweden), punkduck and culturalibre, modified. "Tightjeans" by punkduck CC BY 3.0, modified',
 modification:'Dressed figures with 26 bones, faces of their own and two pictures each for clothes and head, for the guests nearest to the camera'}:undefined
