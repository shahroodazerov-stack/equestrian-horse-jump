// Die Seite eines Rivalen. Die oberen Zeilen sind Tatsachen. Die letzte ist
// das, was sie heute über dich sagen würden, wenn man sie fragte, und keiner
// hat ihnen gesagt, dass du es lesen kannst. Darum steht kein "du" darin.
export const between:Record<string,string[]>={
 'score.you':['{You} zu {they} für dich.'],'score.they':['{They} zu {you} für {who}.'],'score.even':['{You} zu {you}.'],'score.small':['Bis jetzt nur auf kleinen Turnieren. Er sagt, die zählen nicht.'],'score.none':['Ihr seid noch nie dieselbe Prüfung geritten.'],
 'last.both':['Das letzte Mal war {place}, {when}. Du warst auf Platz {pos}, {who} auf Platz {their}.'],'last.you':['Das letzte Mal war {place}, {when}. Du warst auf Platz {pos}. {Who} hat dort keine Zahl.'],'last.they':['Das letzte Mal war {place}, {when}. {Who} war auf Platz {their}. Du hast dort keine Zahl.'],
 'close.you':['Am engsten war es in {place}, {when}. {Gap}, für dich.'],'close.they':['Am engsten war es in {place}, {when}. {Gap}, für {who}.'],
 // --- Luana -----------------------------------------------------------------------
 'luana.none':['Ist noch nie gegen mich geritten. Ich versuche, es nicht persönlich zu nehmen.','Neu, glaub ich. Trägt beide Eimer auf einmal.','Ich hab mir die Stiefel angesehen. Die Stiefel meinen es ernst.'],
 'luana.you':['Führt, {you} zu {they}, und erwähnt es nicht. Ich würde es erwähnen.','Ist schnell über den letzten Sprung und danach sehr still. Andersherum wär’s mir lieber.','Reitet die letzte Wendung wie jemand, der den Herd angelassen hat.'],
 'luana.they':['Liegt hinter mir und sagt trotzdem guten Morgen. Dem trau ich nicht.','Holt auf. Ich hab’s noch keinem gesagt.','Verliert wie jemand, der sich dabei Notizen macht.'],
 'luana.even':['{You} zu {you}. Schläft deswegen schlecht, hoffe ich. Ich schon.','Ist genau so gut wie ich. Furchtbar.'],
 'luana.gap.you':['{Gap}, in {place}. Ich bin drüber weg. Was war die Frage?','{Gap}. Ich hab allen gesagt, es war der Wind. Welcher Wind, hat keiner gefragt.'],
 'luana.gap.they':['War in {place} {gap} hinter mir und sehr nett deswegen. Ich wär’s nicht gewesen.','In {place} war ich {gap} schneller. Ich hab es den Leuten in der Kaffeeschlange erzählt.'],
 'luana.won':['Hat in {place} gewonnen. Ich freu mich. Ab Donnerstag freu ich mich.','Hat in {place} gewonnen, und ich hab geklatscht. Da kann man jeden fragen.'],
 'luana.rein':['Hat immer noch nicht nach dem Zügel gefragt. Das ist entweder sehr nett oder sehr schlau.'],'luana.bootlace':['Hat mich mal mit einem Schnürsenkel reiten lassen. Den Schnürsenkel hab ich noch.'],
 'luana.fell':['Ist in {place} runtergefallen und gleich wieder aufgestanden. Ich wäre kurz liegen geblieben, wegen der Wirkung.'],
 'luana.away':['War seit {month} nicht da, wo ich bin. Ich hab den Ordner gefragt. Nicht, weil es mich interessiert.','Seit {month} hat mich keiner mehr richtig geärgert.'],
 'luana.long':['Das geht seit {years_} so, und auf der Liste such ich den Namen immer noch vor meinem.','Dieses Mitzählen kenn ich seit {years_}. Man sieht, wie sich die Lippen bewegen.'],
 // --- Halvard ----------------------------------------------------------------------
 'halvard.none':['Den Namen kenne ich von den kleinen Turnieren. Die lese ich zuerst.','Ich habe noch keine Runde gesehen. Man sagt mir, sie sind ruhig.','Hat erst meinem jungen Pferd guten Morgen gesagt und dann mir. Das ist die richtige Reihenfolge.','Geht einen Parcours zweimal ab, und beim zweiten Mal langsamer. Das ist mir auf einem sehr kleinen Turnier aufgefallen.'],
 'halvard.you':['War {times} vor mir. Ich habe es zu Hause genauso probiert. Es ist nicht so leicht, wie es aussieht.','Reitet zum Sprung und nicht zur Uhr. Mir wäre lieber, es merkt sonst keiner.','Führt, {you} zu {they}. Ich habe aufgehört, den Grund bei meinem Pferd zu suchen.','Früher habe ich auf den Fehler gewartet. Ich warte nicht mehr.'],
 'halvard.they':['Sieht die Distanz. Traut ihr noch nicht.','Ist eines Tages vor mir und entschuldigt sich dafür. Ich hoffe, das gewöhnt jemand rechtzeitig ab.','Stellt die richtige Frage, einen Sprung zu spät. Das habe ich acht Jahre lang so gemacht.','Sieht mir von der Bande aus zu und reitet mit beiden Händen mit. Danach schaue ich, wenn ich herauskomme.','Wird vor dem letzten etwas hitzig. Das war ich auch, bis ich dreißig war.'],
 'halvard.even':['Wir stehen gleich. Einen von uns wundert das.','{You} zu {you}. Ich würde es so lassen, aber mich fragt ja keiner.'],
 'halvard.gap.you':['{Gap}, in {place}. Ich habe es im Film gesucht. Es ist in der Wendung.','{Gap}, in {place}. Meine Frau hat es kommen sehen. Gesagt hat sie es mir auf der Heimfahrt.'],'halvard.gap.they':['War in {place} {gap} hinter mir. Etwas mehr wäre mir lieber gewesen. Ich war müde.','War in {place} {gap} hinter mir. Hätte ich zuerst starten müssen, wäre ich es gewesen.'],
 'halvard.won':['Hat in {place} gewonnen. Ich habe im Stehen zugesehen.','Hat in {place} gewonnen. Ich habe es meinem Pferd auf der Heimfahrt erzählt. Es war nicht überrascht.'],
 'halvard.true':['Hat mir über Nattergal die Wahrheit gesagt, als ich gefragt habe. Die meisten sehen auf ihre Stiefel.'],'halvard.kind':['Hat mir gesagt, er sehe gut aus. Das war nett. Es war nicht das, was ich gefragt hatte.'],
 'halvard.retired':['Hat in {place} die Hand gehoben. Die meisten brauchen zwanzig Jahre, bis sie das können.','Ist in {place} hinausgeritten, bevor es schlimmer wurde. Einen Preis gibt es dafür nicht. Es müsste einen geben.'],
 'halvard.fell':['Ist in {place} heruntergefallen. Mir ist das einundvierzigmal passiert, und bei anderen stehe ich immer noch auf.'],
 'halvard.healed':['{Horse} ist früher stehen geblieben und tut es nicht mehr. Ich wüsste gern, wie lange das gedauert hat.','Ich habe {horse} über das gehen sehen, wozu {er} früher nein gesagt hat. Ich habe die Mütze abgenommen. Gesehen hat es keiner.'],
 'halvard.rested':['Hat ein Turnier ausgelassen, damit ein Pferd auf der Wiese stehen kann. Ich weiß, wie lange man da auf das Nennformular sieht.'],
 'halvard.away':['Ich suche {horse} auf den Listen. Seit {month} nicht mehr.','Seit {month} habe ich diese Hände nicht gesehen. Ich wüsste gern, was sie gelernt haben.','An der Bande ist Platz für zwei. Seit {month} habe ich ihn für mich allein.'],
 'halvard.long':['Diesen Sitz kenne ich seit {years_}. Er fragt nicht mehr um Erlaubnis.','Seit {years_}, und kein einziges Mal habe ich eine Stalltür knallen hören.'],
 // --- Valentin ---------------------------------------------------------------------
 'valentin.none':['Ich habe eine Seite mit dem Namen. Sie ist noch leer.','Steht noch nicht in meinen Notizen. Ich habe Platz gelassen.'],
 'valentin.you':['{You} zu {they}, gegen mich. Die Daten kann ich nennen.','Ist besser als die Pferde. Ich meine das genau so, wie es dasteht.'],
 'valentin.they':['Ich führe, {they} zu {you}. Meistens hatte ich das bessere Pferd.','Lernt. Man merkt es in der zweiten Hälfte der Saison.'],
 'valentin.even':['{You} zu {you}. Mein Vater würde das ein unklares Ergebnis nennen.'],
 'valentin.gap.you':['{Gap}, in {place}. Ich weiß, wie viel das in Zentimetern ist.'],'valentin.gap.they':['In {place} war ich {gap} schneller. Wie wenig das ist, habe ich niemandem gesagt.'],
 'valentin.won':['Hat in {place} gewonnen, mit einem Pferd, das ich hätte haben können. Angeboten hat es mir niemand.'],
 'valentin.refused':['Hat mir {horse} nicht verkauft. Erst war ich verärgert, jetzt lese ich die Ergebnisse.'],'valentin.sold':['Hat mir {horse} verkauft. Ich wüsste gern, was es gekostet hat, außer dem, was ich bezahlt habe.'],
 'valentin.hidden':['Hat mir vom Wasser nichts gesagt. Seitdem frage ich jeden zweimal.'],'valentin.told':['Hat mir vor dem Kauf vom Wasser erzählt. Ich habe meinem Vater gesagt, dass so etwas vorkommt.'],
 'valentin.away':['Der letzte Eintrag ist vom {month}. Ich mag es nicht, wenn eine Seite aufhört.'],
 'valentin.long':['Steht seit {years_} in meinem Buch. Es ist der einzige Name darin ohne Preis.']
}
