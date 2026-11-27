import { useNavigate } from "react-router-dom";
import { categoryNames } from "../data/sample.js";

export default function ProductRow({ product, categoryMap, onDelete }) {
  const categoryLabel =
    categoryMap?.[product.category] ??
    categoryNames[product.category] ??
    product.category;
  const isActive = product.status === "active";
  const navigate = useNavigate();

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{`${new Intl.NumberFormat("vi-VN").format(product.price)} ₫`}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? "status-active" : "status-inactive"}`}
        >
          {isActive ? "Đang bán" : "Ngừng bán"}
        </span>
      </td>
      <td data-label="Thao tác">
        <button
          type="button"
          className="btn-edit"
          data-testid="edit-button"
          onClick={() => navigate(`/products/${product.id}/edit`)}
        >
          Sửa
        </button>
        <button
          type="button"
          className="btn-delete"
          data-testid="delete-button"
          onClick={() => onDelete?.(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
