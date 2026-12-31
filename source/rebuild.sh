#!/usr/bin/env bash
set -euo pipefail
mkdir -p /tmp/osarender
node --input-type=module -e 'import {cast,model} from "./dist/actors.mjs";import fs from "node:fs";fs.writeFileSync("/tmp/osarender/actors.json",JSON.stringify(cast.map((_,i)=>model(i))))'
blender --background --python-exit-code 1 --python source/ospitalea.py
blender --background --python-exit-code 1 --python source/ospitalea.py -- faces
for i in {0..29}; do
  magick "/tmp/osarender/hero$i.png" -resize 294x294 -quality 91 "dist/art/p$i.webp"
done
node source/assets.cjs
for room in zentroa kontsultak arreta solairua larrialdiak haurrak hezurrak bihotza kirurgia auzoa odola familia atarian autoa etxean zerbitzuak; do
  mkdir -p "/tmp/osarender$room"
  blender --background --python-exit-code 1 --python source/ospitalea.py -- "$room"
  node source/assets.cjs "$room"
done
bash source/thumbnails.sh
bash source/render-wings.sh behea auzoan lehena bigarrena hirugarrena auzob auzoc
node source/verify.mjs
node source/verify-visits.mjs

node source/verify-stroll.mjs
node source/verify-language.mjs
bash source/render-modules.sh parkea odola haurrak familia arreta larrialdiak igogailua hezurrak kontsultak bihotza zerbitzuak solairua kirurgia farmazia errehab hizkuntza ama ahoa gizartea lorategia tx sa out oz{1..15}
node source/verify-zentroak.mjs
