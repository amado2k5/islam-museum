#!/bin/zsh
ROOT=/Users/ahmedabdelaal/Documents/GitHub/islam-museum.worktrees/ga-economy
export OUT=$HOME/Movies/islam-museum/game-walkthroughs/golden-age/ TSX_TSCONFIG_PATH=$ROOT/gaming/tsconfig.json
curl -s -o /dev/null http://127.0.0.1:4381/golden-age/ || { cd $ROOT/gaming && (npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/ga-film 4381 &) ; sleep 6; }
cd $ROOT/marketing/golden-age-walkthrough
rm -rf footage/ar/frames
npx tsx scripts/film.ts ar || echo "FILM FAILED"
node scripts/compose.mjs ar && node scripts/describe.mjs ar
echo "== ALL DONE $(date)"
