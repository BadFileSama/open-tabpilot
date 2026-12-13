#!/usr/bin/env bash
# OpenTabPilot 发布脚本
#
# 前置：本地已有 main 提交（含 1.0.0 改动）与标签 v1.0.0-20261213。
# 用法：
#   ./scripts/publish.sh                       # 推默认远程
#   ./scripts/publish.sh git@github.com:me/open-tabpilot.git
#
# 说明：分支通过 refspec 在远端创建，不需要本地存在嵌套引用
#      （release/browser 这类名字在部分环境下无法写入 .git/refs/heads 子目录）。
set -euo pipefail

REMOTE_URL="${1:-https://github.com/BadFileSama/open-tabpilot.git}"
TAG="v1.0.0-20261213"

cd "$(dirname "$0")/.."

git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE_URL"

echo "==> 推 main"
git push origin refs/heads/main:refs/heads/main

echo "==> 推正式分支"
git push origin refs/heads/main:refs/heads/release/browser
git push origin refs/heads/main:refs/heads/release/userscript
git push origin refs/heads/main:refs/heads/beta/userscript

echo "==> 推标签 $TAG"
git push origin "refs/tags/$TAG"

echo "==> 完成。核对："
git ls-remote --heads --tags origin | sed 's/^/    /'
