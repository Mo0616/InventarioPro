echo "🚀 Iniciando InventarioPro..."

# Iniciar backend
echo "📦 Iniciando backend..."
cd backend
source venv/bin/activate 2>/dev/null || python -m venv venv && source venv/bin/activate
pip install -r requirements.txt -q
python app.py &
BACKEND_PID=$!

# Esperar a que el backend inicie
sleep 3

# Iniciar frontend
echo "🎨 Iniciando frontend..."
cd ../frontend
npm install --silent
npm start &
FRONTEND_PID=$!

echo "✅ InventarioPro iniciado!"
echo "   Backend: http://localhost:5000"
echo "   Frontend: http://localhost:3000"
echo ""
echo "Presiona Ctrl+C para detener ambos servicios"

# Esperar señal de interrupción
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait