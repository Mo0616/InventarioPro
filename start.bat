@echo off
echo Iniciando InventarioPro...

echo Iniciando backend...
cd backend
call venv\Scripts\activate
pip install -r requirements.txt
start python app.py

echo Esperando backend...
timeout /t 3

echo Iniciando frontend...
cd ..\frontend
start npm start

echo InventarioPro iniciado!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000