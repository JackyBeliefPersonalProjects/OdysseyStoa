# Shared helpers for the deploy scripts. Sourced, not run.
# shellcheck shell=bash

ODYSSEY_ROOT=${ODYSSEY_ROOT:-/srv/odysseystoa}
DEPLOY_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

die() { echo "error: $*" >&2; exit 1; }
say() { echo "==> $*"; }

# Select a site: sets SITE_ID, SITE_DIR, SITE_ENV.
use_site() {
  [[ ${1:-} =~ ^[a-z0-9][a-z0-9-]{1,40}$ ]] || die "site id must be lowercase letters, digits and dashes (got '${1:-}')"
  SITE_ID=$1
  SITE_DIR=$ODYSSEY_ROOT/sites/$SITE_ID
  SITE_ENV=$SITE_DIR/.env
  export SITE_ID SITE_DIR
}

require_site() {
  use_site "$1"
  [[ -f $SITE_ENV ]] || die "no site '$SITE_ID' (missing $SITE_ENV); create it with deploy/site-create.sh"
}

get_env() { grep -E "^$1=" "$SITE_ENV" | tail -n1 | cut -d= -f2-; }

# Set KEY=VALUE in the site .env (replace or append), keeping the file's permissions.
set_env() {
  local tmp
  tmp=$(mktemp)
  awk -v k="$1" -v v="$2" 'BEGIN { done = 0 }
    index($0, k "=") == 1 { if (!done) print k "=" v; done = 1; next }
    { print }
    END { if (!done) print k "=" v }' "$SITE_ENV" >"$tmp"
  cat "$tmp" >"$SITE_ENV"
  rm -f "$tmp"
}

site_compose() {
  docker compose -p "$SITE_ID" -f "$DEPLOY_DIR/compose.app.yml" --env-file "$SITE_ENV" "$@"
}

app_running() { [[ -n $(site_compose ps --status running -q app 2>/dev/null) ]]; }

# Call an admin API endpoint from inside the app container, authenticated with OPS_TOKEN.
# Usage: ops_call <path> [node code that builds `init` for fetch]
ops_call() {
  local path=$1 init=${2:-"({ method: 'POST' })"}
  site_compose exec -T app node -e "
    const init = ${init};
    init.headers = { ...(init.headers || {}), authorization: 'Bearer ' + process.env.OPS_TOKEN };
    fetch('http://127.0.0.1:3000${path}', init)
      .then(async (r) => { console.log(await r.text()); process.exit(r.ok ? 0 : 1) })
      .catch((e) => { console.error(e.message); process.exit(1) })"
}

backup_now() {
  say "Taking a backup of '$SITE_ID'"
  ops_call /api/odyssey/backup
}

wait_healthy() {
  local id status
  id=$(site_compose ps -q app)
  [[ -n $id ]] || return 1
  for _ in $(seq 1 40); do
    status=$(docker inspect -f '{{.State.Health.Status}}' "$id" 2>/dev/null || echo missing)
    [[ $status == healthy ]] && return 0
    [[ $status == unhealthy ]] && return 1
    sleep 5
  done
  return 1
}
