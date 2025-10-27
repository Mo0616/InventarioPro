import React, { useState, useEffect } from 'react';
import { productService } from '../services/api';

const ProductForm = ({ productId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    purchase_price: '',
    sale_price: '',
    stock: '',
    min_stock: '5',
    description: '',
    active: true
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productId) {
      loadProduct();
    }
  }, [productId]);

  const loadProduct = async () => {
    try {
      const product = await productService.getById(productId);
      setFormData(product);
    } catch (error) {
      alert('Error al cargar producto');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name || formData.name.length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres';
    }
    if (!formData.category) {
      newErrors.category = 'La categoría es requerida';
    }
    if (!formData.purchase_price || parseFloat(formData.purchase_price) <= 0) {
      newErrors.purchase_price = 'Ingrese un precio de compra válido';
    }
    if (!formData.sale_price || parseFloat(formData.sale_price) <= 0) {
      newErrors.sale_price = 'Ingrese un precio de venta válido';
    }
    if (parseFloat(formData.sale_price) <= parseFloat(formData.purchase_price)) {
      newErrors.sale_price = 'El precio de venta debe ser mayor al de compra';
    }
    if (!productId && (!formData.stock || parseInt(formData.stock) < 0)) {
      newErrors.stock = 'Ingrese una cantidad válida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      if (productId) {
        await productService.update(productId, formData);
        alert('Producto actualizado exitosamente');
      } else {
        await productService.create(formData);
        alert('Producto creado exitosamente');
      }
      onSuccess?.();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="needs-validation" noValidate>
      <div className="mb-3">
        <label className="form-label">Nombre del Producto *</label>
        <input
          type="text"
          className={`form-control ${errors.name ? 'is-invalid' : ''}`}
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Ej: Laptop HP Pavilion"
        />
        {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
      </div>

      <div className="mb-3">
        <label className="form-label">Categoría *</label>
        <select
          className={`form-select ${errors.category ? 'is-invalid' : ''}`}
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          <option value="">Seleccione una categoría</option>
          <option value="electronicos">Electrónicos</option>
          <option value="ropa">Ropa</option>
          <option value="alimentos">Alimentos</option>
          <option value="hogar">Hogar</option>
          <option value="otros">Otros</option>
        </select>
        {errors.category && <div className="invalid-feedback d-block">{errors.category}</div>}
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Precio de Compra *</label>
          <div className="input-group">
            <span className="input-group-text">$</span>
            <input
              type="number"
              className={`form-control ${errors.purchase_price ? 'is-invalid' : ''}`}
              name="purchase_price"
              value={formData.purchase_price}
              onChange={handleChange}
              step="0.01"
              min="0"
            />
          </div>
          {errors.purchase_price && <div className="text-danger small">{errors.purchase_price}</div>}
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Precio de Venta *</label>
          <div className="input-group">
            <span className="input-group-text">$</span>
            <input
              type="number"
              className={`form-control ${errors.sale_price ? 'is-invalid' : ''}`}
              name="sale_price"
              value={formData.sale_price}
              onChange={handleChange}
              step="0.01"
              min="0"
            />
          </div>
          {errors.sale_price && <div className="text-danger small">{errors.sale_price}</div>}
        </div>
      </div>

      {!productId && (
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Stock Inicial *</label>
            <input
              type="number"
              className={`form-control ${errors.stock ? 'is-invalid' : ''}`}
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              min="0"
            />
            {errors.stock && <div className="invalid-feedback d-block">{errors.stock}</div>}
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Stock Mínimo</label>
            <input
              type="number"
              className="form-control"
              name="min_stock"
              value={formData.min_stock}
              onChange={handleChange}
              min="0"
            />
          </div>
        </div>
      )}

      {productId && (
        <div className="mb-3">
          <label className="form-label">Stock Mínimo</label>
          <input
            type="number"
            className="form-control"
            name="min_stock"
            value={formData.min_stock}
            onChange={handleChange}
            min="0"
          />
        </div>
      )}

      <div className="mb-3">
        <label className="form-label">Descripción</label>
        <textarea
          className="form-control"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          maxLength="500"
        />
      </div>

      {productId && (
        <div className="mb-3">
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              name="active"
              checked={formData.active}
              onChange={handleChange}
            />
            <label className="form-check-label">Producto activo</label>
          </div>
        </div>
      )}

      <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Guardando...' : (productId ? 'Actualizar' : 'Guardar')}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;