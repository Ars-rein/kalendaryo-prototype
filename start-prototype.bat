@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing once, please wait...
  call npm install
)
call npx vite build
echo Opening the prototype at http://localhost:4173/  (close this window to stop)
call npx vite preview --port 4173 --open
