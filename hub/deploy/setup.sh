#!/usr/bin/env bash
# Runs on the VM (Ubuntu, Oracle Cloud or any other). Safe to run again on every deploy.
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v docker >/dev/null; then
  echo "› installing Docker"
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER" || true
fi

# Oracle's Ubuntu images block everything but SSH in iptables, even when the security list allows 80/443.
if sudo iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null; then :; else
  echo "› opening ports 80 and 443"
  sudo iptables -I INPUT 5 -p tcp --dport 80 -j ACCEPT
  sudo iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT
  sudo iptables -I INPUT 5 -p udp --dport 443 -j ACCEPT
  if command -v netfilter-persistent >/dev/null; then sudo netfilter-persistent save; fi
fi

echo "› starting hub + site"
# --force-recreate: a changed hub.env or site folder only reaches running containers when they restart.
# Compose reads .env next to docker-compose.yml, so later "docker compose ps/logs" know the domain too.
echo "WEBX_DOMAIN=$(cat domain)" > .env
sudo docker compose up -d --build --remove-orphans --force-recreate
sudo docker compose ps
