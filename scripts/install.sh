#!/usr/bin/env sh
# OdysseyStoa one-click install. Usage: ./scripts/install.sh [--postgres]
set -eu
cd "$(dirname "$0")/.."

command -v docker >/dev/null 2>&1 || { echo "Docker is required: https://docs.docker.com/get-docker/"; exit 1; }

rand() { (openssl rand -hex 32 2>/dev/null) || (head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'); }

if [ ! -f .env ]; then
  cp .env.example .env
  sed -i.bak "s/^PAYLOAD_SECRET=.*/PAYLOAD_SECRET=$(rand)/" .env && rm -f .env.bak
  # Inside Docker the database path is fixed by docker-compose.yml.
  sed -i.bak "/^DATABASE_URL=/d; /^MEDIA_DIR=/d" .env && rm -f .env.bak
  echo "Created .env with a fresh PAYLOAD_SECRET."
fi

FILES="-f docker-compose.yml"
if [ "${1:-}" = "--postgres" ]; then
  grep -q '^POSTGRES_PASSWORD=' .env || echo "POSTGRES_PASSWORD=$(rand)" >> .env
  FILES="$FILES -f docker-compose.postgres.yml"
fi

# shellcheck disable=SC2086
docker compose $FILES up -d --build

PORT=$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2); PORT=${PORT:-3000}
echo ""
echo "OdysseyStoa is starting on http://localhost:$PORT"
echo "Create your admin account at http://localhost:$PORT/admin"
