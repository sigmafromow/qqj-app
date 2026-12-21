#!/usr/bin/env bash
set -euo pipefail

# Move to the repo root regardless of where the script is called from
cd "$(dirname "$0")/.."

SERVICE_NAME="${SERVICE_NAME:-qqj-app}"
DATA_DIR="./data"

# Read custom DATA_DIR from .env if configured
if [ -f .env ]; then
  ENV_DATA_DIR=$(grep -E '^DATA_DIR=' .env | tail -n 1 | cut -d '=' -f2- | tr -d ' "\r' || true)
  if [ -n "$ENV_DATA_DIR" ]; then
    DATA_DIR="$ENV_DATA_DIR"
  fi
fi

echo "Stopping ${SERVICE_NAME}..."
if command -v systemctl >/dev/null 2>&1 && systemctl list-unit-files "${SERVICE_NAME}.service" >/dev/null 2>&1; then
  sudo systemctl stop "${SERVICE_NAME}" || true
else
  echo "systemd service '${SERVICE_NAME}' not found; skipping systemctl stop."
fi

echo "Deleting saved database and uploaded files in ${DATA_DIR}..."
rm -f "${DATA_DIR}/app.db" "${DATA_DIR}/app.db-wal" "${DATA_DIR}/app.db-shm"
rm -rf "${DATA_DIR}/uploads"
mkdir -p "${DATA_DIR}/uploads"

if [ "${1:-}" = "--restart" ]; then
  echo "Restarting ${SERVICE_NAME}..."
  sudo systemctl start "${SERVICE_NAME}"
  echo "Reset complete and ${SERVICE_NAME} restarted."
else
  echo "Reset complete. (${SERVICE_NAME} is stopped — run 'sudo systemctl start ${SERVICE_NAME}' when ready.)"
fi
