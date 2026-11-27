import { Navigate, Route, Routes } from "react-router-dom";
import ProductFormPage from "./pages/ProductFormPage.jsx";
import ProductListPage from "./pages/ProductListPage.jsx";

export default function App() {
  return (
    <>
      <header className="app-header">OfficeMart Admin</header>
      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductFormPage />} />
        <Route path="/products/:id/edit" element={<ProductFormPage />} />
      </Routes>
    </>
  );
}
