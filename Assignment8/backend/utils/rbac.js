const Role = require("../models/Role");
const User = require("../models/User");

const SUPER_ADMIN_CODE = "super-admin";

// Những quyền trong danh sách mà người gọi KHÔNG có (dùng chống leo thang đặc quyền – BR-02)
const missingPermissions = (codes, myPermissions) => [...new Set(codes)].filter((c) => !myPermissions.has(c));

// user có phải super-admin ACTIVE cuối cùng không (BR-04)
async function isLastSuperAdmin(user) {
  if (user.status !== "active") return false; // khóa/xóa người đang không active không làm giảm số super-admin active
  const sa = await Role.findOne({ code: SUPER_ADMIN_CODE });
  if (!sa || !user.roles.some((r) => String(r._id || r) === String(sa._id))) return false;
  const others = await User.countDocuments({ _id: { $ne: user._id }, status: "active", roles: sa._id });
  return others === 0;
}

// Gỡ role khỏi user có làm mất super-admin active cuối cùng không
async function removesLastSuperAdmin(user, role) {
  return role.code === SUPER_ADMIN_CODE && (await isLastSuperAdmin(user));
}

module.exports = { missingPermissions, isLastSuperAdmin, removesLastSuperAdmin };
