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
    flathead=dict(at=(48.3330, -114.1750, 82), snow=(1650, 2250), near=900., clear=900.),   # the head of the Flathead valley, facing the Swan range
    gericino=dict(at=(-22.8560, -43.4300, 250), near=900., clear=900.),                      # Deodoro, below the Mendanha and Pedra Branca forests
    asama=dict(at=(36.3450, 138.6000, 335), snow=(1650, 2250), near=900., clear=900.),       # Karuizawa, facing Mount Asama
    vivaro=dict(at=(41.7470, 12.7640, 118), near=2100., clear=2100.),                          # the crater plain of Vivaro, facing Monte Cavo
    atholl=dict(at=(56.7670, -3.8450, 187), near=900., clear=900.),                          # Blair Atholl, facing Beinn a' Ghlo
)
PLACES.update({k: (*v['at'][:2], v.get('eye', 8), v['at'][2]) for k, v in LANDS.items()})
