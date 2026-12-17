#!/usr/bin/env bash
# Run a memory-hungry command on a GitHub runner without letting it starve the runner itself.
# Pagefind reads a whole language into memory; runners have been lost at that point ("lost
# communication with the server"). The command gets a cgroup that is throttled and pushed to swap
# before it reaches the last 3 GB of memory, and a lower CPU share, so the runner's own agent keeps
# answering. Where that cannot be set up, the command runs as before.
#   bash scripts/ci/guarded.sh <command> [arguments...]
set -euo pipefail
total=$(awk '/^MemTotal/ {print int($2 / 1024)}' /proc/meminfo)
high=$((total - 3072))
for pid in $(pgrep -f 'Runner\.(Listener|Worker)' || true); do
  echo -900 | sudo -n tee "/proc/$pid/oom_score_adj" > /dev/null 2>&1 || true
done
# This shell moves into a group of its own and the command inherits it: the user and the environment stay as they are.
group=/sys/fs/cgroup/guarded-$$
if sudo -n mkdir "$group" 2> /dev/null \
  && echo "${high}M" | sudo -n tee "$group/memory.high" > /dev/null 2>&1 \
  && echo $$ | sudo -n tee "$group/cgroup.procs" > /dev/null 2>&1; then
  echo 50 | sudo -n tee "$group/cpu.weight" > /dev/null 2>&1 || true
  echo "guarded: memory throttled from $high MB of $total MB"
else
  echo "::warning::guarded.sh could not set a memory limit here; running without one"
fi
exec nice -n 5 "$@"
