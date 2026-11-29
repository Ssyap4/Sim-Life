#!/usr/bin/env bash
# Run only during an explicitly approved maintenance window, as root.
# Do not stop or restart a running game automatically.
set -euo pipefail
umask 077
instance="${1:-}"
case "$instance" in production|preview) ;; *) echo "Usage: $0 production|preview" >&2; exit 2;; esac
unit="simourhome@$instance.service"
[[ "$(systemctl show "$unit" -p LoadState --value)" == loaded ]] || { echo "Unknown service" >&2; exit 1; }
state="$(systemctl show "$unit" -p ActiveState --value)"
[[ "$state" == inactive || "$state" == failed ]] || { echo "Stop service in an approved maintenance window first" >&2; exit 1; }
data="/var/lib/simourhome/$instance"
[[ -d "$data" && -f "$data/household.json" && -f "$data/access.json" ]] || { echo "Missing household data" >&2; exit 1; }
dest="/var/backups/simourhome/$instance"
install -d -m 0700 "$dest"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
file="$dest/$instance-$stamp.tar.gz"
[[ ! -e "$file" && ! -e "$file.sha256" ]] || { echo "Backup exists" >&2; exit 1; }
tmp="$(mktemp "$dest/.backup.XXXXXXXX")"
trap 'rm -f -- "$tmp"' EXIT
tar -C /var/lib/simourhome -czf "$tmp" "$instance"
tar -tzf "$tmp" >/dev/null
# Confirm service stayed inactive. Operator must also prevent concurrent starts.
[[ "$(systemctl show "$unit" -p ActiveState --value)" == "$state" ]] || { echo "Service state changed; discard backup" >&2; exit 1; }
mv -T -- "$tmp" "$file"
(cd "$dest"; sha256sum "$(basename "$file")" > "$(basename "$file").sha256"; sha256sum -c "$(basename "$file").sha256")
echo "Backup verified: $file"
