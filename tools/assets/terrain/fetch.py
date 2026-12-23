"""Download elevation and satellite pictures: python3 -I fetch.py TILES

Elevation: Terrain Tiles on AWS (Mapzen/Tilezen; EU-DEM, SRTM, CDEM and other
public sources). Pictures: Sentinel-2 cloudless 2016 by EOX, CC BY 4.0,
contains modified Copernicus Sentinel data 2016."""
import math, os, subprocess, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from places import PLACES
out = sys.argv[1]; SETS = [('dem', 13, 13000), ('dem', 11, 75000), ('sat', 14, 9000), ('sat', 12, 32000), ('sat', 10, 85000)]
want = []
for name, (lat, lon, _, _) in PLACES.items():
    if sys.argv[2:] and name not in sys.argv[2:]: continue
    for kind, z, reach in SETS:
        n = 2 ** z; size = 40075016.7 * math.cos(math.radians(lat)) / n; X = (lon + 180) / 360 * n; Y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n; r = reach / size
        for x in range(int(X - r), int(X + r) + 1):
            for y in range(int(Y - r), int(Y + r) + 1):
                p = f'{out}/{kind}-{z}-{x}-{y}.' + ('png' if kind == 'dem' else 'jpg')
                if os.path.exists(p) and os.path.getsize(p): continue
                url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png' if kind == 'dem' else f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg'
                want.append((url, p))
print(len(want), 'tiles'); os.makedirs(out, exist_ok=True)
for i in range(0, len(want), 200):
    text = ''.join(f'url = "{u}"\noutput = "{p}"\n' for u, p in want[i:i + 200])
    subprocess.run(['curl', '-s', '-f', '--parallel', '--parallel-max', '8', '--retry', '3', '-K', '-'], input=text.encode())
