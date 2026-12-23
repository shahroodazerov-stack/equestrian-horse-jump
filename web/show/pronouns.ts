// The riders of content/people.ts and web/show.ts by their first names. They are
// our own characters, so this table decides. A name that is not in it, or that
// could be either, is they. The player chooses, and is they until then.
import type {Pronoun} from './situation'
const list=(s:string)=>s.trim().split(/\s+/)
const she=new Set(list(`Clara Lena Greta Anneke Frieda Paula Merle Nina Camille Margaux Élodie Louise Inès Solène Iris Femke Lotte Sanne Maaike Fenna
 Elise Amélie Justine Charlotte Laure Ine Imogen Harriet Tilly Bea Freya Nell Savannah Piper Mackenzie Tess Fiona Aoife Niamh Saoirse Maeve Orla
 Chiara Elisa Bianca Ginevra Alessia Selina Lorena Céline Mélanie Flurina Lina Tuva Ebba Signe Moa Inés Carmen Lucía Pilar Nuria Maya Larissa Helena
 Isadora Luiza Kara Brooke Sloane Maëlle Nora Freja Sofie Astrid Julia Magdalena Theresa Elsa Ingrid Maren Sunniva Beatriz Leonor Mafalda Danae
 Ioanna Yuki Aoi Mizuki Nanami Ana Matilda Georgie Anika Ruby Regina Ximena Renata Zofia Hania Kinga Aino Venla Helmi Noora Layla Mariam Hessa`))
const he=new Set(list(`Jonas Moritz Felix Till Konrad Lukas Anton Hugo Théo Antoine Bastien Adrien Rémi Victor Bram Daan Thijs Joost Ruben Sjoerd
 Noah Jef Wout Seppe Arno Mathis Callum Rory Angus Edmund Gethin Max Cole Wyatt Grant Reid Cathal Oisín Declan Eoin Tadhg Ronan Dario Matteo
 Tommaso Nicolò Riccardo Theo Reto Urs Nino Gian Axel Viggo Hampus Nils Arvid Luis Álvaro Gonzalo Iñigo Rafael Caio Thiago Bruno Davi Étienne Luc
 Gavin Magnus Emil Rasmus Jeppe Florian Xaver Leopold Sindre Håkon Eirik Duarte Tomás Vasco Nikos Petros Stavros Haruto Kaito Lachlan Cooper Heath
 Ivo Tane Hemi Emiliano Santiago Mateo Mikołaj Igor Tymon Eero Otso Lucas Hamad Khalid Omar Saif Rashed`))
export const pronounOf=(name:string):Pronoun=>{const a=name.split(' ')[0];return she.has(a)?'she':he.has(a)?'he':'they'}
// The words that go with each. {she} {her} {hers} speak of the rider, {hers}
// stands before a noun. {s} and {es} end a verb. Horses have their own set.
type Words=Record<string,string>
const third=(she:string,her:string,hers:string):Words=>({she,her,hers,herself:her+'self',s:'s',es:'es',is:'is',was:'was',has:'has',does:'does',"isn't":"isn't","wasn't":"wasn't","doesn't":"doesn't","hasn't":"hasn't","she's":she+"'s","she'd":she+"'d","she'll":she+"'ll","she'has":she+"'s"})
export const words:Record<Pronoun,Words>={
 she:third('she','her','her'),he:third('he','him','his'),
 they:{she:'they',her:'them',hers:'their',herself:'themself',s:'',es:'',is:'are',was:'were',has:'have',does:'do',"isn't":"aren't","wasn't":"weren't","doesn't":"don't","hasn't":"haven't","she's":"they're","she'd":"they'd","she'll":"they'll","she'has":"they've"}
}
export const horseWords=(sex?:string):Words=>{
 const [he,him,his]=sex==='mare'?['she','her','her']:sex?['he','him','his']:['it','it','its']
 return {he,him,his,himself:sex==='mare'?'herself':sex?'himself':'itself',"he's":he+"'s","he'd":he+"'d","he'll":he+"'ll"}
}
