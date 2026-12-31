#!/usr/bin/env bash
set -euo pipefail
mkdir -p /tmp/osa-modules dist/art/eraikinak
node --input-type=module -e "import {campuses,outpatient} from './dist/zentroak.mjs';console.log(JSON.stringify([...campuses,outpatient]))" >/tmp/osa-modules/zentroak.json
for k in "$@"; do
  blender -b --python-exit-code 1 --python source/modules.py -- "$k" >"/tmp/osa-modules/$k.log" 2>&1 || { tail -18 "/tmp/osa-modules/$k.log";exit 1; }
  node source/pack.cjs "$k"
  echo "Rendered $k"
done
