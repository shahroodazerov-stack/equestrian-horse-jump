#!/bin/bash
# Writes the table in JOINED-GAME.md anew: which commit of every part is inside, and what is not in yet.
#   git fetch origin && bash tools/joined.sh
set -euo pipefail
cd "$(dirname "$0")/.."
row(){
 local what=$1 pr=$2 branch=claude/project-thread-$3 c missing
 for c in $(git rev-list --first-parent -n 400 "origin/$branch");do git merge-base --is-ancestor "$c" HEAD&&break;done
 missing=$(git rev-list --no-merges --count "HEAD..origin/$branch")
 echo "| $what | [$pr](https://github.com/shahroodazerov-stack/equestrian-horse-jump/pull/$pr) | [\`$branch\`](https://github.com/shahroodazerov-stack/equestrian-horse-jump/tree/$branch) | $(git log -1 --format='%h, %cd' --abbrev=9 --date=format:'%d %b %H:%M' "$c") | $([ "$missing" = 0 ]&&echo nothing||echo "$missing newer") |"
}
table(){
 echo "Written $(TZ=UTC date '+%d %B %Y, %H:%M') UTC. Times are UTC."
 local head="| Part | Pull request | Branch | Newest commit in the joined game | Not in it yet |
| --- | --- | --- | --- | --- |"
 echo;echo "### Engine and riding";echo;echo "$head"
 row "Core: memory, several processor cores, tools" 221 vwwo9h
 row "Renderer: detail, light, shadows" 218 ib0qio
 row "Collision, fences, falls of the poles" 219 itoqcs
 row "Animation: tail, mane, cloth, muscle, people" 220 4dkwjn
 row "Loading, streaming, finished shaders" 222 ffz3xp
 row "Physics of horse and rider" 224 fg2sja
 row "Riding: what you feel under you" 231 da96y8
 echo;echo "### Arenas";echo;echo "$head"
 row "Paris and the halls. This branch also joins the arenas" 233 wj3f1y
 row "Rome and the historic arenas" 223 mgaf52
 row "New York and the Americas" 226 gc3sp6
 row "Aachen and the classic grass arenas" 234 2ggr26
 row "Monaco and the seaside, through 233" 233 fcyoao
 row "Tokyo, Shanghai, Sydney and the desert, through 233" 233 l9akd0
}
new=$(table) python3 - <<'P'
import os,re
p='JOINED-GAME.md';s=open(p).read()
open(p,'w').write(re.sub(r'(<!-- table -->\n).*?(\n<!-- end -->)',lambda m:m[1]+os.environ['new']+m[2],s,flags=re.S))
P
