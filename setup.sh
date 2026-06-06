#!/bin/bash
set -e

echo "📦 Installing Node dependencies..."
npm install

echo "🐍 Setting up Python Virtual Environment..."
if [ ! -d "venv" ]; then
  python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt

echo "✅ Setup complete! Usage: node forge.js <input.png> <output_dir>"
