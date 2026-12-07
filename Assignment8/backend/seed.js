require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem role và quyền của role"],
  ["roles:create", "Tạo role"],
  ["roles:update", "Sửa role, thay bộ quyền của role"],
  ["roles:delete", "Xóa role"],
  ["roles:assign", "Gán / gỡ role cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({ code, resource: code.split(":")[0], action: code.split(":")[1], description }));

// Ma trận quyền mục II.1.5
const ROLES = [
  {
    code: "super-admin",
    name: "Quản trị viên tối cao",
    description: "Toàn quyền hệ thống",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    description: "Quản lý tài khoản và gán vai trò trong phạm vi quyền của mình",
    isSystem: true,
    permissions: ["users:read", "users:create", "users:update", "roles:read", "roles:assign", "permissions:read"],
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    description: "Chỉ xem người dùng, vai trò và danh mục quyền",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  { code: "member", name: "Thành viên", description: "Người dùng thông thường", isSystem: true, permissions: [] },
  // Vai trò tự tạo (không phải hệ thống) – mục 1.11
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Hỗ trợ xem danh sách người dùng",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

// Dữ liệu tối thiểu (mục 1.11). Phần tử đầu tiên là bản thân, hiển thị đầu danh sách.
// TODO(SV): thay họ tên / email của thành viên nhóm BTL và các bạn ngồi xung quanh bằng thông tin THẬT.
const USERS = [
  { email: "20235446@sis.hust.edu.vn", fullName: "Lê Xuân Trường", phone: null, password: "Admin@2026", roles: ["super-admin"] },
  // Thành viên nhóm BTL
  { email: "nguyen.van.an@sis.hust.edu.vn", fullName: "Nguyễn Văn An", phone: "+84912345678", password: "Manager@2026", roles: ["user-manager"] },
  { email: "tran.thi.binh@sis.hust.edu.vn", fullName: "Trần Thị Bình", phone: null, password: "Auditor@2026", roles: ["auditor"] },
  // Các bạn ngồi xung quanh
  { email: "pham.minh.chau@sis.hust.edu.vn", fullName: "Phạm Minh Châu", phone: null, password: "Member@2026", roles: ["member"] },
  { email: "hoang.duc.dung@sis.hust.edu.vn", fullName: "Hoàng Đức Dũng", phone: "+84987654321", password: "Member@2026", roles: ["member"] },
  { email: "nguyen.thi.ha@sis.hust.edu.vn", fullName: "Nguyễn Thị Hà", phone: null, password: "Member@2026", roles: ["member", "tro-giang"] },
  { email: "vu.quang.huy@sis.hust.edu.vn", fullName: "Vũ Quang Huy", phone: null, password: "Member@2026", roles: ["member"] },
  // 4 tài khoản riêng cho giảng viên kiểm tra (mục 1.2 của báo cáo)
  { email: "gv.admin@it4409.test", fullName: "GV Super Admin", phone: null, password: "GvAdmin@2026", roles: ["super-admin"] },
  { email: "gv.manager@it4409.test", fullName: "GV User Manager", phone: null, password: "GvManager@2026", roles: ["user-manager"] },
  { email: "gv.auditor@it4409.test", fullName: "GV Auditor", phone: null, password: "GvAuditor@2026", roles: ["auditor"] },
  { email: "gv.member@it4409.test", fullName: "GV Member", phone: null, password: "GvMember@2026", roles: ["member"] },
];

// Mật khẩu trong file này chỉ dùng ở máy local (repo public). Khi seed lên CSDL online, đặt
// SEED_PASSWORD_SUFFIX để mọi mật khẩu được nối thêm hậu tố bí mật -> người đọc repo không
// đăng nhập được bản online. Mật khẩu online chỉ ghi trong báo cáo nộp giảng viên.
const SUFFIX = process.env.SEED_PASSWORD_SUFFIX || "";

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Permission.deleteMany({}), Role.deleteMany({}), User.deleteMany({})]);
  await Promise.all([Permission.init(), Role.init(), User.init()]); // tạo unique index

  await Permission.insertMany(PERMISSIONS);
  const roles = await Role.insertMany(ROLES);
  const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

  // Tạo theo thứ tự ngược để bản thân có createdAt mới nhất -> đứng đầu khi sắp xếp -createdAt
  for (const u of [...USERS].reverse()) {
    await User.create({
      email: u.email,
      fullName: u.fullName,
      phone: u.phone ?? null,
      passwordHash: await bcrypt.hash(u.password + SUFFIX, 10),
      roles: u.roles.map((code) => roleId[code]),
    });
  }
  console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role, ${USERS.length} người dùng.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed lỗi:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
