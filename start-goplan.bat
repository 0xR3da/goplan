@echo off
rem GoPlan with its database: server.py serves the site and the SQLite database (data\goplan.db, created at first start).
cd /d "%~dp0"
echo GoPlan is running at http://localhost:8420/  (close this window to stop)
start "" http://localhost:8420/
py server.py --port 8420 2>nul || python server.py --port 8420
pause
