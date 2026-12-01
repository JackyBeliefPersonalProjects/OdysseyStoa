#!/usr/bin/env bash
# Restore a site from an encrypted backup file (as the deploy user):
#   deploy/restore.sh nyc-match ~/backups/nyc-match/backup-2026-12-01T03-00-00-000Z.ostoa.enc
#   deploy/restore.sh nyc-match-staging ./prod-backup.ostoa.enc --ask-passphrase   # monthly restore drill
# Get the file from the server (deploy/backup.sh --list), from R2 (Cloudflare dashboard, or
# rclone with a READ key on your own computer; the server's key can only write), or your offline copy.
#
# Replaces ALL content, media and inquiries of the site. User accounts are kept.
# A safety backup of the current state is taken first.
# --ask-passphrase: the backup was made by another site (e.g. production → staging, or the old
# server when moving); you are asked for that site's BACKUP_PASSPHRASE.
set -euo pipefail
. "$(dirname "$0")/lib.sh"

[[ $# -ge 2 ]] || die "usage: restore.sh <site-id> <backup-file> [--ask-passphrase]"
require_site "$1"
FILE=$2
[[ -f $FILE ]] || die "no such file: $FILE"
app_running || die "'$SITE_ID' is not running; deploy it first (deploy/deploy.sh)"

PASSFILE=""
if [[ ${3:-} == --ask-passphrase ]]; then
  read -r -s -p "BACKUP_PASSPHRASE of the site that made this backup: " PASS
  echo
  PASSFILE=$(mktemp)
  chmod 600 "$PASSFILE"
  printf '%s' "$PASS" >"$PASSFILE"
  unset PASS
fi
cleanup() { [[ -n $PASSFILE ]] && rm -f "$PASSFILE"; site_compose exec -T app rm -f /tmp/restore.ostoa /tmp/restore.pass >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "This REPLACES all content of '$SITE_ID' ($(get_env PUBLIC_URL)) with $(basename "$FILE")."
read -r -p "Type the site id to continue: " CONFIRM
[[ $CONFIRM == "$SITE_ID" ]] || die "cancelled"

backup_now || die "safety backup failed; nothing changed"

say "Restoring $(basename "$FILE")"
# Streamed in through the app's own user, so the files are readable by it and by no one else.
site_compose exec -T app sh -c 'umask 077; cat > /tmp/restore.ostoa' <"$FILE"
if [[ -n $PASSFILE ]]; then
  site_compose exec -T app sh -c 'umask 077; cat > /tmp/restore.pass' <"$PASSFILE"
fi

ops_call /api/odyssey/import "(() => {
  const fs = require('fs');
  const passphrase = fs.existsSync('/tmp/restore.pass') ? fs.readFileSync('/tmp/restore.pass', 'utf8') : (process.env.BACKUP_PASSPHRASE || '');
  const form = new FormData();
  form.set('file', new Blob([fs.readFileSync('/tmp/restore.ostoa')]), 'restore.ostoa');
  form.set('passphrase', passphrase);
  form.set('replace', '1');
  form.set('private', '1');
  return { method: 'POST', body: form };
})()"

say "Restored '$SITE_ID'. Check the site, then the admin (accounts were kept)."
