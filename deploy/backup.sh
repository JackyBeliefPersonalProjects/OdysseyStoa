#!/usr/bin/env bash
# Backups of a site (as the deploy user):
#   deploy/backup.sh nyc-match           take an encrypted backup now (also uploaded to R2 if configured)
#   deploy/backup.sh nyc-match --list    list the backups kept on the server
#   deploy/backup.sh nyc-match --fetch   copy the newest backup to ~/backups/<site-id>/ for download:
#     scp deploy@SERVER:backups/nyc-match/<file> .     (the monthly offline copy)
set -euo pipefail
. "$(dirname "$0")/lib.sh"

[[ $# -ge 1 ]] || die "usage: backup.sh <site-id> [--list | --fetch]"
require_site "$1"
app_running || die "'$SITE_ID' is not running"

case ${2:-} in
  "")
    backup_now
    ;;
  --list)
    site_compose exec -T app sh -c 'ls -lh /app/data/backups 2>/dev/null || echo "no backups yet"'
    ;;
  --fetch)
    latest=$(site_compose exec -T app sh -c 'ls -1 /app/data/backups 2>/dev/null | grep "^backup-" | sort | tail -n1' | tr -d '\r')
    [[ -n $latest ]] || die "no backups yet"
    mkdir -p "$HOME/backups/$SITE_ID"
    chmod 700 "$HOME/backups" "$HOME/backups/$SITE_ID"
    site_compose cp "app:/app/data/backups/$latest" "$HOME/backups/$SITE_ID/$latest"
    echo "$HOME/backups/$SITE_ID/$latest"
    ;;
  *) die "unknown option $2" ;;
esac
