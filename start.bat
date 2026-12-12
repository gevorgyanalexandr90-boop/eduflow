@echo off
title EduFlow
rem Starts EduFlow (API + web app + Live Server copy). Double-click this file.
rem Adds Node.js to PATH for this window in case Windows cannot find it.
set "PATH=%ProgramFiles%\nodejs;%APPDATA%\npm;%PATH%"
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js was not found. Install it from https://nodejs.org and try again. & pause & exit /b 1)
if not exist node_modules call npm install
echo.
echo EduFlow is starting. Keep this window open.
echo   App:         http://localhost:5173
echo   Live Server: right-click index.html ^> Open with Live Server
echo.
call npm run dev
pause
