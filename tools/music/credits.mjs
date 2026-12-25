// For tools/credits/music.mjs, which hands it on: who made the music.
const parts={freestyle:'the music of the freestyle in twelve parts',menu:'the menu, a circle of 132 s',opening:'the way into the ring','opening-small':'the way into the ring of a small show',prize:'prize-giving and lap of honour',arrival:'the first pictures of a show',hymn:'the hymn for the winner',lap:'the lap of honour, as long as it takes',sting:'three notes for the replay'}
export default id=>{
 const name=/^sound\/freestyle\/\d+\.mp3$/.test(id)?'freestyle':id.match(/^sound\/music\/([\w-]+)\.mp3$/)?.[1]
 return name in parts?{author:'Showjumper (composition and performance), Versilian Studios: Sam Gossner, Simon Dalzell and Elan Hickler (recorded instrument notes)',
  source:'tools/music with VSCO 2 Community Edition, https://github.com/sgossner/VSCO-2-CE, commit 4403009',rights:'Original work. Recorded notes CC0 1.0',modification:'Written for the game, '+parts[name]+', see docs/music.md'}:undefined
}
