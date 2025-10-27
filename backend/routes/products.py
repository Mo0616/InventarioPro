from flask import Blueprint, request, jsonify
from models import db, Product
from sqlalchemy.exc import SQLAlchemyError

products_bp = Blueprint('products', __name__)

# ⬇️ AGREGAR strict_slashes=False
@products_bp.route('', methods=['GET'], strict_slashes=False)
@products_bp.route('/', methods=['GET'], strict_slashes=False)
def get_products():
    try:
        category = request.args.get('category')
        active_only = request.args.get('active', 'true').lower() == 'true'
        
        query = Product.query
        
        if category:
            query = query.filter_by(category=category)
        if active_only:
            query = query.filter_by(active=True)
        
        products = query.all()
        return jsonify([p.to_dict() for p in products]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@products_bp.route('/<int:id>', methods=['GET'], strict_slashes=False)
def get_product(id):
    product = Product.query.get_or_404(id)
    return jsonify(product.to_dict()), 200

@products_bp.route('', methods=['POST'], strict_slashes=False)
@products_bp.route('/', methods=['POST'], strict_slashes=False)
def create_product():
    try:
        data = request.get_json()
        
        # Validaciones
        required_fields = ['name', 'category', 'purchase_price', 'sale_price', 'stock']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo requerido: {field}'}), 400
        
        # Validar precios
        if float(data['sale_price']) <= float(data['purchase_price']):
            return jsonify({'error': 'El precio de venta debe ser mayor al de compra'}), 400
        
        # Crear producto
        product = Product(
            name=data['name'],
            category=data['category'],
            purchase_price=float(data['purchase_price']),
            sale_price=float(data['sale_price']),
            stock=int(data['stock']),
            min_stock=int(data.get('min_stock', 5)),
            description=data.get('description', ''),
            active=data.get('active', True)
        )
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify(product.to_dict()), 201
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({'error': 'Error de base de datos'}), 500
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@products_bp.route('/<int:id>', methods=['PUT'], strict_slashes=False)
def update_product(id):
    try:
        product = Product.query.get_or_404(id)
        data = request.get_json()
        
        if 'name' in data:
            product.name = data['name']
        if 'category' in data:
            product.category = data['category']
        if 'purchase_price' in data:
            product.purchase_price = float(data['purchase_price'])
        if 'sale_price' in data:
            sale_price = float(data['sale_price'])
            if sale_price <= product.purchase_price:
                return jsonify({'error': 'El precio de venta debe ser mayor al de compra'}), 400
            product.sale_price = sale_price
        if 'min_stock' in data:
            product.min_stock = int(data['min_stock'])
        if 'description' in data:
            product.description = data['description']
        if 'active' in data:
            product.active = data['active']
        
        db.session.commit()
        return jsonify(product.to_dict()), 200
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({'error': 'Error al actualizar producto'}), 500

@products_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
def delete_product(id):
    try:
        product = Product.query.get_or_404(id)
        
        if product.sales:
            return jsonify({'error': 'No se puede eliminar un producto con ventas registradas'}), 400
        
        db.session.delete(product)
        db.session.commit()
        return jsonify({'message': 'Producto eliminado exitosamente'}), 200
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({'error': 'Error al eliminar producto'}), 500