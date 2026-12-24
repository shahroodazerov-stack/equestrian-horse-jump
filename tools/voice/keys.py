"""The name of a recording: who says it and what, as web/show/voice/shelf.ts counts it."""
def key(voice,text):
    h=0x811c9dc5
    for b in (voice[0]+text).encode('utf-16-le'):h=((h^b)*0x01000193)&0xffffffff
    return f'{h:08x}'
