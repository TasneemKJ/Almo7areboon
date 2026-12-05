#!/bin/sh
# App Store preview draft (iPhone, Arabic): a first fight. Run from the repo root after npm run build.
# The track is silent (web sound is not captured). Upload is the owner's (A1).
set -e
T=$(mktemp -d); STUDIO=../..
npx vite preview --host 127.0.0.1 --port 4433 --strictPort >/dev/null 2>&1 & P=$!; trap 'kill $P' EXIT; sleep 3
cat > $T/c.json <<'JSON'
{"url":"http://127.0.0.1:4433/","store":true,"seconds":20,"out":"ios/store/preview/iphone-ar",
 "start":"s:[data-command=enter-world],2000",
 "loop":"s:.unit-card,900"}
JSON
node $STUDIO/tools/record-clip.mjs $T/c.json
rm -rf ios/store/preview/*-frames ios/store/preview/*.txt ios/store/preview/*-last.png
