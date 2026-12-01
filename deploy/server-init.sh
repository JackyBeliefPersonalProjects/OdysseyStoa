#!/usr/bin/env bash
# Prepare a fresh Ubuntu 24.04 server for OdysseyStoa. Run once, as root:
#   scp -r deploy root@SERVER:/root/ && ssh root@SERVER 'ADMIN_SSH_IP=203.0.113.5 bash /root/deploy/server-init.sh'
# ADMIN_SSH_IP (optional): only this IP may use SSH. Leave it out if your IP changes (then use
# the Hetzner Cloud Firewall or Tailscale to limit SSH instead).
#
# What it does: system updates and automatic security updates, Docker from Docker's own apt
# repository, a `deploy` user that logs in with your SSH key, no root or password logins,
# a host firewall for SSH, and the /srv/odysseystoa folders.
#
# Ports 80/443: Docker's published ports bypass ufw, so restrict them to Cloudflare's IP ranges
# in the Hetzner Cloud Firewall (outside the server). See docs/OPERATIONS.md.
set -euo pipefail

[[ $EUID -eq 0 ]] || { echo "Run as root." >&2; exit 1; }
. /etc/os-release
[[ ${ID:-} == ubuntu ]] || echo "warning: tested on Ubuntu 24.04, this is ${PRETTY_NAME:-unknown}" >&2

# Refuse to lock you out: the deploy user needs your key before root login is turned off.
[[ -s /root/.ssh/authorized_keys ]] || { echo "No SSH key in /root/.ssh/authorized_keys; add yours first." >&2; exit 1; }

ROOT=/srv/odysseystoa
SRC=$(cd "$(dirname "$0")" && pwd)

echo "==> Updating the system"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get -y -q upgrade
apt-get -y -q install ca-certificates curl gnupg ufw unattended-upgrades openssl

echo "==> Automatic security updates"
cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF

echo "==> Docker"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get -y -q install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
mkdir -p /etc/docker
cat >/etc/docker/daemon.json <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "5" },
  "live-restore": true,
  "no-new-privileges": true
}
EOF
systemctl restart docker

echo "==> deploy user"
id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys

echo "==> SSH: keys only, no root login"
cat >/etc/ssh/sshd_config.d/99-odysseystoa.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
X11Forwarding no
MaxAuthTries 3
EOF
sshd -t
systemctl reload ssh

echo "==> Host firewall (SSH only)"
ufw default deny incoming
ufw default allow outgoing
if [[ -n ${ADMIN_SSH_IP:-} ]]; then
  ufw allow from "$ADMIN_SSH_IP" to any port 22 proto tcp
else
  ufw allow 22/tcp
fi
ufw --force enable

echo "==> Folders and shared network"
install -d -m 750 -o deploy -g deploy "$ROOT" "$ROOT/sites" "$ROOT/caddy" "$ROOT/caddy/sites"
install -d -m 750 -o deploy -g deploy "$ROOT/caddy/certs"
if [[ $SRC != "$ROOT/deploy" ]]; then
  rm -rf "$ROOT/deploy"
  cp -r "$SRC" "$ROOT/deploy"
  chown -R deploy:deploy "$ROOT/deploy"
fi
chmod +x "$ROOT"/deploy/*.sh
docker network inspect odysseystoa-web >/dev/null 2>&1 || docker network create odysseystoa-web >/dev/null

cat <<EOF

Done. Before closing this session, check in a NEW terminal that this works:
  ssh deploy@<server-ip>

Next (as deploy):
  1. Put the Cloudflare Origin Certificate in $ROOT/caddy/certs/origin.pem and origin-key.pem (chmod 640)
  2. cd $ROOT && docker compose -p caddy -f deploy/compose.caddy.yml up -d
  3. deploy/site-create.sh <site-id> <domain> --pack matchmaking
EOF
