#!/usr/bin/env bash
# Deploy an image version to a site (as the deploy user):
#   deploy/deploy.sh nyc-match-staging v0.2.0     # first on staging, check it
#   deploy/deploy.sh nyc-match v0.2.0             # then production
#   deploy/deploy.sh nyc-match ghcr.io/me/odysseystoa:v0.2.0   # a full image reference also works
# Steps: pull → encrypted backup of the running site → start the new version (migrations run on
# start) → wait for /api/health → on failure, go back to the previous image.
# --skip-backup: deploy even when the backup fails (not recommended).
# ODYSSEY_NO_PULL=1: use an image already on this machine (for testing the scripts locally).
set -euo pipefail
. "$(dirname "$0")/lib.sh"

[[ $# -ge 2 ]] || die "usage: deploy.sh <site-id> <tag | image-ref> [--skip-backup]"
require_site "$1"
TARGET=$2
SKIP_BACKUP=${3:-}

PREVIOUS=$(get_env ODYSSEY_IMAGE)
if [[ $TARGET == */* ]]; then
  IMAGE=$TARGET
else
  IMAGE="${PREVIOUS%:*}:$TARGET"
fi
[[ $IMAGE != *OWNER* ]] || die "set ODYSSEY_IMAGE in $SITE_ENV to your registry (ghcr.io/<account>/odysseystoa:...) or pass a full image reference"

if [[ ${ODYSSEY_NO_PULL:-} == 1 ]]; then
  docker image inspect "$IMAGE" >/dev/null || die "image $IMAGE is not on this machine"
else
  say "Pulling $IMAGE"
  docker pull "$IMAGE"
fi

if app_running; then
  if ! backup_now; then
    [[ $SKIP_BACKUP == --skip-backup ]] || die "backup failed, nothing changed. Fix it, or rerun with --skip-backup"
    echo "warning: continuing without a backup" >&2
  fi
fi

say "Starting $IMAGE (previous: $PREVIOUS)"
set_env ODYSSEY_PREVIOUS_IMAGE "$PREVIOUS"
set_env ODYSSEY_IMAGE "$IMAGE"
site_compose up -d --remove-orphans

say "Waiting for the health check"
if wait_healthy; then
  say "Deployed $IMAGE to '$SITE_ID'"
  docker image prune -f >/dev/null
  exit 0
fi

echo "!! '$SITE_ID' is not healthy on $IMAGE. Recent logs:" >&2
site_compose logs --tail 60 app >&2 || true
if [[ $PREVIOUS != "$IMAGE" && $PREVIOUS != *OWNER* ]]; then
  say "Rolling back to $PREVIOUS"
  set_env ODYSSEY_IMAGE "$PREVIOUS"
  site_compose up -d
  if wait_healthy; then
    echo "Rolled back. If the new version changed the database, restore the backup taken above (deploy/restore.sh)." >&2
  else
    echo "Rollback is not healthy either: restore the backup taken above (deploy/restore.sh)." >&2
  fi
fi
exit 1
