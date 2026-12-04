#!/bin/zsh
ROOT=/Users/ahmedabdelaal/Documents/GitHub/islam-museum.worktrees/ga-economy
export OUT=$HOME/Movies/islam-museum/game-walkthroughs/golden-age/ TSX_TSCONFIG_PATH=$ROOT/gaming/tsconfig.json
mkdir -p $OUT
curl -s -o /dev/null http://127.0.0.1:4381/golden-age/ || { cd $ROOT/gaming && (npx tsx --tsconfig tsconfig.json tools/local-host.ts dist/ga-film 4381 &) ; sleep 6; }
cd $ROOT/marketing/golden-age-walkthrough
for L in en; do
  echo "== film $L $(date)"; npx tsx scripts/film.ts $L || echo "FILM FAILED $L"
  echo "== compose $L $(date)"; node scripts/compose.mjs $L && node scripts/describe.mjs $L
  ls -la $OUT; df -h / | tail -1
  rm -rf footage/$L/frames
done
echo "== ALL DONE $(date)"
