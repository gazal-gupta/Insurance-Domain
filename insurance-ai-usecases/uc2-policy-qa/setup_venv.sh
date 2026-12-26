#!/usr/bin/env bash
# Creates a local virtualenv and installs backend dependencies.
set -e
cd "$(dirname "$0")"
python -m venv .venv
source .venv/Scripts/activate 2>/dev/null || source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp -n .env.example .env || true
echo "Done. Activate with: source .venv/Scripts/activate (Windows) or source .venv/bin/activate (macOS/Linux)"
