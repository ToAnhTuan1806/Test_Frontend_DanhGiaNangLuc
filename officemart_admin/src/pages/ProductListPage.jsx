import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";
import useProductSearch from "../hooks/useProductSearch.js";

export default function ProductListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc tham số từ URL (chuẩn hoá page nếu < 1 hoặc không phải số)
  const q = (searchParams.get("q") || "").trim();
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const rawPage = Number(searchParams.get("page") || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(q);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || "");

  // Gọi custom hook tìm kiếm (có AbortController)
  const {
    data: products,
    setData: setProducts,
    total,
    loading,
    error,
  } = useProductSearch({ q, category, status, page }, reloadKey);

  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Tải danh sách danh mục 1 lần để đổ vào ô lọc và map tên danh mục
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
        const map = {};
        res.data.forEach((c) => {
          map[c.id] = c.name;
        });
        setCategoryMap(map);
      } catch {
        // Nếu lỗi danh mục vẫn cho trang chạy bình thường
      }
    }
    loadCategories();
  }, []);

  // Đồng bộ ô tìm kiếm khi người dùng bấm Back / Forward trình duyệt
  useEffect(() => {
    setSearchText(q);
  }, [q]);

  // Debounce 400ms: ngừng gõ 400ms mới ghi q lên URL và về trang 1
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === q) {
      return;
    }
    const timerId = setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 400);
    return () => clearTimeout(timerId);
  }, [searchText, q]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const id = setTimeout(() => {
      setToast("");
    }, 3000);
    return () => clearTimeout(id);
  }, [toast]);

  function updateParams(changes) {
    const next = {
      q,
      category,
      status,
      page: String(page),
      ...changes,
    };
    const cleaned = {};
    if (next.q) {
      cleaned.q = next.q;
    }
    if (next.category) {
      cleaned.category = next.category;
    }
    if (next.status) {
      cleaned.status = next.status;
    }
    if (Number(next.page) > 1) {
      cleaned.page = String(next.page);
    }
    setSearchParams(cleaned);
  }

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

      {/* Thanh tìm kiếm & lọc */}
      <div className="toolbar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && <p data-testid="loading">Đang tải...</p>}

      {!loading && error && (
        <div className="error-box" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p data-testid="empty-state">Chưa có sản phẩm nào.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onDelete={setDeleting}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
            >
              Trước
            </button>
            <span data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Sau
            </button>
          </div>
        </>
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
