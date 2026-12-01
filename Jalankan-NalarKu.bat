@echo off
REM Klik dua kali file ini untuk menjalankan aplikasi NalarKu.
REM Memakai Node.js jika terpasang; jika tidak, memakai runtime bawaan VS Code.
cd /d "%~dp0"

set "NODE_CMD="
where node >nul 2>nul && set "NODE_CMD=node"
if not defined NODE_CMD if exist "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" (
  set "NODE_CMD=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
  set "ELECTRON_RUN_AS_NODE=1"
)
if not defined NODE_CMD (
  echo Node.js belum terpasang. Unduh di https://nodejs.org lalu jalankan lagi file ini.
  pause
  exit /b 1
)

echo Menjalankan backend (Asisten Belajar)...
start "NalarKu Backend" /min "%NODE_CMD%" backend\server.js
echo Menjalankan aplikasi web...
start "NalarKu Web" /min "%NODE_CMD%" node_modules\vite\bin\vite.js --host
timeout /t 4 /nobreak >nul
start "" http://localhost:5173
echo.
echo Aplikasi terbuka di browser: http://localhost:5173
echo Tutup jendela "NalarKu Backend" dan "NalarKu Web" untuk menghentikan aplikasi.
pause
