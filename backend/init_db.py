from app import create_app
from models import db, User, Product
from werkzeug.security import generate_password_hash
from datetime import datetime

def init_database():
    app = create_app()
    
    with app.app_context():
        # Eliminar todas las tablas y recrearlas
        db.drop_all()
        db.create_all()
        
        print("📦 Creando usuarios de ejemplo...")
        
        # Crear usuarios de ejemplo
        admin = User(
            username='admin',
            password_hash=generate_password_hash('admin123'),
            role='admin'
        )
        
        vendedor = User(
            username='vendedor',
            password_hash=generate_password_hash('vendedor123'),
            role='vendedor'
        )
        
        db.session.add(admin)
        db.session.add(vendedor)
        
        print("📦 Creando productos de ejemplo...")
        
        # Productos de ejemplo
        productos_ejemplo = [
            {
                'name': 'Laptop HP Pavilion 15',
                'category': 'electronicos',
                'purchase_price': 450.00,
                'sale_price': 650.00,
                'stock': 15,
                'min_stock': 5,
                'description': 'Laptop con procesador Intel Core i5, 8GB RAM, 256GB SSD'
            },
            {
                'name': 'Mouse Logitech M185',
                'category': 'electronicos',
                'purchase_price': 12.00,
                'sale_price': 25.00,
                'stock': 45,
                'min_stock': 10,
                'description': 'Mouse inalámbrico con sensor óptico'
            },
            {
                'name': 'Teclado Mecánico RGB',
                'category': 'electronicos',
                'purchase_price': 55.00,
                'sale_price': 85.00,
                'stock': 8,
                'min_stock': 5,
                'description': 'Teclado mecánico retroiluminado RGB, switches azules'
            },
            {
                'name': 'Monitor Samsung 24"',
                'category': 'electronicos',
                'purchase_price': 180.00,
                'sale_price': 320.00,
                'stock': 12,
                'min_stock': 3,
                'description': 'Monitor Full HD 1920x1080, 75Hz'
            },
            {
                'name': 'Camiseta Polo Básica',
                'category': 'ropa',
                'purchase_price': 8.00,
                'sale_price': 18.00,
                'stock': 50,
                'min_stock': 15,
                'description': 'Camiseta polo 100% algodón, varios colores'
            },
            {
                'name': 'Jeans Clásico Azul',
                'category': 'ropa',
                'purchase_price': 20.00,
                'sale_price': 45.00,
                'stock': 30,
                'min_stock': 10,
                'description': 'Jeans de mezclilla, corte clásico'
            },
            {
                'name': 'Arroz Blanco 1kg',
                'category': 'alimentos',
                'purchase_price': 1.50,
                'sale_price': 2.80,
                'stock': 100,
                'min_stock': 30,
                'description': 'Arroz blanco de grano largo'
            },
            {
                'name': 'Aceite Vegetal 1L',
                'category': 'alimentos',
                'purchase_price': 2.20,
                'sale_price': 4.50,
                'stock': 80,
                'min_stock': 25,
                'description': 'Aceite vegetal comestible'
            },
            {
                'name': 'Lámpara LED Escritorio',
                'category': 'hogar',
                'purchase_price': 15.00,
                'sale_price': 28.00,
                'stock': 20,
                'min_stock': 5,
                'description': 'Lámpara LED ajustable con base flexible'
            },
            {
                'name': 'Cafetera Eléctrica',
                'category': 'hogar',
                'purchase_price': 35.00,
                'sale_price': 65.00,
                'stock': 10,
                'min_stock': 3,
                'description': 'Cafetera eléctrica 12 tazas'
            }
        ]
        
        for prod_data in productos_ejemplo:
            producto = Product(**prod_data)
            db.session.add(producto)
        
        # Guardar todo
        db.session.commit()
        
        print("✅ Base de datos inicializada correctamente!")
        print("\n👥 Usuarios creados:")
        print("   - Usuario: admin | Contraseña: admin123 | Rol: admin")
        print("   - Usuario: vendedor | Contraseña: vendedor123 | Rol: vendedor")
        print(f"\n📦 {len(productos_ejemplo)} productos de ejemplo creados")

if __name__ == '__main__':
    init_database()