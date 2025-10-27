# InventarioPro

Sistema de gestión básica de productos y ventas desarrollado en Flask y React, con base de datos SQLite.

---

## Descripción general
InventarioPro permite al administrador registrar, editar y eliminar productos, así como registrar ventas y consultar inventarios actualizados. El sistema incorpora autenticación con sesiones y cookies seguras, además de medidas de seguridad contra ataques CSRF e inyección SQL.

---

## Características principales
- Registro, edición y eliminación de productos.
- Registro de ventas y actualización automática de stock.
- Consulta de inventario con filtros.
- Manejo de sesiones y cookies seguras.
- Protección CSRF.
- Prevención de inyección SQL.
- Validación de endpoints mediante Postman.

---

## Tecnologías utilizadas
- **Frontend:** React, Bootstrap  
- **Backend:** Flask (Python)  
- **Base de datos:** SQLite  
- **ORM:** SQLAlchemy  
- **Seguridad:** CSRFProtect, sesiones firmadas  

---

## Instalación y ejecución

### Requisitos previos
- Python 3.10 o superior  
- Node.js y npm (para ejecutar el frontend)

### Instrucciones

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Mo0616/InventarioPro.git
   cd InventarioPro

2. Crear y activar entorno virtual:

python -m venv venv
venv\Scripts\activate
3. Instalar dependencias:

pip install -r backend/requirements.txt

4. Ejecutar el servidor Flask:

python backend/app.py

5. Ejecutar el frontend React:

cd frontend
npm install
npm start