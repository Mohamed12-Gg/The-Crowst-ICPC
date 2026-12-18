#!/usr/bin/env bash
# One-shot deploy for a fresh Debian/Ubuntu VPS (root).
# Usage: scp crowst-backend.tar.gz root@SERVER:/root/ && ssh root@SERVER 'bash /root/deploy.sh'
set -euo pipefail

APP_DIR=/opt/crowst
PORT=${PORT:-3000}

echo "==> node 22"
if ! command -v node >/dev/null || [ "$(node -v | cut -c2-3)" -lt 22 ]; then
  apt-get update -y
  apt-get install -y curl ca-certificates
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node -v

echo "==> pm2"
command -v pm2 >/dev/null || npm install -g pm2

echo "==> code"
mkdir -p "$APP_DIR"
if [ -f /root/crowst-backend.tar.gz ]; then
  tar xzf /root/crowst-backend.tar.gz -C "$APP_DIR" --strip-components=1
elif [ -f ./crowst-backend.tar.gz ]; then
  tar xzf ./crowst-backend.tar.gz -C "$APP_DIR" --strip-components=1
else
  echo "put crowst-backend.tar.gz next to this script or in /root"; exit 1
fi
cd "$APP_DIR"

echo "==> deps"
npm install --omit=dev --no-audit --no-fund

echo "==> env"
if [ ! -f "$APP_DIR/.env" ]; then
  cat > "$APP_DIR/.env" <<ENV
JWT_SECRET=$(head -c 32 /dev/urandom | base64 | tr -d '\n')
PORT=$PORT
NODE_ENV=production
ENV
  chmod 600 "$APP_DIR/.env"
fi
set -a; . "$APP_DIR/.env"; set +a

echo "==> seed (demo data, change the passwords after)"
node src/seed.js "${DEMO_HANDLE:-tourist}" || echo "seed skipped"

echo "==> run"
pm2 delete crowst >/dev/null 2>&1 || true
pm2 start src/server.js --name crowst --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || true

echo
echo "up on http://$(curl -s -m 5 ifconfig.me || echo SERVER_IP):$PORT"
echo "logs: pm2 logs crowst"
echo "to put nginx and HTTPS in front: apt install -y nginx certbot python3-certbot-nginx"
