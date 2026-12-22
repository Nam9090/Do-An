// Trang quản trị người dùng & phân quyền RBAC
import { useEffect, useState } from "react";
import { listUsersApi, updateUserRoleApi } from "../api/authApi";
import { ROLE_PERMISSIONS, useAuth } from "../context/AuthContext";

const INITIAL_USERS = [
  { username: "admin", full_name: "Quản trị hệ thống", role: "ADMIN", is_active: true },
  { username: "canbo_dc", full_name: "Cán bộ địa chính", role: "CADASTRE_OFFICER", is_active: true },
  { username: "tracuu", full_name: "Người tra cứu", role: "VIEWER", is_active: true },
];

export default function AdminUsersPage() {
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState(INITIAL_USERS);
  const [note, setNote] = useState("");

  useEffect(() => {
    listUsersApi()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setUsers(res.data);
          setNote("Đồng bộ từ /api/auth/users");
        }
      })
      .catch(() => setNote("Đang hiển thị danh sách mẫu (chưa nối DB thật)"));
  }, []);

  if (!hasPermission("users:manage")) {
    return (
      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-5 text-sm">
        Bạn không có quyền <strong>users:manage</strong>. Vui lòng đăng nhập bằng tài khoản <strong>ADMIN</strong>.
      </div>
    );
  }

  const handleRoleChange = async (username, role, is_active) => {
    setUsers((prev) =>
      prev.map((u) => (u.username === username ? { ...u, role, is_active } : u))
    );
    try {
      await updateUserRoleApi(username, { role, is_active });
      setNote(`Đã cập nhật quyền cho ${username}.`);
    } catch {
      setNote(`Đã đổi tạm trên giao diện cho ${username} (chờ backend).`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Quản trị người dùng & phân quyền (RBAC)</h2>
            <p className="text-sm text-slate-500">Phân vai trò và trạng thái hoạt động cho tài khoản hệ thống.</p>
          </div>
          <span className="text-xs text-slate-500">{note}</span>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-left border-b border-slate-200">
                <th className="py-2.5 px-3">Tài khoản</th>
                <th className="py-2.5 px-3">Họ tên</th>
                <th className="py-2.5 px-3">Vai trò</th>
                <th className="py-2.5 px-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.username} className="border-b border-slate-100">
                  <td className="py-2.5 px-3 font-medium">{u.username}</td>
                  <td className="py-2.5 px-3">{u.full_name}</td>
                  <td className="py-2.5 px-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.username, e.target.value, u.is_active)}
                      className="border border-slate-300 rounded-lg px-2 py-1 text-sm"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="CADASTRE_OFFICER">CADASTRE_OFFICER</option>
                      <option value="VIEWER">VIEWER</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleRoleChange(u.username, u.role, !u.is_active)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        u.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {u.is_active ? "Hoạt động" : "Tạm khóa"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="font-semibold text-slate-900 mb-3">Ma trận quyền theo vai trò</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => (
            <div key={role} className="border border-slate-200 rounded-xl p-3.5">
              <div className="font-semibold text-emerald-700">{role}</div>
              <ul className="mt-2 space-y-1 text-slate-600 text-xs">
                {perms.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}