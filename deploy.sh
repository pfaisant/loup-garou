#!/bin/sh
# Deploy the game to the folder served as lg.pfa87.cc.
# Run on the Mac mini from the repo root: ./deploy.sh
set -eu

cd "$(dirname "$0")"
DEST="${LG_DEST:-$HOME/Dev/AiConglomerate/dashboard/lougarou}"

if [ ! -d "$DEST" ]; then
  echo "deploy: destination $DEST does not exist" >&2
  exit 1
fi

NODE="$(command -v node || echo /opt/homebrew/bin/node)"
"$NODE" check.mjs

rsync -a --delete \
  --exclude '.git' \
  --exclude 'README.md' \
  --exclude 'check.mjs' \
  --exclude 'deploy.sh' \
  ./ "$DEST/"

echo "deploy: synced to $DEST"
