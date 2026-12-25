// Some of the horses are mares. The texts of the page say he, and here she becomes she, as
// she does for the trainer and at the microphone.
import {language} from '../../content/text'
import {hers} from '../show/trainer/words'
import {others} from '../show/voice/shared'
const he=/\b(?:he|him|his|himself)\b/i
export const ofHorse=(text:string)=>language==='en'&&he.test(text)&&others.mare()?hers(text):text
