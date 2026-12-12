@echo off
title EduFlow screenshots
rem Takes portfolio screenshots with Microsoft Edge, using a fresh demo copy of EduFlow.
set "PATH=%ProgramFiles%\nodejs;%PATH%"
cd /d "%~dp0.."
node portfolio\capture.mjs
echo.
pause
