"""The workbook for a sound designer: every sound of the game, how many takes, what for.

  python3 tools/sound/book.py FOLDER

The names are those under which build.py --own looks for the recordings. How many takes
there are and how long they last comes from the packs in public/sound.
"""
import json, sys
from pathlib import Path
from openpyxl import Workbook
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE.parent / 'voice')]
from book import INK, box, font, table
from openpyxl.styles import Alignment, PatternFill

# pack: group: first, what it is, how to record it, what is wrong with the one we have
SOUNDS = {
 'rail': ('The rail', {
  'knock': ('A', 'A hoof hits the pole. From soft (1) to hard (16), in this order.', 'A real hoof with a shoe or a hoof boot against a painted pole of 3 to 3.5 m, 10 cm thick, that lies in its cups. Close, and once more from 5 m.', 'Mallets on beams with the horn of a hoof from a wooden floor. We have no real pole in real cups. This is the most important sound of the game.'),
  'rub': ('A', 'A hoof or a hind leg brushes along the pole and it stays up.', 'The same pole. Horn that slides, no blow.', 'Planks and polished wood that rub on each other.'),
  'rattle': ('A', 'The pole dances in its cups and stays there. The held breath of the sport.', 'Lift one end of the pole a few centimetres and let it come to rest. Steel or plastic cups, both ends.', 'Gates and latches in a natural rhythm. The hollow voice of the long pole is missing.'),
  'loose': ('A', 'The pole leaves the cup.', 'Push it over the edge of the cup, without the fall.', 'Latches again, with a little steel under them.'),
  'fallgrass': ('A', 'The pole lands on grass, from 1.0 to 1.6 m.', 'Let it fall on turf, flat and with one end first.', 'Heavy logs on earth. Too short and too heavy for a pole that is long and thin.'),
  'fallsand': ('A', 'The same on sand.', 'On the sand of an arena, not of a beach.', 'Sand that takes a blow. The wood itself is hardly there.'),
  'clash': ('B', 'The pole lands on another pole.', 'Two poles, the lower one on the ground.', 'Logs on logs.'),
  'hopgrass': ('B', 'It bounces once more, lighter.', 'Cut from the falls, if they bounce by themselves.', 'A plank in a forest.'),
  'hopsand': ('B', 'The same on sand.', 'As above.', 'As above.'),
  'rollgrass': ('B', 'It rolls out on grass, half a metre to a metre.', 'Push it with a foot.', 'A small log.'),
  'rollsand': ('B', 'It rolls out on sand.', 'As above.', 'As above.')}),
 'hooves': ('Hooves. One hoof for each file, never a whole stride', {
  'turf': ('A', 'One hoof in a canter on short, dry grass.', 'A horse of 600 kg with studs. Single steps cut from a canter, close to the ground, and a contact microphone for the weight.', 'One loose horse on pasture for the edge, one contact microphone for the weight.'),
  'sand': ('A', 'One hoof in a canter on the sand of an arena: sand with fibres, watered and rolled.', 'As above. Firm underneath, a soft grain on top.', 'Falling sand and the weight of the turf. No horse is on it.'),
  'wet': ('B', 'What a soaked ground adds to a step.', 'As above after a day of rain.', 'Boots in mud.'),
  'water': ('B', 'A hoof in shallow water.', 'A water tray or a ford, 5 to 10 cm.', 'Boots.'),
  'wood': ('C', 'A hoof on a wooden bridge.', 'A ramp of a horse box will do.', 'A good one, from a wooden floor.'),
  'road': ('C', 'A hoof on a road, at a walk.', 'A shoe on asphalt.', 'A good one.')}),
 'horse': ('The horse', {
  'puff': ('A', 'One breath out at a canter, at an even effort. The game makes it louder and brighter when he works harder.', 'A lavalier at the bridle, or a rider with a recorder. At a canter he breathes once in every stride.', 'Three horses. Every horse in the game sounds the same.'),
  'grunt': ('A', 'The effort over a wide oxer.', 'The same recorder, over fences of 1.40 m and more.', 'A nicker, played lower.'),
  'snort': ('A', 'Something has frightened him.', 'Sharp, through the nose.', 'Good, but only two horses.'),
  'blow': ('B', 'He blows out after the finish.', 'Long and loose, lips and all.', 'Good.'),
  'creak': ('B', 'The saddle speaks, once in a stride.', 'A jumping saddle with a rider in it, at a canter.', 'A belt and a saddle in a studio.'),
  'ring': ('B', 'Rings of the bit and of the martingale.', 'On the horse, small and close.', 'A harness.'),
  'iron': ('B', 'A stirrup iron against the girth buckle.', 'An empty iron that swings.', 'Buckles.'),
  'brush': ('C', 'A foot goes through grass.', 'Without the step itself.', 'Fine.'),
  'drag': ('C', 'A foot goes through sand.', 'Without the step itself.', 'A hand in sand.')}),
 'moments': ('What goes wrong', {
  'thud': ('A', 'The weight of a take-off, a landing, a stumble. Only below 160 Hz.', 'A contact microphone in the ground, or under a ramp.', 'A mat and earth.'),
  'heave': ('A', 'Leather under the push of a take-off or a rider who is thrown.', 'A saddle that is loaded in one push.', 'A saddle in a studio.'),
  'swing': ('A', 'The lost stirrup: the empty iron swings and strikes, once or twice in a stride.', 'Canter with one empty iron, microphone on the girth.', 'Buckles, played in the right rhythm.'),
  'skid': ('A', 'A leg slides away in a turn, on grass.', 'Torn turf, with a stud that gives way.', 'Boots on gravel and wet grass.'),
  'skidsand': ('A', 'The same on sand.', 'As above.', 'A hand through sand.'),
  'scrape': ('B', 'He jumps aside from something: two hooves scrape on grass.', 'Two quick, hard steps to the side.', 'As above.'),
  'scrapesand': ('B', 'The same on sand.', 'As above.', 'As above.'),
  'draw': ('A', 'One breath in at a canter, between two of the breaths out. It is quiet, and one hears it from the saddle.', 'The same recorder. Take it from the same stride as the breath out, so that the two fit.', 'His breath out, cut and shaped into one going in. A real one is worth a lot here.'),
   'huff': ('B', 'A short breath through the nose: he has seen something.', 'Short and close.', 'Good.'),
  'fallen': ('B', 'The rider falls on grass. One dull blow and a softer one.', 'A stunt mat on grass. No voice, no cry.', 'Judo and a gym mat.'),
  'fallensand': ('B', 'The same on sand.', 'As above.', 'As above.')}),
 'stand': ('The stand. Real rooms, real numbers of people, nobody who can be understood', {
  'open': ('A', 'Several thousand people outdoors between two riders. No music, no loudspeakers.', 'A real show, from the middle of the ring if you may, otherwise from the front row. Ten minutes without a cut are worth more than anything else here.', 'Dense crowds outdoors, but not at a horse show.'),
  'hall': ('A', 'Five thousand people in a hall, in a break.', 'A full indoor show.', 'The foyer of a theatre.'),
  'clap': ('A', 'Dense applause that begins, holds and ends by itself.', 'A big stand outdoors. The game starts these in blocks, one after the other.', '500 people at a choir concert.'),
  'roar': ('A', 'The same with a shout in it: a clear round that takes the lead.', 'As above. Joy without a whistle, a song or a word.', 'An open-air concert.'),
  'some': ('B', 'Polite applause of thirty to fifty people.', 'Outdoors, dry.', 'Good.'),
  'one': ('B', 'One pair of hands. These end every applause.', 'Twelve different people, dry.', 'Two people.'),
  'ooh': ('A', 'The biggest fence has gone well.', 'A real stand, or thirty people in five layers.', 'Eight takes of one group.'),
  'few': ('B', 'Twenty to forty people at a small show, on the grass beside the ring.', 'Spread over ten metres. You may tell them apart, but not understand them.', 'Forty people cut into pieces of half a second.'),
  'kids': ('C', 'Children, far away.', 'A playground without a street.', 'Fine.'),
  'far': ('C', 'The other side of a big stadium.', 'From 150 m.', 'The quiet parts of a football stadium.'),
  'bark': ('C', 'One dog of the people at the ring.', 'Outdoors.', 'Fine.'),
  'flag': ('C', 'Flags over the stand.', 'Slow and heavy, on tall masts, with the rope that strikes.', 'Flags in a storm.'),
  'neigh': ('C', 'A horse calls outside the ring.', 'From 50 m.', 'One horse, made darker.')}),
 'crowd': ('The breath of the stand', {
  'gasp': ('A', 'Everybody draws breath: a rail has moved, he took off too far away.', 'Fifty people or more, surprised. Not acted. Ten different ones.', 'Small groups in a studio. The same ten serve every country.'),
  'groan': ('A', 'The rail is down.', 'Pity, not anger. No whistle. Ten different ones.', 'As above.'),
  'mass': ('B', 'The mass of a full stadium behind the groan.', 'Without a word, a song or a whistle.', 'Football.')}),
 'nature': ('The open air', {
  'rain': ('A', 'Rain on the ground of a ring.', 'Even rain without wind, thunder or a gutter. A minute without a cut. The game makes the loop itself.', 'Rain on grass and leaves. No wide ground.'),
  'drum': ('A', 'Rain on canvas and umbrellas round a ring.', 'Under a tent, two metres from the cloth.', 'One tent.'),
  'leaves': ('A', 'Wind in trees.', 'Leaves, not the wind in the microphone. A minute without a gust that stands out.', 'Good.'),
  'summer': ('B', 'A quiet summer field, far from a road.', 'Nothing that one could name. A minute.', 'Good.'),
  'stream': ('B', 'A river one rides beside and through.', 'From two metres. A minute.', 'Smaller than the river one sees.'),
  'falls': ('B', 'A waterfall, 50 m away.', 'As above.', 'Good.'),
  'surf': ('B', 'The sea on a flat beach.', 'From the dunes. Two minutes, single waves may be heard.', 'Good.'),
  'cicadas': ('C', 'Cicadas in the heat of the south.', 'Many, none of them near.', 'Good.'),
  'insects': ('C', 'The rain forest near Rio by day.', 'As above.', 'The edge of a jungle, but at night.'),
  'skylark': ('C', 'A skylark, high up. The Highlands and a ring in the south of England.', 'One phrase in each file, near, with quiet around it. No second bird, no wind.', 'Good.'),
  'curlew': ('C', 'A curlew over the moor.', 'As above.', 'Good.'),
  'gull': ('C', 'Herring gulls. The beach, and every show by the sea.', 'As above.', 'Good.'),
  'blackbird': ('C', 'A blackbird. The commonest voice at a show in Europe, so it is heard most of all.', 'As above.', 'Good.'),
  'sparrow': ('C', 'House sparrows, two or three.', 'As above.', 'Good.'),
  'swallow': ('C', 'Swallows over a yard.', 'As above.', 'Good.'),
  'pigeon': ('C', 'A wood pigeon.', 'As above.', 'Good.'),
  'finch': ('C', 'A chaffinch.', 'As above.', 'Good.'),
  'robin': ('C', 'A European robin.', 'As above.', 'Good.'),
  'rook': ('C', 'Rooks, some way off. In Tokyo they stand for the crows.', 'As above.', 'Good.'),
  'oystercatcher': ('C', 'An oystercatcher at the sea.', 'As above.', 'Good.'),
  'meadowlark': ('C', 'A western meadowlark. The Rocky Mountains.', 'As above.', 'Good.'),
  'thrush': ('C', 'A thrush in the spruces of the Rocky Mountains.', 'As above.', 'Good.'),
  'warbler': ('C', 'A Japanese bush warbler.', 'As above.', 'Good.'),
  'cuckoo': ('C', 'A cuckoo.', 'As above.', 'Good.'),
  'hoopoe': ('C', 'A hoopoe in the south.', 'As above.', 'Good.'),
  'cardinal': ('C', 'A northern cardinal. Kentucky, New York and Florida.', 'As above.', 'Good.'),
  'quail': ('C', 'A bobwhite quail in a field in Kentucky.', 'As above.', 'Good.'),
  'dove': ('C', 'A mourning dove.', 'As above.', 'Good.'),
  'tinamou': ('C', 'A tinamou in the forest near Rio.', 'As above.', 'Good.'),
  'piha': ('C', 'A screaming piha in the same forest.', 'As above.', 'Good.'),
  'toucan': ('C', 'A toucan in the same forest.', 'As above.', 'Good.'),
  'sweep': ('B', 'A broom on a stone yard.', 'Three or four strokes in an even rhythm.', 'Good.'),
  'bucket': ('B', 'A bucket is put down, the handle falls.', 'A rubber or a metal one, on stone.', 'Good.'),
  'latch': ('B', 'The bolt of a stable door.', 'Slide it, and let it end.', 'Good.'),
  'hammer': ('C', 'A farrier at his anvil, far away.', 'From 40 m.', 'A smithy.'),
  'tractor': ('C', 'A tractor, far away.', 'From 200 m, at an even speed.', 'Good.')}),
 'menu': ('The menus. Small, dry, few', {
  'press': ('B', 'A choice is made.', 'Brass and leather: a buckle, a girth strap. Under a tenth of a second.', 'A briefcase.'),
  'slide': ('B', 'The next page of the picture.', 'Leather that slides through a buckle.', 'A razor strop.'),
  'back': ('B', 'One step back.', 'As above, lower.', 'As above.'),
  'page': ('C', 'A page of the start list.', 'Thick paper.', 'Good.'),
  'paper': ('C', 'A sheet is put down.', 'Thick paper.', 'Good.')})}

