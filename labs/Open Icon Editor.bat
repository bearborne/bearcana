@echo off
rem Starts the Icon Editor and opens it in your browser.
rem Keep this window open while you edit; close it when you're done.
start "" /min cmd /c "timeout /t 2 >nul & start "" http://localhost:8797/Bearcana/labs/icon-editor.html"
"C:\Users\nsylt\AppData\Local\Python\bin\python.exe" "%~dp0icon-editor-server.py" 8797
