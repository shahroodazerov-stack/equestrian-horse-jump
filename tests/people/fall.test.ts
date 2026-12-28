// A rider comes off: thrown, down on arm and shoulder, over once, and he sits up. Bones keep
// their length, nothing sinks into the ground, nobody lands on his neck or under the horse,
// and the same tick shows the same fall whichever way one comes to it.
import {falls} from './fall-kit'
console.log(await falls(22,[0,1,2],t=>t>.5&&t<.80?48:25))
