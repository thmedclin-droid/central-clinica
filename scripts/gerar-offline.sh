#!/usr/bin/env bash
# Gera central-clinica-offline.zip: descompactar e abrir index.html, sem internet.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -f central-clinica-offline.zip
zip -rq central-clinica-offline.zip index.html ferramentas.js manifest.webmanifest sw.js css js assets ferramentas \
  -x 'ferramentas/_modelo/*' 'assets/logo/LEIA-ME.txt'
echo "Gerado: central-clinica-offline.zip"
