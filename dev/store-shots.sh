#!/bin/bash
# Builds the itch.io store images into dev/out/itch: cover (630x500) and gameplay screenshots (1280x640).
set -e
cd "$(dirname "$0")/.."
mkdir -p dev/out/itch
C="google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --allow-file-access-from-files"
S="file://$PWD/dev/shot.html"
$C --window-size=630,500 --virtual-time-budget=1500 --screenshot=dev/out/itch/cover.png dev/cover.html 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=3000 --screenshot=dev/out/itch/1-title.png index.html 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=9000 --screenshot=dev/out/itch/2-prologue.png "$S?pro=2" 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=12000 --screenshot=dev/out/itch/3-hall.png "$S?scene=hall&talk=maud" 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=12000 --screenshot=dev/out/itch/4-tavern.png "$S?scene=tavern&talk=hild" 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=12000 --screenshot=dev/out/itch/5-moonpool.png "$S?scene=moonpool&talk=lady" 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=6000 --screenshot=dev/out/itch/6-duel.png "$S?scene=tower&talk=fight" 2>/dev/null
$C --window-size=1280,640 --virtual-time-budget=4000 --screenshot=dev/out/itch/7-village.png "$S?scene=village" 2>/dev/null
ls -la dev/out/itch
