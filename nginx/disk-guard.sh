#!/bin/sh
# disk-guard：磁盘使用率过高时自动回收 docker 可安全释放的空间（构建缓存/悬空镜像），
# 预防 100% 满导致构建失败（2026-12-16、12-18 两次 no space left on device）。
# 只做安全回收：不碰运行中容器引用的镜像，不删数据卷/容器。
set -u

THRESHOLD_SOFT=${THRESHOLD_SOFT:-85}   # 超过即清构建缓存 + 悬空镜像
THRESHOLD_HARD=${THRESHOLD_HARD:-93}   # 超过再清所有未使用镜像（仍保留运行中使用的）
DOCKER=/usr/bin/docker
LOG=/var/log/disk-guard.log

used() { df -P / | awk 'NR==2 {print $5}' | tr -d '%'; }
log() { printf '%s %s\n' "$(date '+%F %T')" "$*" >> "$LOG" 2>/dev/null; }

U=$(used)
[ "$U" -lt "$THRESHOLD_SOFT" ] && exit 0

log "disk=${U}% >= ${THRESHOLD_SOFT}% : builder prune + dangling image prune"
$DOCKER builder prune -af >/dev/null 2>&1
$DOCKER image prune -f >/dev/null 2>&1

U2=$(used)
if [ "$U2" -ge "$THRESHOLD_HARD" ]; then
  log "disk=${U2}% >= ${THRESHOLD_HARD}% : image prune -a (unused images)"
  $DOCKER image prune -af >/dev/null 2>&1
fi

U3=$(used)
log "disk ${U}% -> ${U3}%"
