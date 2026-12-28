#!/bin/sh
# Puts the website and the games together in one folder. The games stay in their own folders of this repository.
set -e
rm -rf dist
cp -r public dist
cp -r ../public dist/europoor-simulator
cp -r ../corporate/public dist/corporate-simulator
cp -r ../neoborbonico/public dist/Neoborboni
cp -r ../calculator/public dist/europoor-calculator
# Every update gives the game scripts a new address, so no browser mixes old and new files
v=$(printf %s "${CF_PAGES_COMMIT_SHA:-local}" | cut -c1-8)
for g in europoor-simulator corporate-simulator Neoborboni europoor-calculator; do sed -i "s#src=\"js/\([a-z]*\)\.js\"#src=\"js/\1.js?v=$v\"#g" "dist/$g/index.html"; done