def main():
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    book = Workbook(); me = book.active; me.title = 'Read me first'; rows = []
    for pack, (title, groups) in SOUNDS.items():
        takes = {}
        for k, v in json.load(open(HERE.parent.parent / f'public/sound/{pack}.json'))['takes'].items():
            takes.setdefault(k.rsplit('-', 1)[0], []).append(v['len'])
        lost = set(takes) ^ set(groups)
        if lost:
            sys.exit(f'{pack}: {lost}')
        for g, (first, what, how, lack) in groups.items():
            n = len(takes[g])
            rows.append([first, title.split('.')[0], what, how, lack, n, round(max(takes[g]) * 1.25, 1), f'{pack}_{g}_1\nto {pack}_{g}_{n}', None, None])
    heads = [('First', 6, 'c'), ('Where', 15, 'l'), ('What it is', 38, 'l'), ('How to get it', 44, 'l'), ('What we have now', 36, 'l'), ('Takes', 7, 'c'), ('Seconds at most', 9, 'n'), ('Names of the files', 24, 'l'), ('Done', 7, 'c'), ('Note', 20, 'l')]
    _, d, last = table(book, 'Sounds', heads, rows, ('What it is',))
    me.sheet_view.showGridLines = False
    me.column_dimensions['A'].width = 3
    me.column_dimensions['B'].width = 24
    for c in 'CDEFG':
        me.column_dimensions[c].width = 20
    at = 2

    def put(text, size=11, bold=False, color=INK, tall=None):
        nonlocal at
        c = me.cell(at, 2, text); c.font = font(size, bold, color); c.alignment = Alignment(wrap_text=True, vertical='top')
        me.merge_cells(start_row=at, start_column=2, end_row=at, end_column=7)
        me.row_dimensions[at].height = tall or 15.5 * -(-len(text) // 118); at += 1
    put('Sounds of the ring', 22, True, tall=32)
    put('Everything that is heard apart from voices and music.', 13, color='C8102E', tall=22); at += 1
    put('What there is to do', 14, True, tall=22)
    for i, h in enumerate(['First', 'Sounds', 'Takes', 'Sounds done', 'Still to do']):
        c = me.cell(at, 2 + i, h); c.font = font(10, True, 'FFFFFF'); c.fill = PatternFill('solid', fgColor=INK); c.alignment = Alignment(horizontal='left' if not i else 'right')
    top = at + 1
    for k in ('A', 'B', 'C'):
        at += 1
        for i, v in enumerate([k, f'=COUNTIF(Sounds!A2:A{last},B{at})', f'=SUMIF(Sounds!A2:A{last},B{at},Sounds!F2:F{last})', f'=COUNTIFS(Sounds!A2:A{last},B{at},Sounds!{d}2:{d}{last},"x")', f'=C{at}-E{at}']):
            c = me.cell(at, 2 + i, v); c.font = font(11); c.border = box; c.alignment = Alignment(horizontal='left' if not i else 'right'); c.number_format = '#,##0'
    at += 1
    for i, v in enumerate(['All', *(f'=SUM({c}{top}:{c}{at - 1})' for c in 'CDEF')]):
        c = me.cell(at, 2 + i, v); c.font = font(11, True); c.alignment = Alignment(horizontal='left' if not i else 'right'); c.number_format = '#,##0'
    at += 2
    put('How to work with it', 14, True, tall=22)
    for t in ['Fill in the yellow columns only. A comes first, C may stay as it is.',
              'A sound is replaced as a whole. As soon as there is one new file of it, all of its old takes go. If there are fewer takes than the sheet says, the game repeats them, and one hears that sooner.',
              'Takes of one sound are the same thing done again, not different things. The game never plays the same one twice in a row and changes pitch and brightness a little. Only knock goes from soft to hard, so please keep that order in its numbers.',
              'The game decides how loud a sound is, where it stands and how it echoes. It needs every sound dry and close, from one point.']:
        put(t)
    at += 1
    put('The files', 14, True, tall=22)
    for t in ['WAV, 48 kHz or more, 24 bit, one channel. The number at the end begins with 1. Example: rail_knock_1.wav to rail_knock_16.wav.',
              'One event in each file. Up to a tenth of a second of quiet before it, and let it ring out. No compressor, no reverb, no music, no voice.',
              'Only your own recordings, or a library whose licence covers a game that is sold, its trailers and updates. Please send a list of where each file comes from.']:
        put(t)
    me.page_setup.orientation = 'landscape'; me.page_setup.paperSize = 9; me.page_setup.fitToWidth = 1; me.page_setup.fitToHeight = 0; me.sheet_properties.pageSetUpPr.fitToPage = True
    book.save(out / '4 Sounds of the ring.xlsx'); print(len(rows), 'sounds,', sum(r[5] for r in rows), 'takes')


if __name__ == '__main__':
    main()
