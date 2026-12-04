#!/bin/zsh
ROOT=/Users/ahmedabdelaal/Documents/GitHub/islam-museum.worktrees/ga-economy
pkill -f "local-host.ts dist/ga-film" ; sleep 1
cd $ROOT/gaming && npm run build:release -- --models-base ../media/models/ --out dist/ga-film 2>&1 | tail -1
rm -rf $ROOT/marketing/golden-age-walkthrough/footage/en/frames
$ROOT/marketing/golden-age-walkthrough/scratch/run-films.sh
