#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -x ./dist/linux-unpacked/joplin-panes ]; then
    exec ./dist/linux-unpacked/joplin-panes "$@"
fi
exec ./node_modules/.bin/electron . "$@"
