#!/bin/sh
# Read synthetic application logs via stdin. Format: timestamp LEVEL service message
awk '
$2 ~ /^(INFO|WARN|ERROR)$/ && NF >= 4 {
  total++
  if ($2 == "ERROR") {errors++; count[$3]++}
  next
}
{skipped++}
END {
  printf "%d records | %d errors | %d skipped\n", total, errors, skipped
  for (service in count) print service, count[service]
}'
