import React, { useState, useEffect } from 'react';
import { productService } from '../services/api';

const ProductList = ({ onEdit, onRefresh }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ category: '', active: 'true' });

  useEffect(() => {
    loadProducts();
  }, [filter]);

  useEffect(() => {
    if (onRefresh) {
      loadProducts();
    }
  }, [onRefresh]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await productService.getAll(filter);
      setProducts(data);
    } catch (error) {
      alert('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Está seguro de eliminar el producto "${name}"?`)) {
      return;
    }

    try {
      await productService.delete(id);
      alert('Producto eliminado exitosamente');
      loadProducts();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al eliminar producto');
    }
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border"></div></div>;
  }

  return (
    <div>
      <div className="row mb-3">
        <div className="col-md-4">
          <select
            className="form-select"
            value={filter.category}
            onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value }))}
          >
            <option value="">Todas las categorías</option>
            <option value="electronicos">Electrónicos</option>
            <option value="ropa">Ropa</option>
            <option value="alimentos">Alimentos</option>
            <option value="hogar">Hogar</option>
            <option value="otros">Otros</option>
          </select>
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={filter.active}
            onChange={(e) => setFilter(prev => ({ ...prev, active: e.target.value }))}
          >
            <option value="true">Solo activos</option>
            <option value="false">Solo inactivos</option>
            <option value="">Todos</option>
          </select>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="alert alert-info">No hay productos para mostrar</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio Compra</th>
                <th>Precio Venta</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} className={product.low_stock ? 'table-warning' : ''}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>
                    <span className="badge bg-secondary">{product.category}</span>
                  </td>
                  <td>${product.purchase_price.toFixed(2)}</td>
                  <td>${product.sale_price.toFixed(2)}</td>
                  <td>
                    {product.stock}
                    {product.low_stock && (
                      <span className="badge bg-danger ms-2">¡Bajo!</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${product.active ? 'bg-success' : 'bg-secondary'}`}>
                      {product.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => onEdit(product.id)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(product.id, product.name)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductList;