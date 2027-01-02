#!/usr/bin/env bash
# Monta _site/ só com o que o navegador precisa. Tudo que não está aqui fica fora do site.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site && mkdir _site
# teste/en/ (o app em inglês) é gerado a partir de teste/ e de idiomas/en/; precisa do acorn (npm ci).
node scripts/ingles.mjs
for f in index.html instalar.html ms.html 404.html robots.txt sitemap.xml sw.js manifest.webmanifest leo-logo.webp novidade-metas.webp; do
  cp "$f" _site/
done
for d in css js fontes icons privacidade termos excluir-conta combinado telas teste claude; do
  cp -R "$d" _site/
done
# Nada de arquivos de desenvolvimento dentro das pastas copiadas.
find _site -name '*.md' -delete
echo "Site montado: $(find _site -type f | wc -l) arquivos, $(du -sh _site | cut -f1)."
