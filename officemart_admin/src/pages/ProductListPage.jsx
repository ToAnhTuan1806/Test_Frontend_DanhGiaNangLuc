import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || "");

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const [res1, res2] = await Promise.all([
        api.get("/products", { params: { page: 1, limit: 10 } }),
        api.get("/categories"),
      ]);
      setProducts(res1.data.data);

      const map = {};
      res2.data.forEach((c) => {
        map[c.id] = c.name;
      });
      setCategoryMap(map);
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const id = setTimeout(() => {
      setToast("");
    }, 3000);
    return () => clearTimeout(id);
  }, [toast]);

  async function handleDelete() {
    await api.delete(`/products/${deleting.id}`);
    setProducts((prev) => prev.filter((p) => p.id !== deleting.id));
    setDeleting(null);
    setToast("Đã xoá sản phẩm");
  }

  return (
    <main className="container">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate("/products/new")}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && <p data-testid="loading">Đang tải...</p>}

      {!loading && error && (
        <div className="error-box" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            onClick={loadProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p data-testid="empty-state">Chưa có sản phẩm nào.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryMap={categoryMap}
          onDelete={setDeleting}
        />
      )}

      {deleting && (
        <div className="dialog-backdrop">
          <div className="confirm-dialog" data-testid="confirm-dialog">
            <p>Bạn có chắc muốn xoá "{deleting.name}"?</p>
            <button
              type="button"
              data-testid="confirm-no"
              onClick={() => setDeleting(null)}
            >
              Huỷ
            </button>
            <button
              type="button"
              data-testid="confirm-yes"
              onClick={handleDelete}
            >
              Đồng ý
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" data-testid="toast">
          {toast}
        </div>
      )}
    </main>
  );
}
