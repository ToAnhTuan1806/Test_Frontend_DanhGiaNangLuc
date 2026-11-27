import { Navigate, Route, Routes } from 'react-router-dom';
import ProductTable from './components/ProductTable.jsx';
import sampleProducts from './data/sample.js';

export default function App() {
  const sortedProducts = [...sampleProducts].reverse();

  return (
    <>
      <header className="app-header">OfficeMart Admin</header>

      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route
          path="/products"
          element={
            <main className="container">
              <div className="page-header">
                <h1>Sản phẩm</h1>
                <button type="button" className="btn-primary" data-testid="add-button">
                  Thêm sản phẩm
                </button>
              </div>
              <ProductTable products={sortedProducts} />
            </main>
          }
        />
      </Routes>
    </>
  );
}