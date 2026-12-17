#!/usr/bin/env bash
# Run a memory-hungry command on a GitHub runner without letting it starve the runner itself.
# Pagefind reads a whole language into memory; runners have been lost at that point ("lost
# communication with the server"). The command gets a cgroup that is throttled and pushed to swap
# before it reaches the last 3 GB of memory, and a lower CPU share, so the runner's own agent keeps
# answering. Where that cannot be set up, the command runs as before.
#   bash scripts/ci/guarded.sh <command> [arguments...]
set -euo pipefail
total=$(awk '/^MemTotal/ {print int($2 / 1024)}' /proc/meminfo)
caps=(-p "MemoryHigh=$((total - 3072))M" -p CPUWeight=50)
for pid in $(pgrep -f 'Runner\.(Listener|Worker)' || true); do
  echo -900 | sudo -n tee "/proc/$pid/oom_score_adj" > /dev/null 2>&1 || true
done
if sudo -n systemd-run --scope --quiet "${caps[@]}" true 2> /dev/null; then
  echo "guarded: memory throttled from $((total - 3072)) MB of $total MB, half CPU weight"
  exec sudo -n -E systemd-run --scope --quiet --uid="$(id -u)" --gid="$(id -g)" "${caps[@]}" -- env "PATH=$PATH" "HOME=$HOME" nice -n 5 "$@"
fi
echo "::warning::guarded.sh could not set a memory limit here; running without one"
exec nice -n 5 "$@"
