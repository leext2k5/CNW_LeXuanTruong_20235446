# Ex3 – Fullstack RBAC (IT4409)

Lê Xuân Trường – 20235446

Ứng dụng quản lý người dùng và phân quyền theo vai trò (RBAC): Backend Node.js/Express 5/Mongoose 9 + Frontend React (CDN) trong một file `frontend/index.html`.

## Bản online

| Thành phần | Địa chỉ | Nền tảng |
|---|---|---|
| Frontend | https://leext2k5.github.io/CNW_LeXuanTruong_20235446/Assignment8/ | GitHub Pages (nhánh `main`) |
| Backend | https://rbac-20235446.onrender.com/api/v1 | Render Web Service (Free, Singapore) |
| CSDL | MongoDB Atlas M0, AWS Hong Kong (ap-east-1), database `it4409_rbac` | |

Render có gói free tự tắt sau ~15 phút không có truy cập: request đầu tiên sau đó mất vài chục giây để khởi động lại.
Mật khẩu các tài khoản trên bản online khác với `seed.js` (seed online có `SEED_PASSWORD_SUFFIX`); mật khẩu online chỉ ghi trong báo cáo nộp giảng viên.

## Cấu trúc

```
Assignment8/
├── backend/            Express API (models, middleware, routes, utils, server.js, seed.js)
│   └── .env.example    Mẫu biến môi trường (KHÔNG commit .env)
├── frontend/index.html Toàn bộ giao diện React + Axios
├── postman/            Collection T01–T24 (mỗi request có test kiểm tra mã trạng thái)
├── docs/               Sơ đồ triển khai (HTML/SVG)
├── results/            Kết quả newman (local + online), kiểm thử bổ sung, bằng chứng mục 8
├── screenshots/        Ảnh chụp giao diện và thí nghiệm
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

## Triển khai

1. **Atlas:** tạo cluster M0; Database Access: user `<MSSV>` quyền *readWriteAnyDatabase*; Network Access: `0.0.0.0/0` (Render free không có IP cố định).
2. **Seed CSDL online từ máy local:** tạo `backend/.env.production.local` (đã gitignore) chứa `MONGODB_URI` của Atlas và `SEED_PASSWORD_SUFFIX`, rồi
   `node -e 'require("dotenv").config({path:".env.production.local",override:true});require("./seed.js")'`.
3. **Render:** New Web Service từ repo này, Root Directory `Assignment8/backend`, Build `npm ci`, Start `npm start`, Instance Free; Environment: `MONGODB_URI`, `JWT_SECRET`, `ACCESS_TOKEN_TTL`, `CORS_ORIGINS=https://leext2k5.github.io,...`. Render chỉ tự deploy lại khi commit có thay đổi trong `Assignment8/backend/` (Root Directory); sửa README, ảnh, kết quả không làm deploy lại.
4. **Frontend:** bật GitHub Pages (nhánh `main`, thư mục `/`). `frontend/index.html` tự chọn `API_BASE` theo `location.hostname`.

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
