@echo off
rem Double-click to run the ChurchCast setup assistant. It asks before every change.
rem Add -DryRun to see what it would do, or -Undo to remove what it added.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\Setup-ChurchCast.ps1" %*
pause
