"""Where each surveyed ring lies. at: latitude, longitude and the compass
bearing up the ring, away from the entry gate. clear: metres kept free for
the stands beyond the rail on the sides ahead, left, behind and right."""
SITES = dict(
    hickstead=dict(at=(50.96290, -.19640, 268), tree=14, clear=[30, 24, 30, 24], fields=165, trees=5600, sun=(120, 38)),
    # The arena of the Etoile Royale as it stood in the summer of 2024: the middle of the ring, its long axis along the Grand Canal,
    # half past twelve on the day of the individual final at the beginning of August.
    versailles=dict(at=(48.814254, 2.084637, 111.6), tree=20, base=(0, 230, 25), sun=(143, 53), own=(-125, -140, 125, 145), sink=1.3, sea=-6.6, extra=[],
        marks=[dict(k='chateau', x=8, z=-2820, up=38, turn=0, s=1.5)]),
    # The grass ring before the Great Stables on the racecourse, its long axis towards the castle. Three in the afternoon in the middle of July.
    chantilly=dict(at=(49.192315, 2.478685, 81.1), tree=16, sun=(210, 59), own=(-140, -252, 190, 165), extra=[]),
    # The lawn of the Stade Francois Andre, 125 by 76 m between its hedges, its long axis along the great stand, which has
    # the sun behind it. Three in the afternoon in the middle of June.
    labaule=dict(at=(47.283804, -2.413793, 70.9), tree=13, fir=.6, garden=110, most=9000, pines=.62, trees=3800, known=[(302, -357, 30, 'block', 21, 'flat')], drop=[(117, -229, 24)], sun=(207, 63), own=(-62, -108, 62, 150), extra=[]),
    hamburg=dict(at=(53.55616, 9.86266, 13), tree=17, sun=(118, 30)),
    stockholm=dict(at=(59.3452, 18.0790, 35), tree=14, sun=(140, 29), street=(11, 0), extra=[(-64.6, 0, 1.6, 142, 11.5, 10, 0, 0, ''), (64.6, 0, 1.6, 142, 11.5, 10, 0, 0, ''), (-52, -79.6, 26, 1.6, 11.5, 10, 0, 0, ''), (52, -79.6, 26, 1.6, 11.5, 10, 0, 0, ''), (-34, -84, 9, 9, 32, 10, 3, 0, 'Clock tower'), (34, -84, 9, 9, 32, 10, 3, 0, 'Tower'), (0, -88, 58, 9, 14, 10, 1, 0, 'Gate')]),
    stgallen=dict(at=(47.41030, 9.30468, 134), tree=15, sun=(239, 28), scatter=[(260, 0, 3, 500)]),
    # The stadium of the CHIO on the Kralingseweg, at the south edge of the wood: the middle of the picture lies between the grandstand
    # and the car park, the gate at the west end of the stand. Half past two on a Sunday in the second half of June.
    rotterdam=dict(at=(51.927122, 4.524577, 206.6), tree=17, level=.4, flat=True, sun=(222, 56), own=(-94, -42, 84, 104), trees=4600, extra=[]),
    falsterbo=dict(at=(55.39948, 12.85517, 35), tree=8, coast=True, level=.5, flat=True, sun=(140, 28), scatter=[(260, 1, 5, 420), (400, 3, 5, 360)]),
    wellington=dict(at=(26.63365, -80.27310, 317), tree=9, level=.2, flat=True, base=(0, 255, 0), sun=(95, 25), scatter=[(700, 2, 3, 520), (400, 0, 4, 520)], street=(13, 2)),
    miami=dict(at=(25.7970, -80.1262, 0), tree=8, flatroofs=True, coast=True, level=.12, flat=True, apron=(0, 0, 255), base=(0, 0, 255), sun=(105, 30), scatter=[(220, 2, 2, 420)], street=(12, 2)),
    newyork=dict(at=(40.6900, -74.0165, 25), tree=12, coast=True, level=.15, flat=True, flatroofs=True, sun=(130, 28), cut=[(-829, -2439, 45)], marks=[('liberty', 40.68925, -74.0445, 0, 140), dict(k='freedom', x=-829, z=-2439, up=0, turn=20)]),
    mexico=dict(at=(19.42458, -99.19735, 9), tree=14, flatroofs=True, sun=(114, 33), street=(11, 0), marks=[('standard', 19.42433, -99.19665, 0, 270)]),
    rio=dict(at=(-22.96313, -43.21415, 56), tree=13, near=240., lakes=[(-22.9722, -43.2085, 960), (-22.9660, -43.2080, 620)],  flatroofs=True, sun=(262, 31), trees=9500, scatter=[(260, 2, 3, 420), (500, 0, 4, 520), (26000, 0, 5, 640, .2), (1500, 2, 2, 640, .2)], street=(13, 0), marks=[dict(k='redeemer', x=-949, z=-894, up=654, turn=146)]),
    shanghai=dict(at=(31.18455, 121.48995, 0), tree=9, level=.1, flat=True, flatroofs=True, sun=(105, 28), scatter=[(700, 0, 5, 500)], street=(9, 0), marks=[('pavilion', 31.18638, 121.48987, 0, 180)]),
    tokyo=dict(at=(35.63776, 139.63371, 146), tree=11, level=.6, sun=(251, 28), street=(12, 0), scatter=[(260, 0, 4, 380)]),
    sydney=dict(at=(-33.85077, 150.85437, 36), tree=14, sun=(256, 32), scatter=[(1500, 0, 5, 640), (500, 3, 5, 420)]),
    alula=dict(at=(26.6950, 37.9880, 0), tree=6, base=(0, 0, 255), apron=(0, 0, 255), flatroofs=True, sun=(105, 19), scatter=[(420, 2, 7, 460), (900, 3, 5, 480)], rocks=[(-317, 325, 37, 89), (-527, 33, 11, 20), (-145, -390, 41, 54), (48, 246, 28, 41), (20, -238, 19, 35), (-214, -21, 32, 33), (-136, 149, 10, 18), (231, -60, 41, 73), (528, 133, 28, 57), (514, -150, 33, 80), (-169, -214, 22, 23), (140, -108, 17, 26), (9, -428, 21, 33), (-315, -145, 21, 38), (-166, 49, 32, 30), (-496, 1, 11, 24), (289, 258, 10, 12), (491, -228, 17, 37), (-229, -485, 22, 36), (-72, 462, 14, 30), (-481, -147, 11, 26), (157, -243, 31, 56), (447, 283, 29, 46), (203, 91, 12, 13), (-518, 208, 15, 18), (-31, -367, 24, 35), (-272, 406, 25, 43), (180, -494, 11, 20), (-173, -107, 29, 54), (-346, 323, 14, 24), (400, -294, 20, 35), (-2, -499, 43, 76), (33, 448, 26, 40), (119, 173, 20, 38), (-102, -394, 27, 43), (139, -222, 37, 65), (361, 304, 36, 75), (-396, 237, 22, 46), (343, 67, 36, 74), (517, 146, 32, 62), (27, -373, 19, 39), (112, 472, 32, 71), (338, 239, 35, 79), (401, 291, 40, 83), (-81, -536, 28, 52), (426, -248, 42, 75), (-150, -250, 46, 78), (-60, -330, 58, 96), (70, -300, 40, 70), (170, -230, 52, 88), (250, -90, 44, 74), (280, 60, 50, 82)]),
    ramatuelle=dict(at=(43.2350, 6.6620, 0), tree=9, fir=.5, coast=True, sun=(105, 29), scatter=[(420, 1, 4, 460), (300, 0, 3, 420), (300, 3, 4, 320)]),
    cascais=dict(at=(38.6965, -9.4330, 0), tree=13, fir=.6, coast=True, sun=(105, 28), street=(14, 1)),
    vejer=dict(at=(36.23992, -5.91583, 98), tree=7, base=(0, 90, 165), sun=(203, 30), scatter=[(900, 0, 2, 620), (260, 1, 3, 420), (900, 3, 4, 420)], vines=True),
    barcelona=dict(at=(41.38290, 2.11131, 135), tree=11, flatroofs=True, sun=(240, 29), street=(11, 0), scatter=[(160, 2, 2, 380), (200, 1, 3, 420)]),
    # The first ten. Their own stands and landmarks are built by hand; the survey supplies what lies around them.
    athens=dict(at=(37.879927, 23.963893, 155), tree=6, sun=(204.9, 51.3), drop=[(97, 0, 40)], scatter=[(520, 0, 5, 420), (260, 3, 3, 430), (110, 1, 6, 420)],
        rows=[(-76, -78, -76, 44, 5, 9, 15), (-84, -80, -84, 56, 0, 8, 6), (-97, -80, -97, 66, 1, 11, 15.5), (-58, -88, 60, -88, 0, 8.5, 6.5), (-66, -96, -20, -96, 5, 8, 16.5), (18, -96, 70, -96, 5, 8, 16.5), (-60, -112, 84, -112, 1, 10, 16.5),
              (-78, -84, -62, -98, 1, 6, 15), (68, -84, 86, -76, 1, 7, 15), (74, 76, 96, 62, 1, 7, 14), (-84, 72, -66, 84, 1, 7, 14), (90, -62, 90, 58, 0, 9, 6.5), (99, -60, 99, 60, 5, 10, 13), (-48, 84, -8, 84, 0, 9, 6), (12, 84, 52, 84, 0, 9, 6), (-54, 96, -14, 96, 5, 8, 14), (16, 96, 56, 96, 5, 8, 14), (-60, 112, 64, 112, 1, 11, 15),
              (-68, -82, -68, -70, 3, 2.4, 2), (64, -84, 40, -86, 3, 2.6, 2), (-40, -84, -64, -86, 3, 2.6, 2), (-46, 78, -14, 78, 3, 2.6, 1.8), (16, 78, 46, 78, 3, 2.6, 1.8)]),
    aachen=dict(at=(50.795647, 6.094146, 288), tree=16, sun=(228, 34), drop=[(53, 98, 14)], marks=[dict(k='judges', x=50, z=92, up=0, turn=-20)]),
    calgary=dict(at=(50.8857, -114.09695, 181), tree=9, fir=.6, sun=(250, 27), clear=[36, 26, 30, 26], drop=[(-62, 11, 30), (76, -20, 30), (48, 52, 30), (-5, 92, 14), (20, -100, 14), (-5, -92, 14), (66, -78, 14)],
                 marks=[dict(k='clock', x=0, z=-88, up=0, turn=0)]),
    dublin=dict(at=(53.32567, -6.22949, 114), tree=12, sun=(225, 38)),
    # Piazza di Siena: 60 m up the lawn from its end by the road, the long axis of the lawn, five in the afternoon at the end of May.
    rome=dict(at=(41.9136758, 12.4870202, 130.8), tree=18, fir=.55, sun=(265, 37), own=(-117, -161, 117, 117), trees=5200),
    monaco=dict(at=(43.7343, 7.4217, 172), tree=9, coast=True, flatroofs=True, apron=(255, 0, 0), scatter=[(900, 0, 4, 620, .30), (420, 1, 3, 620, .34), (420, 3, 4, 560, .36)], smooth=16, plateau=[([(-425, -440), (-365, -372), (-300, -326), (-180, -306), (-60, -318), (30, -330), (66, -292), (165, -244), (208, -252), (228, -310), (196, -392), (90, -446), (0, -494), (-100, -486), (-220, -476), (-330, -484)], 55, 26, (-420, -400, 120, -140, 7), (50, -430, 340, -130, 13))], floor=[(-75, -150, 300, 215), (-400, 200, 60, 262), (-420, -235, -60, -186)], clear=[24, 20, 34, 24], sun=(112, 42), marks=[dict(k='moorings', x=0, z=0, up=-1.1), dict(k='rock', x=0, z=0, up=0)]),
    doha=dict(at=(25.30719, 51.43867, 63), tree=6, flatroofs=True, base=(0, 60, 195), apron=(255, 0, 0), clear=[60, 48, 40, 48], sun=(250, 12), marks=[dict(k='shell', x=0, z=0, up=0, turn=0)]),
    london=dict(at=(51.4863, -.1566, 44), tree=13, sun=(190, 50), known=[(-125, -11, 45, 'palace', 19.5, 2), (-134, -162, 40, 'palace', 16, 2)], marks=[dict(k='hospital', x=-160, z=-10, up=0, turn=90), ('battersea', 51.48185, -.14445, 0, 344)]),
)
