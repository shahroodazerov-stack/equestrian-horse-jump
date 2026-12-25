// What the arenas need before the first frame: the finishes of the stands, the
// craft of the fences and the plants in their vessels.
import {onLoad} from '../view/load'
import {loadCraft} from './fences-craft'
import {loadGreens} from './planters-leaves'
import {loadSurfaces} from './surfaces'
import './ring-join'
import './palais-prize'
onLoad(loadSurfaces);onLoad(loadCraft);onLoad(loadGreens)
