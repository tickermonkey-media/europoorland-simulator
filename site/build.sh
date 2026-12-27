#!/bin/sh
# Puts the website and the games together in one folder. The games stay in their own folders of this repository.
set -e
rm -rf dist
cp -r public dist
cp -r ../public dist/europoor-simulator
cp -r ../corporate/public dist/corporate-simulator
