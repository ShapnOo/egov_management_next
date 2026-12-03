#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}==================================================${NC}"
echo -e "${BLUE}  CRIPTON e-Governance Management System (Dev)    ${NC}"
echo -e "${BLUE}==================================================${NC}"

# Clean up any leftover dev processes on 5001 / 3000
for PORT in 5001 3000; do
  PIDS=$(lsof -ti :$PORT 2>/dev/null || true)
  if [ -n "$PIDS" ]; then
    echo -e "${YELLOW}[INFO] Stopping existing process on port $PORT...${NC}"
    kill $PIDS 2>/dev/null || true
    sleep 1
  fi
done

cleanup() {
  echo -e "\n${YELLOW}[INFO] Shutting down Backend & Frontend...${NC}"
  kill $(jobs -p) 2>/dev/null || true
  wait 2>/dev/null || true
  echo -e "${GREEN}[OK] Stopped cleanly.${NC}"
  exit 0
}

trap cleanup SIGINT SIGTERM

echo -e "${GREEN}[API] Starting Express Backend on http://localhost:5001${NC}"
(cd "$BACKEND_DIR" && npm run dev 2>&1 | while IFS= read -r line; do echo "[API] $line"; done) &

echo -e "${BLUE}[WEB] Starting Next.js Frontend on http://localhost:3000${NC}"
if [ -f "$FRONTEND_DIR/.next/BUILD_ID" ]; then
  echo -e "${YELLOW}[INFO] Clearing production .next cache before starting dev server...${NC}"
  rm -rf "$FRONTEND_DIR/.next"
fi
(cd "$FRONTEND_DIR" && npm run dev 2>&1 | while IFS= read -r line; do echo "[WEB] $line"; done) &

wait
