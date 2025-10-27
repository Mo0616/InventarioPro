from flask import Flask, jsonify, session, request, make_response
from flask_cors import CORS
from config import DevelopmentConfig
from models import db
from flask_wtf.csrf import CSRFProtect

def create_app(config_class=DevelopmentConfig):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Protección CSRF
    csrf = CSRFProtect(app)

    app.url_map.strict_slashes = False

    # Inicializar base de datos
    db.init_app(app)

    # CORS sólo para /api/*
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Registrar blueprints
    from routes.products import products_bp
    from routes.sales import sales_bp
    from routes.auth import auth_bp

    app.register_blueprint(products_bp, url_prefix='/api/products')
    app.register_blueprint(sales_bp, url_prefix='/api/sales')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')

    # ===== RUTAS DE SESIÓN / COOKIES =====
    @app.route('/api/auth/login', methods=['POST'])
    def login():
        """
        Guarda info del usuario en la sesión.
        La sesión viaja en una cookie firmada con SECRET_KEY.
        """
        data = request.get_json() or {}
        username = data.get('username', 'desconocido')

        # Aquí iría validación real de usuario/clave
        session['user'] = username
        session['role'] = 'admin'
        session.permanent = True  

        resp = make_response(jsonify({
            "message": "Sesión iniciada",
            "user": username
        }), 200)

        # cookie adicional opcional visible en el doc como evidencia
        resp.set_cookie(
            'app_session',
            'active',
            httponly=True,
            samesite='Lax'
        )

        return resp

    @app.route('/api/auth/me', methods=['GET'])
    def whoami():
        """
        Devuelve el estado de la sesión.
        Sirve para probar en Postman que la sesión existe.
        """
        if 'user' in session:
            return jsonify({
                "logged_in": True,
                "user": session['user'],
                "role": session.get('role')
            }), 200
        else:
            return jsonify({"logged_in": False}), 401

    @app.route('/api/auth/logout', methods=['POST'])
    def logout():
        """
        Limpia la sesión del usuario y borra la cookie adicional.
        """
        session.clear()
        resp = make_response(jsonify({"message": "Sesión cerrada"}), 200)
        resp.delete_cookie('app_session')
        return resp

    # ===== Ruta de estado general =====
    @app.route('/')
    def index():
        return jsonify({
            'message': 'InventarioPro API v1.0',
            'status': 'running'
        })

    # ===== Crear tablas si no existen =====
    with app.app_context():
        db.create_all()
        print("✅ Base de datos inicializada")

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='127.0.0.1', port=5000)
