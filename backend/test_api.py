import requests
import json

BASE_URL = 'http://localhost:5000/api'

def test_products():
    print("\n=== PROBANDO ENDPOINTS DE PRODUCTOS ===")
    
    # Crear producto
    print("\n1. Crear nuevo producto...")
    producto = {
        'name': 'Producto de Prueba',
        'category': 'otros',
        'purchase_price': 10.00,
        'sale_price': 20.00,
        'stock': 50,
        'min_stock': 5,
        'description': 'Producto creado para pruebas'
    }
    
    response = requests.post(f'{BASE_URL}/products', json=producto)
    if response.status_code == 201:
        print("✅ Producto creado exitosamente")
        product_id = response.json()['id']
    else:
        print(f"❌ Error: {response.json()}")
        return
    
    # Listar productos
    print("\n2. Listar todos los productos...")
    response = requests.get(f'{BASE_URL}/products')
    if response.status_code == 200:
        productos = response.json()
        print(f"✅ Se encontraron {len(productos)} productos")
    else:
        print(f"❌ Error: {response.json()}")
    
    # Obtener producto por ID
    print(f"\n3. Obtener producto ID: {product_id}...")
    response = requests.get(f'{BASE_URL}/products/{product_id}')
    if response.status_code == 200:
        print("✅ Producto obtenido exitosamente")
        print(json.dumps(response.json(), indent=2))
    else:
        print(f"❌ Error: {response.json()}")
    
    # Actualizar producto
    print(f"\n4. Actualizar producto ID: {product_id}...")
    update_data = {
        'sale_price': 25.00,
        'description': 'Producto actualizado'
    }
    response = requests.put(f'{BASE_URL}/products/{product_id}', json=update_data)
    if response.status_code == 200:
        print("✅ Producto actualizado exitosamente")
    else:
        print(f"❌ Error: {response.json()}")
    
    # Eliminar producto
    print(f"\n5. Eliminar producto ID: {product_id}...")
    response = requests.delete(f'{BASE_URL}/products/{product_id}')
    if response.status_code == 200:
        print("✅ Producto eliminado exitosamente")
    else:
        print(f"❌ Error: {response.json()}")

def test_sales():
    print("\n=== PROBANDO ENDPOINTS DE VENTAS ===")
    
    # Primero crear un producto para la venta
    producto = {
        'name': 'Producto para Venta',
        'category': 'otros',
        'purchase_price': 10.00,
        'sale_price': 20.00,
        'stock': 100,
        'min_stock': 5
    }
    
    response = requests.post(f'{BASE_URL}/products', json=producto)
    product_id = response.json()['id']
    
    # Crear venta
    print("\n1. Registrar nueva venta...")
    venta = {
        'product_id': product_id,
        'quantity': 5,
        'unit_price': 20.00,
        'customer_name': 'Cliente de Prueba',
        'payment_method': 'efectivo',
        'notes': 'Venta de prueba',
        'sale_date': '2025-10-24'
    }
    
    response = requests.post(f'{BASE_URL}/sales', json=venta)
    if response.status_code == 201:
        print("✅ Venta registrada exitosamente")
        sale_id = response.json()['id']
    else:
        print(f"❌ Error: {response.json()}")
        return
    
    # Listar ventas
    print("\n2. Listar todas las ventas...")
    response = requests.get(f'{BASE_URL}/sales')
    if response.status_code == 200:
        ventas = response.json()
        print(f"✅ Se encontraron {len(ventas)} ventas")
    else:
        print(f"❌ Error: {response.json()}")
    
    # Obtener estadísticas
    print("\n3. Obtener estadísticas de ventas...")
    response = requests.get(f'{BASE_URL}/sales/stats')
    if response.status_code == 200:
        stats = response.json()
        print("✅ Estadísticas obtenidas:")
        print(json.dumps(stats, indent=2))
    else:
        print(f"❌ Error: {response.json()}")

def test_auth():
    print("\n=== PROBANDO ENDPOINTS DE AUTENTICACIÓN ===")
    
    # Registrar usuario
    print("\n1. Registrar nuevo usuario...")
    user_data = {
        'username': 'test_user',
        'password': 'test123',
        'role': 'vendedor'
    }
    
    response = requests.post(f'{BASE_URL}/auth/register', json=user_data)
    if response.status_code == 201:
        print("✅ Usuario registrado exitosamente")
    else:
        print(f"❌ Error: {response.json()}")
    
    # Login
    print("\n2. Iniciar sesión...")
    login_data = {
        'username': 'test_user',
        'password': 'test123'
    }
    
    session = requests.Session()
    response = session.post(f'{BASE_URL}/auth/login', json=login_data)
    if response.status_code == 200:
        print("✅ Login exitoso")
    else:
        print(f"❌ Error: {response.json()}")
    
    # Obtener usuario actual
    print("\n3. Obtener usuario actual...")
    response = session.get(f'{BASE_URL}/auth/me')
    if response.status_code == 200:
        print("✅ Usuario obtenido:")
        print(json.dumps(response.json(), indent=2))
    else:
        print(f"❌ Error: {response.json()}")
    
    # Logout
    print("\n4. Cerrar sesión...")
    response = session.post(f'{BASE_URL}/auth/logout')
    if response.status_code == 200:
        print("✅ Logout exitoso")
    else:
        print(f"❌ Error: {response.json()}")

if __name__ == '__main__':
    print("🧪 PRUEBAS DE API - InventarioPro")
    print("Asegúrate de que el backend esté corriendo en http://localhost:5000")
    
    input("\nPresiona Enter para comenzar las pruebas...")
    
    try:
        test_products()
        test_sales()
        test_auth()
        
        print("\n✅ Todas las pruebas completadas!")
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: No se puede conectar al backend. ¿Está corriendo?")
    except Exception as e:
        print(f"\n❌ Error inesperado: {str(e)}")