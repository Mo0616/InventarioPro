import React, { useState } from 'react';
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import SalesForm from './components/SalesForm';

function App() {
  const [activeView, setActiveView] = useState('products');
  const [editingProductId, setEditingProductId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProductId(null);
    setRefreshKey(prev => prev + 1);
  };

  const handleEdit = (id) => {
    setEditingProductId(id);
    setShowForm(true);
  };

  const handleNewProduct = () => {
    setEditingProductId(null);
    setShowForm(true);
  };

  return (
    <div className="min-vh-100 bg-light">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <span className="navbar-brand">📦 InventarioPro</span>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav">
              <li className="nav-item">
                <button 
                  className={`nav-link btn btn-link ${activeView === 'products' ? 'active' : ''}`}
                  onClick={() => { setActiveView('products'); setShowForm(false); }}
                >
                  Productos
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link btn btn-link ${activeView === 'sales' ? 'active' : ''}`}
                  onClick={() => { setActiveView('sales'); setShowForm(false); }}
                >
                  Ventas
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container py-4">
        {/* Vista de Productos */}
        {activeView === 'products' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>Gestión de Productos</h2>
              {!showForm && (
                <button className="btn btn-primary" onClick={handleNewProduct}>
                  ➕ Nuevo Producto
                </button>
              )}
            </div>

            {showForm ? (
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title mb-4">
                    {editingProductId ? 'Editar Producto' : 'Nuevo Producto'}
                  </h5>
                  <ProductForm
                    productId={editingProductId}
                    onSuccess={handleFormSuccess}
                    onCancel={() => { setShowForm(false); setEditingProductId(null); }}
                  />
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-body">
                  <ProductList 
                    onEdit={handleEdit}
                    onRefresh={refreshKey}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Vista de Ventas */}
        {activeView === 'sales' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>Registro de Ventas</h2>
            </div>

            <div className="row">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Nueva Venta</h5>
                    <SalesForm
                      onSuccess={() => {
                        alert('Venta registrada exitosamente');
                        setRefreshKey(prev => prev + 1);
                      }}
                      onCancel={() => {}}
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Resumen del Día</h5>
                    <div className="alert alert-info">
                      <p className="mb-2">💡 <strong>Estadísticas</strong></p>
                      <small>Aquí se mostrarían las ventas del día, productos más vendidos, etc.</small>
                    </div>
                    <div className="alert alert-success">
                      <p className="mb-0"><strong>Total de Ventas:</strong> $0.00</p>
                    </div>
                    <div className="alert alert-warning">
                      <p className="mb-0"><strong>Productos con Stock Bajo:</strong> 0</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;