# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** (Điền họ tên của bạn)
- **Lớp:** (Điền tên lớp của bạn)
- **Link repository:** https://github.com/ToAnhTuan1806/Test_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** a87ea4f
- **Phiên bản Node.js (gõ `node -v`):** v26.13.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm (npm run api:cham) và dùng hook useProductSearch_ai.js.
2. Gõ từ khoá "ban" vào ô tìm kiếm, đợi khoảng 0,5 giây để request ?q=ban được gửi đi (request này bị trễ 2,5 giây).
3. Xoá nhanh "ban" và gõ "chuot", đợi khoảng 0,5 giây để request ?q=chuot được gửi đi (request này chỉ trễ 0,1 giây).
4. Đợi thêm khoảng 1,5 - 2 giây nữa và quan sát danh sách.
```

Kết quả hiển thị:

```text
Ban đầu bảng hiển thị đúng các sản phẩm có từ khoá "chuot". Nhưng khoảng 2 giây sau, bảng tự động bị thay thế thành danh sách sản phẩm của từ khoá "ban" (Bàn phím, Bàn làm việc...), dù ô tìm kiếm vẫn đang ghi "chuot".
```

Kết quả đúng:

```text
Ô tìm kiếm đang là "chuot" thì bảng phải giữ nguyên danh sách các sản phẩm khớp với "chuot", không được bị kết quả cũ của "ban" ghi đè lên.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không huỷ request cũ bằng `AbortController` khi tham số tìm kiếm thay đổi (lỗi Race Condition). Request `q=ban` gửi trước nhưng phản hồi chậm hơn (2,5 giây) nên về sau cùng và gọi `setData` ghi đè lên kết quả của request `q=chuot` (0,1 giây).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hướng dẫn viết hook `useProductSearch.js` sửa lỗi race condition bằng `AbortController`. | Tạo `AbortController` trong `useEffect`, huỷ ở cleanup và bỏ qua lỗi `axios.isCancel(err)` (`src/hooks/useProductSearch.js`). | Sửa | Bổ sung kiểm tra `if (!controller.signal.aborted)` trong `finally` và trả thêm `setData` để đồng bộ với chức năng xoá sản phẩm ở trang danh sách. | Chạy `npm run api:cham`, gõ nhanh `ban` rồi `chuot`: tab Network hiện `q=ban` bị `(canceled)`, bảng giữ đúng kết quả `chuot`. |
| 2 | Hướng dẫn đồng bộ ô tìm kiếm debounce 400ms, bộ lọc, phân trang với URL bằng `useSearchParams`. | Dùng `useSearchParams` đọc/ghi `q`, `category`, `status`, `page` và `setTimeout` 400ms (`src/pages/ProductListPage.jsx`). | Sửa | Thêm kiểm tra `if (trimmed === q) return;` trong `useEffect` debounce để khi bấm Back/Forward trình duyệt không bị tự động reset `page` về `1`. | Gõ liền `ban` chỉ gửi 1 request sau 400ms; mở URL `?q=chuot&status=active&page=2` và bấm Back/Forward hiển thị đúng bộ lọc và số trang. |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): dùng `.trim()` trước khi đưa lên URL và gọi API nên được coi như từ khoá rỗng.
- Số trang trên URL không hợp lệ (ví dụ `page=-3`, `page=abc`): kiểm tra `Number.isInteger(rawPage) && rawPage >= 1`, nếu sai chuẩn hoá về trang `1`.
