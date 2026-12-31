#!/bin/sh
# 웹 파일을 www/로 복사한다 (Capacitor 앱이 읽는 폴더). 수정 요청 07 2.1
# docs/, ios/, android/, node_modules/, tools/, reference/ 는 넣지 않는다
set -e
cd "$(dirname "$0")/.."
mkdir -p www
rsync -a --delete --delete-excluded --exclude='.DS_Store' \
  --include='index.html' --include='privacy.html' --include='*.js' --include='redesign.css' --include='manifest.webmanifest' --include='*.png' \
  --include='assets/' --exclude='assets/rabbit/raw/' --include='assets/***' \
  --exclude='*' ./ www/
rm -f www/sw.js 2>/dev/null || true
echo "www/ 준비 완료: $(find www -type f | wc -l | tr -d ' ')개 파일"
