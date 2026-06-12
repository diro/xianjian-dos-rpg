#!/bin/sh
# 將 parts/ 依序串接成單一 HTML 檔
cd "$(dirname "$0")"
cat parts/01_head.html \
    parts/02_data_battle.js \
    parts/03_data_maps.js \
    parts/03b_data_maps2.js \
    parts/04_data_story.js \
    parts/05_assets.js \
    parts/10_tiles.js \
    parts/10b_sprites.js \
    parts/10c_enemies.js \
    parts/10d_artpatch.js \
    parts/10e_bitmap.js \
    parts/11_audio.js \
    parts/12_engine.js \
    parts/13_battle.js \
    parts/14_boot.js \
    parts/99_tail.html > 仙劍奇俠傳.html
# 語法檢查（純 JS 部分）
cat parts/02_data_battle.js parts/03_data_maps.js parts/03b_data_maps2.js parts/04_data_story.js parts/05_assets.js \
    parts/10_tiles.js parts/10b_sprites.js parts/10c_enemies.js parts/10d_artpatch.js parts/10e_bitmap.js parts/11_audio.js parts/12_engine.js parts/13_battle.js parts/14_boot.js > /tmp/pal_all.js
cp 仙劍奇俠傳.html index.html
node --check /tmp/pal_all.js && echo "BUILD OK -> 仙劍奇俠傳.html ($(wc -c < 仙劍奇俠傳.html | tr -d ' ') bytes)"
