#!/usr/bin/env bash
# Create a site on the server (as the deploy user):
#   deploy/site-create.sh nyc-match example.com --pack matchmaking
#   deploy/site-create.sh nyc-match-staging staging.example.com --pack matchmaking --staging
# Writes sites/<id>/.env with fresh secrets (mode 600) and caddy/sites/<id>.caddy, then reloads Caddy.
# --staging: hidden from search engines, theme preview links on, no www redirect.
# --www: also serve www.<domain> as a redirect to <domain>.
set -euo pipefail
. "$(dirname "$0")/lib.sh"

[[ $# -ge 2 ]] || die "usage: site-create.sh <site-id> <domain> [--pack <id>] [--staging] [--www] [--image <ref>]"
use_site "$1"
DOMAIN=$2
shift 2
PACK=general STAGING=false WWW=false IMAGE=ghcr.io/OWNER/odysseystoa:latest
while [[ $# -gt 0 ]]; do
  case $1 in
    --pack) PACK=$2; shift 2 ;;
    --staging) STAGING=true; shift ;;
    --www) WWW=true; shift ;;
    --image) IMAGE=$2; shift 2 ;;
    *) die "unknown option $1" ;;
  esac
done
[[ $DOMAIN =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || die "domain looks wrong: $DOMAIN"
[[ -e $SITE_ENV ]] && die "$SITE_ENV already exists"

rand() { openssl rand -hex 32; }
PASSPHRASE=$(openssl rand -base64 30 | tr -d '/+=' | cut -c1-36)

install -d -m 700 "$SITE_DIR"
umask 077
cat >"$SITE_ENV" <<EOF
# OdysseyStoa site "$SITE_ID". Secrets: keep this file private (mode 600), never commit or share it.
ODYSSEY_IMAGE=$IMAGE
PUBLIC_URL=https://$DOMAIN
DEFAULT_LOCALE=en
ODYSSEY_PACK=$PACK
SEED_ON_FIRST_START=false
THEME_PREVIEW=$STAGING
INQUIRY_RATE_LIMIT=5
# Admin language for browsers that have not picked one: en, zh, or empty to follow the browser.
ADMIN_DEFAULT_LANGUAGE=

PAYLOAD_SECRET=$(rand)
# Lets deploy.sh / restore.sh call the admin API from inside the container only.
OPS_TOKEN=$(rand)

# Backups (contain personal data, always encrypted). SAVE THE PASSPHRASE IN YOUR PASSWORD MANAGER:
# without it no backup of this site can be opened.
BACKUP_ENABLED=true
BACKUP_INTERVAL_HOURS=24
BACKUP_KEEP=14
BACKUP_PASSPHRASE=$PASSPHRASE
BACKUP_HEARTBEAT_URL=
BACKUP_S3_BUCKET=
BACKUP_S3_REGION=auto
BACKUP_S3_ENDPOINT=
BACKUP_S3_ACCESS_KEY_ID=
BACKUP_S3_SECRET_ACCESS_KEY=
BACKUP_S3_PREFIX=$SITE_ID/

# Cloudflare Turnstile on the inquiry form
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# Email for inquiry notifications
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM_ADDRESS=no-reply@$DOMAIN
SMTP_FROM_NAME=$SITE_ID
EOF
chmod 600 "$SITE_ENV"

CADDY_SITE=$ODYSSEY_ROOT/caddy/sites/$SITE_ID.caddy
{
  echo "# Site \"$SITE_ID\" (written by site-create.sh)"
  echo "$DOMAIN {"
  echo "	import odyssey_site $SITE_ID"
  if [[ $STAGING == true ]]; then
    echo "	header X-Robots-Tag \"noindex, nofollow\""
  fi
  echo "}"
  if [[ $WWW == true ]]; then
    echo ""
    echo "www.$DOMAIN {"
    echo "	import odyssey_tls"
    echo "	redir https://$DOMAIN{uri} permanent"
    echo "}"
  fi
} >"$CADDY_SITE"
chmod 644 "$CADDY_SITE"

if docker compose -p caddy -f "$DEPLOY_DIR/compose.caddy.yml" ps -q caddy | grep -q .; then
  docker compose -p caddy -f "$DEPLOY_DIR/compose.caddy.yml" exec -T caddy caddy reload --config /etc/caddy/Caddyfile
fi

cat <<EOF

Created site '$SITE_ID' for https://$DOMAIN
  settings: $SITE_ENV
  caddy:    $CADDY_SITE

Now:
  1. Copy BACKUP_PASSPHRASE from $SITE_ENV into your password manager.
  2. Fill in BACKUP_S3_*, BACKUP_HEARTBEAT_URL, TURNSTILE_* and SMTP_* in $SITE_ENV.
  3. deploy/deploy.sh $SITE_ID <image tag, e.g. v0.2.0>
  4. Open https://$DOMAIN/admin and create the admin account (the first account is the admin).
EOF
