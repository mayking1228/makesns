#!/usr/bin/env bash
# One-time root setup: lets the existing GitHub deploy also update the short-link
# service. The deploy account still gets no sudo and no service rights; it only
# drops files into /var/lib/makesns-links-incoming, and a root-only updater
# (makesns-links-update.path/.service) checks, swaps, restarts and rolls back.
# Changes nothing in the CRM, PM2, databases, Nginx or certificates.
set -Eeuo pipefail
umask 022
[[ $(id -u) == 0 ]] || { echo '운영 서버 root 터미널에서 실행하세요.'; exit 1; }
DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
for file in receive-static.py update-links.py makesns-links-update.path makesns-links-update.service; do
 [[ -f "$DIR/$file" && ! -L "$DIR/$file" ]] || { echo "파일 없음: $file (같은 폴더에 받아 두세요)"; exit 1; }
done
for command in python3 systemctl install flock node; do command -v "$command" >/dev/null || { echo "필요 명령 없음: $command"; exit 1; }; done
ACCOUNT=makesns-deploy
LIB=/usr/local/libexec/makesns-github-deploy
INCOMING=/var/lib/makesns-links-incoming
[[ -f /etc/makesns-github-deploy.managed ]] && getent passwd "$ACCOUNT" >/dev/null || { echo 'GitHub 배포 계정 설정이 없습니다. 기존 setup-github-deploy.sh 설치 상태를 먼저 확인하세요.'; exit 1; }
[[ -f "$LIB/receive-static.py" ]] || { echo "기존 수신기($LIB/receive-static.py)가 없습니다."; exit 1; }
[[ -L /opt/makesns-links/current ]] || { echo '/opt/makesns-links/current 링크가 없습니다.'; exit 1; }
CURRENT=$(readlink -f /opt/makesns-links/current)
[[ "$CURRENT" == /opt/makesns-links/releases/* && -f "$CURRENT/server.mjs" ]] || { echo '단축 링크 서비스 설치 경로가 예상과 다릅니다.'; exit 1; }
systemctl cat makesns-links.service >/dev/null || { echo 'makesns-links.service를 찾을 수 없습니다.'; exit 1; }
grep -q "request_links_update" "$DIR/receive-static.py" || { echo '받은 receive-static.py가 새 버전이 아닙니다.'; exit 1; }
python3 -m py_compile "$DIR/receive-static.py" "$DIR/update-links.py"
curl --silent --show-error --fail --max-time 10 http://127.0.0.1:3015/api/short-links/health | python3 -c 'import json,sys; assert json.load(sys.stdin).get("ok") is True' || { echo '지금 단축 링크 서비스 상태가 정상이 아니어서 중단했습니다.'; exit 1; }

# Do not run while a site deployment is in progress.
exec 8>/opt/makesns-domain-setup.lock
flock -n 8 || { echo '다른 MakeSNS 배포가 진행 중입니다. 잠시 후 다시 실행하세요.'; exit 1; }

STAMP=$(date +%Y%m%d%H%M)
cp -a "$LIB/receive-static.py" "/root/makesns-receive-static.py.bak-$STAMP"
install -m 644 -o root -g root "$DIR/receive-static.py" "$LIB/receive-static.py"
install -m 644 -o root -g root "$DIR/update-links.py" "$LIB/update-links.py"
GROUP=$(id -gn "$ACCOUNT")
install -d -m 770 -o root -g "$GROUP" "$INCOMING"
install -m 644 -o root -g root "$DIR/makesns-links-update.path" /etc/systemd/system/makesns-links-update.path
install -m 644 -o root -g root "$DIR/makesns-links-update.service" /etc/systemd/system/makesns-links-update.service
systemctl daemon-reload
systemctl enable --now makesns-links-update.path >/dev/null
flock -u 8

systemctl is-active --quiet makesns-links-update.path || { echo '감시 장치(makesns-links-update.path)가 켜지지 않았습니다.'; exit 1; }
echo '단축 링크 자동배포 준비 완료.'
echo "기존 수신기 백업: /root/makesns-receive-static.py.bak-$STAMP"
echo '되돌리기: cp 백업파일 /usr/local/libexec/makesns-github-deploy/receive-static.py && systemctl disable --now makesns-links-update.path'
echo '단축 링크 서비스는 재시작하지 않았습니다. CRM·PM2·DB·Nginx 변경 없음.'
echo '다음: GitHub 저장소 Settings → Secrets and variables → Actions → Variables에 MAKESNS_LINKS_DEPLOY=true 추가'
