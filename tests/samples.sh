#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
results=$(python3 query_lab.py)
printf '%s\n' "$results"
test "$(printf '%s\n' "$results" | grep -c '^70 matches, total 33880,')" -eq 2
counts=$(sh analyze.sh < sample.log)
printf '%s\n' "$counts"
for expected in '5 records | 3 errors | 0 skipped' 'api 1' 'batch 2'; do
  printf '%s\n' "$counts" | grep -Fxq "$expected"
done
printf 'bad row\n' | sh analyze.sh | grep -Fxq '0 records | 0 errors | 1 skipped'
