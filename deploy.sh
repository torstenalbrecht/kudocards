#!/bin/bash
# deploy.sh – deployt main-Branch auf den Prod-Server
# Verwendung: ./deploy.sh [user@server]
set -e

SERVER=${1:-"dev02"}
REMOTE_DIR="/data/sites/vetilino-light"

echo "🚀 Deploying to $SERVER..."

# 1. Lokal: sicherstellen dass alles gepusht ist
if [[ $(git status --porcelain) ]]; then
  echo "⚠️  Uncommitted changes – bitte erst committen und pushen."
  exit 1
fi

git push origin main

# 2. Server: pullen, bauen, starten
ssh $SERVER "
  set -e
  cd $REMOTE_DIR
  git pull origin main
  docker compose --env-file .env up -d --build
  echo '✓ Deploy fertig'
"
echo "✓ Fertig! https://vetilino.de"
