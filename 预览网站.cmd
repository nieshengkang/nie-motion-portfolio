@echo off
setlocal
title NIE - Local preview
node "%~dp0server.cjs" --open
if errorlevel 1 pause
endlocal
