"""Where the mountains behind each arena were surveyed: latitude, longitude,
eye above the ground, and the compass bearing that lies beyond the north end."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'places'))
from sites import SITES
PLACES = dict(
    sussex=(50.945, -0.205, 8, 200),      # the Weald, below the South Downs
)
# The arenas stand exactly where the survey puts them.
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
