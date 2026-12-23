@echo off
title The Last Stride, speed test
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "files\serve.ps1"
if errorlevel 1 pause
