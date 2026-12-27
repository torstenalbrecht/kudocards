#!/bin/bash
# deploy.sh – deploys the main branch to the prod server
# Usage: ./deploy.sh [user@server]
set -e

SERVER=${1:-"dev"}
REMOTE_DIR="/data/sites/kudocards"

echo "🚀 Deploying to $SERVER..."

# 1. Locally: make sure that everything is pushed
if [[ $(git status --porcelain) ]]; then
  echo "⚠️  Uncommitted changes – please commit and push first."
  exit 1
fi

git push origin main

# 2. Server: pull, build, start
ssh $SERVER "
  set -e
  cd $REMOTE_DIR
  git pull origin main
  docker compose --env-file .env up -d --build
  echo '✓ Deploy done'
"
echo "✓ Done! https://kudocardsfrom.me"
