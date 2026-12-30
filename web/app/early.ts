// WHAT CAN BEGIN BEFORE THE GAME IS THERE. Reading twelve megabytes of script and laying out all courses takes a
// second or more in which the other cores had nothing to do. This small module is run first. It opens the packed file of the
// start and compiles the engine beside all that, and boot.ts finds both under way. Only what needs nothing of the
// game may be asked for here, or this module would wait for the rest itself.
import {loadEngine} from '../engine/engine'
import {shelf} from '../engine/kept'
import {primeEngineModule} from '../engine/wasm-pool'
import {openCores} from '../riding-core'
primeEngineModule()
void loadEngine();void shelf('start');void openCores().catch(()=>{})
