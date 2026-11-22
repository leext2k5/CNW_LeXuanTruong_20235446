# Assignment 6 – Ứng dụng CRUD với React

- **Sinh viên:** Lê Xuân Trường – MSSV 20235446
- **Học phần:** Công nghệ Web

Ứng dụng quản lý người dùng (Thêm – Xem – Sửa – Xóa – Tìm kiếm) viết bằng React 18 theo hướng dẫn *“Lập trình React cơ bản (CRUD)”*: chỉ dùng Functional Component và Hooks (`useState`, `useEffect`), state đặt ở component cha (State Lifting), luồng dữ liệu một chiều.

![Giao diện danh sách người dùng](docs/01-danh-sach.png)

## Cách chạy

Không cần cài đặt hay build. React, ReactDOM và Babel được nạp qua CDN.

- Cách 1: mở trực tiếp file `index.html` bằng trình duyệt.
- Cách 2: chạy web server tĩnh trong thư mục này, ví dụ `python3 -m http.server 8000`, rồi mở <http://localhost:8000>.

Máy cần có Internet để tải thư viện từ CDN và dữ liệu mẫu từ [JSONPlaceholder](https://jsonplaceholder.typicode.com/users).

## Chức năng

| Chức năng | Cách làm |
|---|---|
| **Read** – hiển thị danh sách | `useEffect(..., [])` gọi API một lần khi `ResultTable` mount, lưu vào state `users`, render bằng `map()` |
| **Search** – tìm kiếm | `SearchForm` gửi từ khóa lên `App` qua `onChangeValue`; `ResultTable` lọc bằng `filter()` theo name/username, không phân biệt hoa thường |
| **Create** – thêm | Modal form; bắt buộc nhập Họ tên, Username; kiểm tra định dạng email; cập nhật trường lồng `address` bằng spread operator; `id` mới = id lớn nhất + 1 |
| **Update** – sửa | Sao chép sâu (cả `address`) vào state `editing`; Lưu bằng `map()` thay đúng phần tử theo `id`; Hủy thì dữ liệu gốc không đổi |
| **Delete** – xóa | `filter()` tạo mảng mới không chứa người dùng cần xóa (không hỏi xác nhận, theo yêu cầu) |
| Modal | Đóng bằng nút Hủy, nút ×, phím Esc hoặc bấm ra ngoài; Enter để gửi form |

> Dữ liệu chỉ thay đổi trên state phía client. JSONPlaceholder là API giả lập nên tải lại trang sẽ quay về dữ liệu gốc.

## Cấu trúc thư mục

```
Assignment6/
├── index.html   # Toàn bộ component React (JSX, biên dịch bằng Babel standalone)
├── style.css    # Giao diện bảng, form, modal
├── README.md
└── docs/        # Sơ đồ và ảnh chụp màn hình dùng cho báo cáo
```

JSX được viết ngay trong `index.html` để ứng dụng chạy được khi mở file trực tiếp (`file://`). Nếu tách ra file `.js` riêng thì Babel standalone phải tải bằng XHR, và trình duyệt sẽ chặn yêu cầu đó với giao thức `file://`.

## Sơ đồ component

![Sơ đồ cây component](docs/so-do-component.png)

| Component | Vai trò | Props nhận vào | State |
|---|---|---|---|
| `App` | Component gốc, giữ state dùng chung | – | `kw`, `newUser` |
| `SearchForm` | Ô tìm kiếm | `onChangeValue` | – |
| `AddUser` | Nút Thêm và form thêm mới | `onAdd` | `adding`, `user`, `errors` |
| `ResultTable` | Tải, lọc, hiển thị, sửa, xóa | `keyword`, `user`, `onAdded` | `users`, `loading`, `error`, `editing`, `editErrors` |
| `Modal` | Khung hộp thoại dùng chung | `title`, `onClose`, `children` | – |
| `UserFields` | Các ô nhập liệu dùng chung cho form Thêm/Sửa | `data`, `errors`, `onChange`, `idPrefix` | – |

## Luồng dữ liệu (State Lifting)

![Sơ đồ luồng dữ liệu](docs/so-do-luong-du-lieu.png)

- `SearchForm → App → ResultTable`: gõ phím → `onChangeValue(text)` = `setKeyword` → `kw` truyền xuống thành `keyword` → lọc bảng.
- `AddUser → App → ResultTable`: bấm Thêm → `onAdd(user)` = `setNewUser` → `newUser` truyền xuống thành `user` → `useEffect([user])` thêm vào `users` → `onAdded()` đặt lại `newUser = null`.

## Ảnh chụp màn hình

| Tìm kiếm | Thêm (kiểm tra dữ liệu) |
|---|---|
| ![](docs/02-tim-kiem.png) | ![](docs/03-them-loi-validate.png) |
| **Thêm người dùng** | **Sau khi thêm (id = 11)** |
| ![](docs/04-them-form.png) | ![](docs/05-sau-khi-them.png) |
| **Sửa người dùng** | **Sau khi xóa id = 3** |
| ![](docs/06-sua-form.png) | ![](docs/08-sau-khi-xoa.png) |

## Các lỗi gặp phải và cách sửa

Khi ghép code mẫu trong tài liệu hướng dẫn, ứng dụng gặp các lỗi sau. Tất cả đã được sửa trong bản này:

1. `SyntaxError: Adjacent JSX elements must be wrapped in an enclosing tag`: bọc `<label>` và `<input>` của form Sửa trong một thẻ cha.
2. `SyntaxError: Unexpected token`: thiếu `}` đóng biểu thức `onChange={(e) => handleEditChange(...)}`.
3. Bấm “Thêm” nhưng form không hiện, console không báo lỗi: `onClick={setAdding(false)}` gọi hàm ngay lúc render; sửa thành `onClick={() => setAdding(false)}`.
4. `Warning: Encountered two children with the same key` sau khi xóa rồi thêm: `id = prev.length + 1` sinh id trùng, khiến xóa một người thì mất luôn hai; sửa thành id lớn nhất + 1.

![Lỗi trùng id ở bản theo tài liệu](docs/loi-trung-id-v1.png)
