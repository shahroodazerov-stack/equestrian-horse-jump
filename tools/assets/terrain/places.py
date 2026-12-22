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
