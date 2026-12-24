// Who speaks. The stand-ins leave this list when a studio has recorded the words.
export default id=>/^sound\/voice\//.test(id)?{author:'The Last Stride (words and direction), hexgrad (Kokoro-82M speech model)',
 source:'tools/voice with Kokoro-82M 1.0, https://huggingface.co/hexgrad/Kokoro-82M',rights:'Original work. Speech model under Apache 2.0',
 modification:'Synthetic voices, no real person was copied. Blended, directed and mixed for the game, see docs/voices.md'}:undefined
