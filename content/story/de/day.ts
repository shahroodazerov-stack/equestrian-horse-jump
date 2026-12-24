import type {DayText} from '../day'
// {When} und {brief} sind das letzte Mal in dieser Prüfung. {First} und {tall0}
// sind der erste Start des Pferdes mit dir.
export const day:DayText={
 name:{final:'Das Finale',championship:'Das Championat',nations:'Der Nationenpreis',aachen:'Der Große Preis von Aachen'},
 head:{eve:'Am Abend davor',walk:'Zu Fuß',gate:'Am Einritt',after:'Hinter dem Tor',drive:'Der Weg nach Hause'},
 see:{
  'eve.nations':[
   'Ihr esst zu viert an einem Tisch. Es geht um Hunde, um Autobahnen und um eine Hochzeit. Morgen sagt keiner.',
   'Vier Schabracken mit derselben Flagge hängen über der Stange. Wer die von {horse} letztes Jahr hatte, sagt keiner.',
   'Um elf brennt in einem der vier Zimmer noch Licht. Beim Frühstück fragt keiner, in welchem.'],
  'eve.championship':[
   'Hanneke fragt, ob du gegessen hast. An anderen Abenden fragt sie nach der letzten Linie.',
   'Die Startliste ist länger als die Tür, an der sie hängt. Tomek hat sie so gefaltet, dass man nur {horse} sieht.'],
  'eve.final':[
   'Hanneke sagt, Frühstück ist um sieben. An anderen Abenden sagt sie, was du an der Fünf falsch gemacht hast.',
   'Jeder auf dieser Liste hat ein Jahr gebraucht, um daraufzustehen. Bei deinem Namen hast du aufgehört zu lesen.'],
  'eve.aachen':[
   'Man hört, wie sie im großen Stadion den Rasen walzen. Hanneke hört es auch und macht das Fenster zu.',
   'Über dem großen Platz geht ein Licht nach dem anderen aus. Tomek zählt mit und sagt nicht, wie weit er gekommen ist.'],
  'eve.back':[
   'Wieder {here}. {When}: {brief}. Keiner spricht davon, und du merkst, dass keiner davon spricht.',
   'Derselbe Platz, dieselbe Prüfung. {When}: {brief}. Aus Hannekes Tasche schaut eine Ecke der alten Liste.',
   '{When}: {brief}. {Horse} hat eine Box, von der man den Platz sieht. Tomek hat eine Decke davorgehängt.'],
  eve:[
   'Keiner hat gesagt, dass du schlafen gehen sollst. An anderen Abenden sagt es immer einer.',
   'Tomek sitzt vor der Box und schält einen Apfel. Für wen, sagt er nicht.',
   'Das Radio im Stall ist aus. Zum ersten Mal in dieser Woche hört man sie kauen.',
   'Auf deinem Tisch liegt Hannekes Brille. Du hast noch nie erlebt, dass sie etwas vergisst.'],
  'walk.nations':[
   'Ihr geht zu viert, und jeder zählt für sich. An der {n_} bleiben alle vier stehen, und keiner nennt eine Zahl.',
   'Von der Tribüne muss es aussehen wie ein Schulausflug, sechzig Leute in guten Jacketts. An der {n_} wird es still.'],
  'walk.championship':[
   '{Count} Sprünge. An der {n_} geht Hanneke vorbei, ohne ein Wort. An anderen Tagen bleibt sie dort stehen.',
   'Alle gehen dieselbe Linie mit denselben Schritten ab. Als sie fort sind, gehst du sie noch einmal.'],
  'walk.final':[
   'An der {n_} stehen sie an. Du wartest, bis du sie dir ansehen darfst.',
   'Hanneke geht die letzte Linie zweimal. Von beiden Malen erzählt sie dir nichts.'],
  'walk.aachen':[
   'Auf dem Gras liegt noch Tau. Man sieht deine Spur von der Eins bis zur {count_}.',
   'Auf dem Weg hinein kommt man an der Wand mit den Namen vorbei. Hanneke geht so, dass du sie nicht lesen kannst.'],
  walk:[
   'Hanneke hat die Hände auf dem Rücken, wie immer. Heute hält die eine die andere fest.',
   'Du bist an der {count_} und könntest nicht sagen, wer neben dir gegangen ist.',
   'Auf halbem Weg sagt jemand guten Morgen. Ihr seid seit zwanzig Minuten hier, und es ist das erste Wort.',
   'Auf der untersten Zaunlatte sitzt ein Kind und zählt laut mit. Sonst tut das hier niemand.',
   'Zur {n_} wolltest du Hanneke etwas fragen. Als ihr dort seid, weißt du nicht mehr, was.'],
  'gate.first':[
   'Bei dir hat {horse} in {first} angefangen, bei {tall0}. Der Mann am Tor sagt den Namen, als hätte er ihn immer gekannt.',
   'Hinter der Absperrung fragt jemand, wie man {horse} ausspricht. Tomek sagt es. Dann sagt er es noch einmal, langsamer.',
   'Beim ersten Mal waren es {tall0}, in {first}. Heute sind es {tall}. Das Tor ist nicht breiter geworden.'],
  'gate.nations':[
   'Auf deinem Jackett ist eine Flagge. {Horse} riecht einmal daran und stellt fest, dass nichts zu essen drin ist.',
   'Jemand, den du noch nie gesehen hast, ruft für {nation} und dann deinen Namen. In dieser Reihenfolge.'],
  'gate.championship':[
   'Hanneke zieht den Gurt ein Loch nach. Du wartest auf den Satz, der dazugehört. Das war er.',
   'Aus dem Lautsprecher kommt: für {nation}. Dann erst kommt dein Name.'],
  'gate.final':[
   'Tomek wünscht dir kein Glück. Das hat er noch nie getan. Heute fällt es dir auf.',
   'Es ist so still, dass man hört, wie {horse} mit dem Gebiss spielt.'],
  'gate.aachen':[
   'Sie klatschen, als du hineinreitest. {Horse} bleibt einen Moment stehen und schaut, wen sie meinen.',
   'Rund um den Platz sind vierzigtausend Sitze. Vor dem Tor fegt ein Mann und schaut nicht auf.'],
  gate:[
   'Tomek nimmt die Decke ab und vergisst, sie loszulassen.',
   'Wer vor dir drin war, reitet an dir vorbei. Wie es war, sagt keiner von euch beiden.',
   'Hanneke sieht auf die Uhr, dann {horse} an, dann ihre Schuhe.',
   'Tomek putzt einen Stiefel, der sauber ist. Dann putzt er den anderen, damit der nicht zu kurz kommt.',
   'Du fragst, wie viele ohne Fehler sind. Hanneke sagt, dass es aufgehört hat zu regnen. Es hat heute nicht geregnet.'],
  'after.won':[
   'Du kommst heraus, und drei Sekunden lang sagt keiner etwas. Dann alle.',
   'Tomek hat {horse} schon, bevor du unten bist. Du siehst nur seinen Rücken, und der Rücken lacht.',
   'Hanneke schaut immer noch auf den Platz, obwohl da nichts mehr ist.'],
  'after.placed':[
   'Auf der großen Tafel steht ihr unter den ersten drei. Hanneke liest sie zu Ende, als käme noch etwas.',
   'Hanneke gibt dir die Hand. Ihre Hand ist sehr klein. Das hast du nicht gewusst.',
   'Jemand drückt dir eine Schleife in die Hand, und jemand anders nimmt dir den Zügel heraus.'],
  'after.clear':[
   'Es ist nichts gefallen. Hanneke schlägt ihr Heft auf und wieder zu und hat nichts hineingeschrieben.',
   'Nach der Zeit musst du fragen. Keiner hat daran gedacht, sie dir zu sagen.',
   'Da liegt nichts. Du schaust vom Tor aus trotzdem noch einmal hin.',
   'Tomek fragt {horse}, wie es war, und wartet auf die Antwort.'],
  'after.rail':[
   'Eine Stange. Welche, sagt keiner. {Horse} wird hinter dem Ohr gekrault, länger als sonst.',
   'Du drehst dich um, und es steht alles wieder, als wäre nichts gewesen. Es war {fence}.',
   'Du sagst, was es war, bevor jemand fragt. Gefragt hätte keiner. Hanneke will wissen, ob dir kalt ist.'],
  'after.rails':[
   '{Rails} Abwürfe. Hanneke hält dir das Jackett hin und nicht die Liste.',
   'Tomek führt {horse} im Kreis. Der Kreis ist größer, als er sein müsste.',
   'Du fängst einen Satz mit der {down} an. Hanneke sagt: später.'],
  'after.stop':[
   'Alle diese Leute haben im selben Moment „oh“ gesagt. Hinter dem Tor wiederholt es keiner.',
   '{Horse} schaut sich einmal nach dem Platz um. Du nicht.'],
  'after.out':[
   'Wo du eben warst, wird schon geharkt. Hanneke sagt: Tee. An anderen Tagen sagt sie, woran es lag.',
   'Du reitest am langen Zügel hinaus. Die Leute am Tor machen Platz, mehr Platz, als du brauchst.'],
  'after.fell':[
   'Tomek hat {horse}, und der Arzt hat dich. Du schaust am Arzt vorbei, bis du vier Beine gezählt hast.',
   'Jemand trägt dir den Helm nach. Keiner fragt etwas. Sie schauen, wie du gehst.'],
  'after.hand':[
   'Du hast vor all diesen Leuten die Hand gehoben. Hanneke macht selbst den Gurt auf. Das tut sie sonst nie.',
   'Du bist im Schritt hinausgeritten. Ein alter Mann am Rand nimmt den Hut ab, vor {horse} oder vor dir.'],
  'drive.won':[
   'Der Pokal liegt im Fußraum. In jeder Kurve rollt er zu Tomek hinüber, und der rollt ihn zurück.',
   'Zwei Stunden lang redet keiner davon. Dann fangen alle auf einmal an.'],
  'drive.good':[
   'Tomek fährt langsamer, als er darf. Warum, fragt keiner.',
   'Durch das kleine Fenster sagst du {horse}, wie weit es noch ist. An anderen Tagen redest du mit dem Telefon.',
   'Es ist weit nach Mitternacht, als ihr ankommt. Keiner geht schlafen. Jemand setzt Wasser auf.',
   'Hanneke schläft mit offenem Mund. Tomek und du seht euch an und dreht die Heizung höher.',
   'An der Tankstelle siehst du dich in der Glastür, in weißer Reithose, mit zwei belegten Broten.'],
  'drive.bad':[
   'Keiner macht das Radio an. An der Tankstelle kauft Hanneke drei Eis und fragt nicht, wer eins will.',
   'Jemand hat das Programm auf dem Sitz liegen lassen. Du sitzt darauf, bis ihr zu Hause seid.',
   'Vor der Autobahn schläft {horse} schon. Nur du reitest das Ganze noch einmal.']
 }
}
