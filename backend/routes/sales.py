from flask import Blueprint, request, jsonify
from models import db, Sale, Product
from datetime import datetime
from sqlalchemy.exc import SQLAlchemyError

sales_bp = Blueprint('sales', __name__)

@sales_bp.route('/', methods=['GET'],strict_slashes=False)
def get_sales():
    try:
        # Filtros opcionales
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        product_id = request.args.get('product_id')
        
        query = Sale.query
        
        if start_date:
            query = query.filter(Sale.sale_date >= datetime.fromisoformat(start_date))
        if end_date:
            query = query.filter(Sale.sale_date <= datetime.fromisoformat(end_date))
        if product_id:
            query = query.filter_by(product_id=int(product_id))
        
        sales = query.order_by(Sale.sale_date.desc()).all()
        return jsonify([s.to_dict() for s in sales]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/<int:id>', methods=['GET'],strict_slashes=False)
def get_sale(id):
    sale = Sale.query.get_or_404(id)
    return jsonify(sale.to_dict()), 200

@sales_bp.route('/', methods=['POST'],strict_slashes=False)
def create_sale():
    try:
        data = request.get_json()
        
        # Validaciones
        required_fields = ['product_id', 'quantity', 'unit_price', 'payment_method', 'sale_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo requerido: {field}'}), 400
        
        # Verificar producto y stock
        product = Product.query.get(data['product_id'])
        if not product:
            return jsonify({'error': 'Producto no encontrado'}), 404
        
        if not product.active:
            return jsonify({'error': 'El producto no está activo'}), 400
        
        quantity = int(data['quantity'])
        if quantity <= 0:
            return jsonify({'error': 'La cantidad debe ser mayor a 0'}), 400
        
        if product.stock < quantity:
            return jsonify({'error': f'Stock insuficiente. Disponible: {product.stock}'}), 400
        
        # Calcular total
        unit_price = float(data['unit_price'])
        total = quantity * unit_price
        
        # Crear venta
        sale = Sale(
            product_id=data['product_id'],
            user_id=data.get('user_id', 1),  # TODO: Obtener de sesión
            quantity=quantity,
            unit_price=unit_price,
            total=total,
            customer_name=data.get('customer_name', ''),
            payment_method=data['payment_method'],
            notes=data.get('notes', ''),
            sale_date=datetime.fromisoformat(data['sale_date'])
        )
        
        # Actualizar stock
        product.stock -= quantity
        
        db.session.add(sale)
        db.session.commit()
        
        return jsonify(sale.to_dict()), 201
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({'error': 'Error al registrar venta'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@sales_bp.route('/stats', methods=['GET'],strict_slashes=False)
def get_sales_stats():
    try:
        total_sales = db.session.query(db.func.sum(Sale.total)).scalar() or 0
        total_transactions = Sale.query.count()
        
        # Productos más vendidos
        top_products = db.session.query(
            Product.name,
            db.func.sum(Sale.quantity).label('total_sold'),
            db.func.sum(Sale.total).label('revenue')
        ).join(Sale).group_by(Product.id).order_by(db.desc('total_sold')).limit(5).all()
        
        return jsonify({
            'total_sales': float(total_sales),
            'total_transactions': total_transactions,
            'top_products': [
                {
                    'name': p[0],
                    'total_sold': p[1],
                    'revenue': float(p[2])
                } for p in top_products
            ]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500