@echo off
rem Double-click to create a copy of the scene collection that points at THIS folder.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Fix-Paths.ps1" %*
pause
