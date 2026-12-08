@echo off
chcp 65001 >nul
title 文枢 - AI 古诗词深读学伴 本地服务
cd /d "%~dp0"

echo.
echo   ============================================
echo    文枢 - AI 古诗词深读学伴
echo    本地服务启动中...
echo   ============================================
echo.

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

echo   启动后请在浏览器打开:  http://127.0.0.1:3000
echo   本窗口必须保持开启，关闭后网页无法访问。
echo   停止服务: 按 Ctrl+C
echo.

node server.js
if errorlevel 1 goto SERVER_ERROR

echo.
echo   服务已停止。
pause
exit /b 0

:NO_NODE
echo.
echo   [错误] 没有找到 Node.js
echo   请先安装 Node.js 18 或更高版本: https://nodejs.org
echo   安装后重新双击本文件。
echo.
pause
exit /b 1

:SERVER_ERROR
echo.
echo   [错误] 服务启动失败，常见原因：
echo   1. 端口 3000 被其他程序占用
echo   2. server.js 文件缺失
echo   请检查后重试，或直接使用线上演示:
echo   https://yue976.github.io/wenshu/
echo.
pause
exit /b 1
