#!/usr/bin/env bash
set -euo pipefail
for duo in 'haurrak kids vaccine' 'hezurrak trauma xray' 'bihotza heart ecg' 'kirurgia surgery recovery';do
 read -r zone l r <<< "$duo"
 magick "dist/art/$zone.webp" -crop 810x512+656+508 +repage -resize 540x -quality 91 "dist/art/mini-$l.webp"
 magick "dist/art/$zone.webp" -crop 810x512+1392+364 +repage -resize 540x -quality 91 "dist/art/mini-$r.webp"
done

for v in 'odola blood 1392 364' 'familia family 656 508' 'etxean home 1392 364' 'etxean hospitalHome 656 508' 'zerbitzuak kitchen 656 508' 'zerbitzuak linen 1392 364';do
 read -r zone id x y <<< "$v"
 magick "dist/art/$zone.webp" -crop "810x512+${x}+${y}" +repage -resize 540x -quality 91 "dist/art/mini-$id.webp"
done
magick dist/art/atarian.webp dist/art/autoa.webp -geometry +817+650 -composite -crop 1180x660+785+382 +repage -resize 540x -quality 92 dist/art/mini-bay.webp
