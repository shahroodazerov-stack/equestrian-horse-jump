# Where the towers of a place are made. CRAGS_SOURCES holds what is studied (the aerial picture, the terrain tiles, the scan of the
# wall, the two rock textures), CRAGS_WORK what comes out on the way. Neither goes into the repository.
#   frame > mask > dem > sculpt        where rock stands and how high, from the aerial picture and the terrain
#   wall > sheet, tiles                     the scan, one long wall of it whose relief goes into the towers, and two surfaces, laid flat
#   face, tower                             the skin of the domes and of the towers, drawn
#   mesh > solid > bake > pack         the towers, their light and shade, then pack.mjs into public/crags
#   pair, mesa                            the two round rocks and the mountain beyond the far end, after a photograph whose camera was
#                                                   solved (mesa.json: the rim, degree by degree) and the terrain
#   land                               the ground without its rocks, for survey.py (crags=True in sites.py)
import os
WORK=os.environ.get('CRAGS_WORK','/tmp/crags').rstrip('/')+'/'
SOURCES=os.environ.get('CRAGS_SOURCES','/tmp/crags-sources').rstrip('/')+'/'
