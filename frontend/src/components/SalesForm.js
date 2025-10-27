import React, { useState, useEffect } from 'react';
import { saleService, productService } from '../services/api';

const SalesForm = ({ onSuccess, onCancel }) => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: '1',
    unit_price: '',
    customer_name: '',
    payment_method: '',
    notes: '',
    sale_date: new Date().toISOString().split('T')[0]
  });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await productService.getAll({ active: 'true' });
      setProducts(data);
    } catch (error) {
      alert('Error al cargar productos');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'product_id') {
      const product = products.find(p => p.id === parseInt(value));
      setSelectedProduct(product);
      if (product) {
        setFormData(prev => ({ ...prev, unit_price: product.sale_price.toString() }));
      }
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const calculateTotal = () => {
    const quantity = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.unit_price) || 0;
    return (quantity * price).toFixed(2);
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.product_id) {
      newErrors.product_id = 'Debe seleccionar un producto';
    }
    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      newErrors.quantity = 'La cantidad debe ser mayor a 0';
    }
    if (selectedProduct && parseInt(formData.quantity) > selectedProduct.stock) {
      newErrors.quantity = `Stock insuficiente. Disponible: ${selectedProduct.stock}`;
    }
    if (!formData.unit_price || parseFloat(formData.unit_price) <= 0) {
      newErrors.unit_price = 'Ingrese un precio válido';
    }
    if (!formData.payment_method) {
      newErrors.payment_method = 'Seleccione un método de pago';
    }
    if (!formData.sale_date) {
      newErrors.sale_date = 'La fecha es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      await saleService.create(formData);
      alert('Venta registrada exitosamente');
      onSuccess?.();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al registrar venta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label">Fecha de Venta *</label>
        <input
          type="date"
          className={`form-control ${errors.sale_date ? 'is-invalid' : ''}`}
          name="sale_date"
          value={formData.sale_date}
          onChange={handleChange}
        />
        {errors.sale_date && <div className="invalid-feedback d-block">{errors.sale_date}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label">Producto *</label>
        <select
          className={`form-select ${errors.product_id ? 'is-invalid' : ''}`}
          name="product_id"
          value={formData.product_id}
          onChange={handleChange}
        >
          <option value="">Seleccione un producto</option>
          {products.map(product => (
            <option key={product.id} value={product.id}>
              {product.name} - Stock: {product.stock} - ${product.sale_price.toFixed(2)}
            </option>
          ))}
        </select>
        {errors.product_id && <div className="invalid-feedback d-block">{errors.product_id}</div>}
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Cantidad *</label>
          <input
            type="number"
            className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="1"
          />
          {errors.quantity && <div className="invalid-feedback d-block">{errors.quantity}</div>}
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Precio Unitario *</label>
          <div className="input-group">
            <span className="input-group-text">$</span>
            <input
              type="number"
              className={`form-control ${errors.unit_price ? 'is-invalid' : ''}`}
              name="unit_price"
              value={formData.unit_price}
              onChange={handleChange}
              step="0.01"
              min="0"
            />
          </div>
          {errors.unit_price && <div className="text-danger small">{errors.unit_price}</div>}
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label">Cliente</label>
        <input
          type="text"
          className="form-control"
          name="customer_name"
          value={formData.customer_name}
          onChange={handleChange}
          placeholder="Nombre del cliente (opcional)"
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Método de Pago *</label>
        <select
          className={`form-select ${errors.payment_method ? 'is-invalid' : ''}`}
          name="payment_method"
          value={formData.payment_method}
          onChange={handleChange}
        >
          <option value="">Seleccione método de pago</option>
          <option value="efectivo">Efectivo</option>
          <option value="tarjeta">Tarjeta de Crédito/Débito</option>
          <option value="transferencia">Transferencia Bancaria</option>
          <option value="otro">Otro</option>
        </select>
        {errors.payment_method && <div className="invalid-feedback d-block">{errors.payment_method}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label">Notas</label>
        <textarea
          className="form-control"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows="2"
          maxLength="200"
        />
      </div>

      <div className="alert alert-success">
        <div className="d-flex justify-content-between align-items-center">
          <strong>Total a Cobrar:</strong>
          <h4 className="mb-0">${calculateTotal()}</h4>
        </div>
      </div>

      <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-success" disabled={loading}>
          {loading ? 'Procesando...' : 'Registrar Venta'}
        </button>
      </div>
    </form>
  );
};

export default SalesForm;