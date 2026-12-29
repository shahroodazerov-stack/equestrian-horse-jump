import {visit,coursesAt} from '../../content/circuit'
import {rigFor,plateFor,brightest} from '../../web/photo-sky'
const c=visit(coursesAt(12)[0],12,0,false);console.log(plateFor(c),JSON.stringify(rigFor(c)),c.conditions)
