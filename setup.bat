@echo off
REM Parking Management System Setup Script for Windows

echo.
echo ===================================
echo  Parking Management System - Setup
echo ===================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js v14 or higher from https://nodejs.org
    pause
    exit /b 1
)

echo Node.js detected: 
node --version
echo npm detected: 
npm --version
echo.

REM Navigate to backend
cd /d "%~dp0backend"

if errorlevel 1 (
    echo Error: Could not navigate to backend directory
    pause
    exit /b 1
)

echo Installing dependencies...
call npm install

if errorlevel 1 (
    echo Error: npm install failed
    pause
    exit /b 1
)

echo.
echo Initializing database...
call npm run init-db

if errorlevel 1 (
    echo Error: Database initialization failed
    pause
    exit /b 1
)

echo.
echo Setup Complete!
echo.
echo To start the server, run:
echo   npm start
echo.
echo Then open: http://localhost:5000
echo.
pause
