// Trang đăng nhập
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage({ onSuccess }) {
  const { login, register } = useAuth();
  const [tab, setTab] = useState("login");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({
    username: "",
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "VIEWER",
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!loginForm.username.trim() || !loginForm.password) {
      setFeedback({ type: "error", text: "Vui lòng nhập đầy đủ tài khoản và mật khẩu." });
      return;
    }
    setBusy(true);
    const res = await login(loginForm);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.message || "Đăng nhập thất bại." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Đăng nhập thành công." });
    onSuccess?.("map");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (regForm.password.length < 6) {
      setFeedback({ type: "error", text: "Mật khẩu tối thiểu 6 ký tự." });
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setFeedback({ type: "error", text: "Mật khẩu nhập lại không khớp." });
      return;
    }
    setBusy(true);
    const res = await register({
      username: regForm.username.trim(),
      full_name: regForm.full_name.trim(),
      email: regForm.email.trim(),
      password: regForm.password,
      role: regForm.role,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.message || "Đăng ký thất bại." });
      return;
    }
    setFeedback({ type: "ok", text: res.message || "Đăng ký thành công." });
    onSuccess?.("map");
  };

  const quickDemoLogin = async (username) => {
    setBusy(true);
    const res = await login({ username, password: "DemoPassword123!" });
    setBusy(false);
    if (res.ok) onSuccess?.("map");
  };

  return (
    <div className="max-w-lg mx-auto mt-6 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-6 pt-6 pb-4 bg-slate-900 text-white">
        <h2 className="text-xl font-bold text-emerald-400">SmartLand AI</h2>
        <p className="text-xs text-slate-300 mt-1">
          Xác thực JWT & phân quyền RBAC cho hệ thống WebGIS địa chính
        </p>

        <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setFeedback(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              tab === "login" ? "bg-emerald-600 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setFeedback(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              tab === "register" ? "bg-emerald-600 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            Đăng ký
          </button>
        </div>
      </div>

      <div className="p-6">
        {feedback && (
          <div
            className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm ${
              feedback.type === "error"
                ? "bg-red-50 text-red-700 border border-red-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {tab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tên đăng nhập</label>
              <input
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="vd: admin, canbo_dc, tracuu"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm"
            >
              {busy ? "Đang xử lý..." : "Đăng nhập"}
            </button>

            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-500 mb-2">Đăng nhập nhanh để test RBAC:</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin("admin")}
                  className="text-xs py-1.5 px-2 rounded-lg border border-slate-300 hover:bg-slate-50"
                >
                  ADMIN
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin("canbo_dc")}
                  className="text-xs py-1.5 px-2 rounded-lg border border-slate-300 hover:bg-slate-50"
                >
                  Cán bộ ĐC
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin("tracuu")}
                  className="text-xs py-1.5 px-2 rounded-lg border border-slate-300 hover:bg-slate-50"
                >
                  Tra cứu
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên</label>
              <input
                required
                value={regForm.full_name}
                onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                placeholder="Nguyễn Văn A"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên đăng nhập</label>
                <input
                  required
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                  placeholder="nguyenvana"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Vai trò đề xuất</label>
              <select
                value={regForm.role}
                onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="VIEWER">VIEWER (Chỉ tra cứu bản đồ)</option>
                <option value="CADASTRE_OFFICER">CADASTRE_OFFICER (Số hóa OCR & đối soát)</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu</label>
                <input
                  type="password"
                  required
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nhập lại mật khẩu</label>
                <input
                  type="password"
                  required
                  value={regForm.confirmPassword}
                  onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg text-sm"
            >
              {busy ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}