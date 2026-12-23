"""Where the mountains behind each arena were surveyed: latitude, longitude,
eye above the ground, and the compass bearing that lies beyond the north end."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'places'))
from sites import SITES
PLACES = dict(
    athens=(37.925, 23.872, 6, 285),      # the Mesogeia plain, Hymettus to the west
    monaco=(43.7215, 7.4390, 8, 330),     # off the harbour, Mont Agel and the Tete de Chien
    calgary=(51.106, -115.062, 6, 268),   # the Bow valley, first ranges of the Rockies
    rome=(41.835, 12.625, 8, 150),        # the Campagna, towards the Alban hills
    dublin=(53.288, -6.235, 8, 195),      # the city plain, Three Rock and the Wicklow hills
    aachen=(50.772, 6.110, 8, 175),       # the edge of the Ardennes
    sussex=(50.945, -0.205, 8, 200),      # the Weald, below the South Downs
)
# The newer arenas stand exactly where the survey puts them.
PLACES.update({k: (*v['at'][:2], v.get('eye', 8), v['at'][2]) for k, v in SITES.items() if k not in PLACES})
# The cross-country landscapes. Snow lies above the first height, whole above the second.
LANDS = dict(
    bernese=dict(at=(46.5665, 7.8965, 155), snow=(2050, 2750), near=900., clear=900.),    # the shelf of Muerren, facing Eiger, Moench and Jungfrau
    oshino=dict(at=(35.4600, 138.8330, 241), snow=(1900, 2700), near=900., clear=900.),       # the village of Oshino, facing Mount Fuji
    barva=dict(at=(10.290, -84.075, 250), near=900., clear=900.),                         # below the forests of Braulio Carrillo
    luberon=dict(at=(43.880, 5.205, 13), near=900., clear=900.),                          # the plain between Gordes and the Luberon
    affric=dict(at=(57.2665, -4.985, 44), near=900., clear=900.),                         # Loch Affric and the hills of Kintail
)
PLACES.update({k: (*v['at'][:2], v.get('eye', 8), v['at'][2]) for k, v in LANDS.items()})
