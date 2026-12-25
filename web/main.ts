// The game starts here. What a page or a ride does lives in web/app. A new
// part of the game brings its own folder with a feature.ts, which is found
// here by its name: web/yard/feature.ts, web/career/feature.ts and so on.
import './style.css'
import './view/unpack'
import './app/state'
import './app/events'
import './app/boot'
import.meta.glob(['./app/**/*.ts','./*/feature.ts'],{eager:true})
