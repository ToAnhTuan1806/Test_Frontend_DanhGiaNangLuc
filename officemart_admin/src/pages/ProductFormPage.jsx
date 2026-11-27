import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res1 = await api.get("/categories");
        setCategories(res1.data);

        if (isEdit) {
          const res2 = await api.get(`/products/${id}`);
          const p = res2.data;
          setForm({
            name: p.name,
            sku: p.sku,
            category: p.category,
            price: String(p.price),
            stock: String(p.stock),
            status: p.status,
          });
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isEdit]);

  function validate() {
    const e = {};
    if (form.name.trim().length < 3 || form.name.trim().length > 100) {
      e.name = "Tên từ 3 đến 100 ký tự";
    }
    if (!/^[A-Z]{3}-\d{4}$/.test(form.sku)) {
      e.sku = "SKU phải dạng ABC-1234";
    }
    if (!form.category) {
      e.category = "Chọn danh mục";
    }
    if (form.price === "" || !(Number(form.price) > 0)) {
      e.price = "Giá phải > 0";
    }
    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      e.stock = "Tồn kho >= 0";
    }
    return e;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) {
      return;
    }

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    setErrors({});
    const payload = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      navigate("/products", {
        state: { toast: isEdit ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm" },
      });
    } catch (err) {
      if (err.response?.status === 409) {
        setErrors({ sku: err.response.data.message });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="container">
        <p data-testid="loading">Đang tải...</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="container">
        <p data-testid="error-message">Không tìm thấy sản phẩm</p>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>

      <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Tên</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input id="sku" name="sku" value={form.sku} onChange={handleChange} />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => navigate("/products")}
          disabled={saving}
        >
          Huỷ
        </button>
        <button
          type="submit"
          className="btn-primary"
          data-testid="submit-button"
          disabled={saving}
        >
          {saving ? "Đang lưu..." : "Lưu"}
        </button>
      </form>
    </main>
  );
}
