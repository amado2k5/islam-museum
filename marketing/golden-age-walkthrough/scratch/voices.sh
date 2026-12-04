#!/bin/zsh
cd /Users/ahmedabdelaal/Documents/GitHub/islam-museum.worktrees/ga-economy/marketing/golden-age-walkthrough
echo "== en $(date)"; /Users/ahmedabdelaal/Documents/GitHub/islam-museum/.claude/worktrees/game-walkthrough-films-6d1865/marketing/game-walkthrough/.venv-kokoro/bin/python scripts/voice_en.py
echo "== ar $(date)"; REF=voice/ref/cv-ar-19321386.wav REF_TEXT="كل الخيول حيوانات، لكن ليس كل الحيوانات خيول." /Users/ahmedabdelaal/Documents/GitHub/islam-museum/.claude/worktrees/islam-museum-walkthrough-videos-006077/marketing/place-walkthrough/.venv-voice/bin/python scripts/voice_ar.py
echo "== pick $(date)"; uv run --no-project --with mlx-whisper python scripts/voice_pick.py ar
uv run --no-project --with mlx-whisper python scripts/voice_pick.py en
echo "== done $(date)"
