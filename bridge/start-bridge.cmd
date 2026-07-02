@echo off
rem Double-click starter for the AstroLAB telescope bridge.
rem Keeps the window open after exit so any error stays readable.
title AstroLAB Telescope Bridge
cd /d "%~dp0"
node astrolab-bridge.js %*
echo.
echo Bridge stopped.
pause
