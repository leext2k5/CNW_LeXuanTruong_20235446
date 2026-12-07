# Ex3 – Fullstack RBAC (IT4409)

Lê Xuân Trường – 20235446

Ứng dụng quản lý người dùng và phân quyền theo vai trò (RBAC): Backend Node.js/Express 5/Mongoose 9 + Frontend React (CDN) trong một file `frontend/index.html`.

## Cấu trúc

```
Assignment8/
├── backend/            Express API (models, middleware, routes, utils, server.js, seed.js)
│   └── .env.example    Mẫu biến môi trường (KHÔNG commit .env)
├── frontend/index.html Toàn bộ giao diện React + Axios
├── postman/            Collection T01–T24 (mỗi request có test kiểm tra mã trạng thái)
├── results/            Kết quả chạy collection (newman) và kiểm thử bổ sung
├── screenshots/        Ảnh chụp giao diện (chạy local)
└── BaoCao_Ex3_RBAC_20235446_LeXuanTruong.docx
```

## Chạy ở máy local

```bash
cd backend
npm install
cp .env.example .env        # điền MONGODB_URI, JWT_SECRET, CORS_ORIGINS
npm run seed                # xóa và tạo lại permissions, roles, users
npm start                   # http://localhost:3001/api/v1
```

Frontend: mở `frontend/index.html` bằng VS Code Live Server (`http://127.0.0.1:5500`) hoặc
`python3 -m http.server 5500 --bind 127.0.0.1` trong thư mục `frontend`. Không mở bằng `file://` (origin `null` bị CORS chặn).
Khi Backend chạy ở nơi khác, chỉ cần đổi hằng `API_BASE` trong `index.html`.

## Tài khoản seed

| Vai trò | Email |
|---|---|
| super-admin | 20235446@sis.hust.edu.vn, gv.admin@it4409.test |
| user-manager | nguyen.van.an@sis.hust.edu.vn, gv.manager@it4409.test |
| auditor | tran.thi.binh@sis.hust.edu.vn, gv.auditor@it4409.test |
| member | gv.member@it4409.test và các bạn trong `seed.js` |

Mật khẩu xem trong `backend/seed.js` (chỉ là dữ liệu thử). **Đổi tên và email thành viên nhóm/bạn ngồi cạnh trong `seed.js` thành thông tin thật trước khi nộp.**

## Kiểm thử

```bash
npx newman run postman/RBAC_T01-T24.postman_collection.json            # local
npx newman run postman/RBAC_T01-T24.postman_collection.json \
  --env-var baseUrl=https://<backend-online>/api/v1                     # bản online
```

Collection cần dữ liệu seed (4 tài khoản `gv.*` và vai trò tự tạo `tro-giang`).
