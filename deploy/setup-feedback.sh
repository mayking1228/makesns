#!/usr/bin/env bash
# Root setup for forwarding MakeSNS feature requests to a Google Sheet.
# Usage: bash setup-feedback.sh 'https://script.google.com/macros/s/.../exec'
# Creates /etc/makesns-links/feedback.json with a new random secret, restarts only
# makesns-links.service and checks health. Prints the secret once for Apps Script.
set -Eeuo pipefail
umask 077
[[ $(id -u) == 0 ]] || { echo '운영 서버 root 터미널에서 실행하세요.'; exit 1; }
URL=${1:-}
[[ "$URL" =~ ^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$ ]] || { echo "Apps Script 웹 앱 주소를 따옴표로 감싸서 넣어 주세요. 예: bash $0 'https://script.google.com/macros/s/AKfy.../exec'"; exit 1; }
grep -q cleanFeedback "$(readlink -f /opt/makesns-links/current)/server.mjs" || { echo '단축 링크 서비스가 아직 기능 요청을 지원하지 않는 버전입니다. 먼저 새 버전을 배포하세요.'; exit 1; }
USER_NAME=$(systemctl show makesns-links.service -p User --value)
GROUP_NAME=root
if [[ -n "$USER_NAME" && "$USER_NAME" != root ]]; then GROUP_NAME=$(id -gn "$USER_NAME"); fi
SECRET=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')
install -d -m 750 -o root -g "$GROUP_NAME" /etc/makesns-links
python3 - "$URL" "$SECRET" > /etc/makesns-links/feedback.json.new <<'PY'
import json, sys
print(json.dumps({'url': sys.argv[1], 'secret': sys.argv[2]}))
PY
chown "root:$GROUP_NAME" /etc/makesns-links/feedback.json.new
chmod 640 /etc/makesns-links/feedback.json.new
[[ -f /etc/makesns-links/feedback.json ]] && cp -a /etc/makesns-links/feedback.json "/etc/makesns-links/feedback.json.bak-$(date +%Y%m%d%H%M)"
mv -f /etc/makesns-links/feedback.json.new /etc/makesns-links/feedback.json
systemctl restart makesns-links.service
for _ in $(seq 1 15); do
 if curl --silent --fail --max-time 3 http://127.0.0.1:3015/api/short-links/health | grep -q '"ok":true'; then break; fi
 sleep 1
done
curl --silent --fail --max-time 3 http://127.0.0.1:3015/api/short-links/health | grep -q '"ok":true' || { echo '재시작 후 상태 확인 실패: journalctl -u makesns-links.service -n 40 --no-pager'; exit 1; }
journalctl -u makesns-links.service -n 5 --no-pager | grep -q 'forward to Google Sheets' && echo '구글 시트 전달 설정 완료.' || echo '서비스는 정상이지만 시트 전달 설정을 읽지 못했습니다. journalctl -u makesns-links.service -n 20 --no-pager 결과를 확인하세요.'
echo
echo '아래 비밀값을 Apps Script 코드의 SECRET 자리에 그대로 붙여 넣으세요. 채팅이나 다른 곳에는 올리지 마세요.'
echo "$SECRET"
