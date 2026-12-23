# Light across the ridges

Follow the line of the hills behind the flags. A sun-facing shoulder picks up the warm colour of the key light. The gully beside it receives cooler sky light. Haze increases towards the valley floor and the distant ranges. The texture combines broad folds, channels, ledges and patches of scrub, so some relief survives when the renderer filters out fine grain.

These WebGL 2 views isolate the sky and three ranges. Compare each row at the same angle. The silhouettes are unchanged.

| Venue | 0.10.225 | 0.10.226 |
| --- | --- | --- |
| Athens | ![Athens before](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/0-old.jpg) | ![Athens after](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/0-final.jpg) |
| Monaco | ![Monaco before](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/6-old.jpg) | ![Monaco after](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/6-final.jpg) |
| Calgary | ![Calgary before](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/2-old.jpg) | ![Calgary after](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/2-final.jpg) |

[View the Monaco approach](https://github.com/shahroodazerov-stack/equestrian-horse-jump/blob/dcd3c3d6efbf4073ba1cdd0c196a1cc77f63ac9c/evidence/circuit/ridge-226/approach.jpg) for the relative scale at riding height. Little of the range is visible over the stands from this angle. Review it from the open sides and on a longer pan. These hills remain static and the terrain is an artistic interpretation.

## Verification

Run the following from the repository root.

```sh
node_modules/.bin/tsx tests/weather.ts
node_modules/.bin/tsx tests/ridge-view.ts
node_modules/.bin/tsx tests/sky-probe.ts
```

The texture test checks both seams and verifies that the texture still varies over larger distances. The visibility test checks 42 camera and detail combinations. The probe test checks the environment lighting used outside the arena.
