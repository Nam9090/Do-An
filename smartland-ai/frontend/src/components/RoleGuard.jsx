import { ROLES } from "../config/navigation";

export default function RoleGuard({ user, allowedRoles, children }) {
  const role = (user?.role || ROLES.VIEWER).toUpperCase();

  if (!allowedRoles.includes(role)) {
    return (
      <div className="bg-white border border-amber-200 rounded-xl p-6 text-sm text-slate-700">
        <div className="font-semibold text-amber-900">Không có quyền truy cập</div>
        <p className="mt-1 text-slate-600">
          Tài khoản <strong>{user?.username || "hiện tại"}</strong> ({role}) chỉ được phép dùng các chức năng thuộc phân quyền của mình.
        </p>
      </div>
    );
  }

  return children;
}