#!/usr/bin/env bash
set -euo pipefail
for zone in "$@"; do
 mkdir -p "/tmp/osarender$zone"
 blender -b --python-exit-code 1 --python source/wings.py -- "$zone" >"/tmp/osarender$zone/log" 2>&1 || { tail -14 "/tmp/osarender$zone/log";exit 1; }
 node source/assets.cjs "$zone"
 echo "Rendered $zone"
done
