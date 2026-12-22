// Context quản lý phiên đăng nhập & phân quyền
import { createContext, useContext, useEffect, useState } from "react";
import { getMeApi, loginApi, registerApi } from "../api/authApi";

const AuthContext = createContext(null);

export const ROLES = {
  ADMIN: "ADMIN",
  CADASTRE_OFFICER: "CADASTRE_OFFICER",
  VIEWER: "VIEWER",
};

export const ROLE_PERMISSIONS = {
  ADMIN: ["map:view", "ocr:run", "audit:view", "audit:export", "users:manage"],
  CADASTRE_OFFICER: ["map:view", "ocr:run", "audit:view", "audit:export"],
  VIEWER: ["map:view"],
};

const DEMO_USERS = {
  ADMIN: { username: "admin", full_name: "Quản trị hệ thống", role: "ADMIN", is_active: true },
  CADASTRE_OFFICER: {
    username: "canbo_dc",
    full_name: "Cán bộ địa chính",
    role: "CADASTRE_OFFICER",
    is_active: true,
  },
  VIEWER: { username: "tracuu", full_name: "Người tra cứu", role: "VIEWER", is_active: true },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("guest");

  useEffect(() => {
    const token = localStorage.getItem("smartland_token");
    if (!token) {
      setLoading(false);
      return;
    }
    if (token.startsWith("demo-token-")) {
      const role = token.replace("demo-token-", "").toUpperCase();
      setUser(DEMO_USERS[role] || DEMO_USERS.VIEWER);
      setMode("demo");
      setLoading(false);
      return;
    }
    getMeApi()
      .then((res) => {
        setUser(res.data);
        setMode("api");
      })
      .catch(() => {
        localStorage.removeItem("smartland_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async ({ username, password }) => {
    try {
      const res = await loginApi({ username, password });
      const { access_token, user: userData } = res.data;
      localStorage.setItem("smartland_token", access_token);
      setUser(userData);
      setMode("api");
      return { ok: true, mode: "api", user: userData };
    } catch (err) {
      const detail = err?.response?.data?.detail;
      if (detail) {
        return { ok: false, message: detail };
      }
      const roleKey =
        username.toLowerCase().includes("admin")
          ? "ADMIN"
          : username.toLowerCase().includes("canbo")
          ? "CADASTRE_OFFICER"
          : "VIEWER";
      const demoUser = { ...DEMO_USERS[roleKey], username };
      localStorage.setItem("smartland_token", `demo-token-${roleKey.toLowerCase()}`);
      setUser(demoUser);
      setMode("demo");
      return {
        ok: true,
        mode: "demo",
        message: "Chưa kết nối được API Auth — đã đăng nhập chế độ demo cục bộ.",
      };
    }
  };

  const register = async (payload) => {
    try {
      const res = await registerApi(payload);
      const data = res.data;
      if (data?.access_token && data?.user) {
        localStorage.setItem("smartland_token", data.access_token);
        setUser(data.user);
        setMode("api");
      }
      return { ok: true, mode: "api", message: "Đăng ký tài khoản thành công." };
    } catch (err) {
      const detail = err?.response?.data?.detail;
      if (detail) {
        return { ok: false, message: detail };
      }
      const demoUser = {
        username: payload.username,
        full_name: payload.full_name || payload.username,
        role: payload.role || "VIEWER",
        is_active: true,
      };
      localStorage.setItem("smartland_token", `demo-token-${demoUser.role.toLowerCase()}`);
      setUser(demoUser);
      setMode("demo");
      return {
        ok: true,
        mode: "demo",
        message: "API chưa sẵn sàng — tạo phiên demo cục bộ để kiểm thử phân quyền.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("smartland_token");
    setUser(null);
    setMode("guest");
  };

  const hasPermission = (perm) => {
    if (!user?.role) return false;
    return (ROLE_PERMISSIONS[user.role] || []).includes(perm);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, mode, login, register, logout, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);