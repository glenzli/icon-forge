#!/bin/bash
set -euo pipefail

ICON_FORGE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ICON_FORGE_DIR"

echo "📦 Installing Node.js dependencies..."
npm install

echo "🐍 Setting up the Python virtual environment..."
if [ ! -d "venv" ]; then
  python3 -m venv venv
fi

venv/bin/python -m pip install -r requirements.txt

echo "✅ Setup complete. Usage: node forge.js -i <input.png> -o <output-directory>"
