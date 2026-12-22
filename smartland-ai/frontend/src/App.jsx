import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { fetchParcelsGeoJson } from "./api/parcelApi";
import WebGisMapPage from "./pages/WebGisMapPage";
import DigitizationPage from "./pages/DigitizationPage";
import AuditReportPage from "./pages/AuditReportPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import LoginPage from "./pages/LoginPage";
import ParcelChatBot from "./components/ParcelChatBot";

const NAV_ITEMS = [
  { id: "map", label: "Tra cứu thửa đất", roles: ["VIEWER", "OFFICER", "ADMIN"] },
  { id: "chat", label: "AI ChatBot thửa đất", roles: ["VIEWER", "OFFICER", "ADMIN"] },
  { id: "ocr", label: "Số hóa AI/OCR", roles: ["OFFICER", "ADMIN"] },
  { id: "audit", label: "Đối soát & Báo cáo", roles: ["OFFICER", "ADMIN"] },
  { id: "admin", label: "Quản trị RBAC", roles: ["ADMIN"] },
];

function normalizeRole(role) {
  const r = String(role || "VIEWER").trim().toUpperCase();
  if (r === "TRA CỨU" || r === "TRACUU" || r === "NGƯỜI XEM") return "VIEWER";
  if (r === "CÁN BỘ ĐỊA CHÍNH" || r === "CANBO") return "OFFICER";
  return r;
}

function Shell() {
  const { user, loading, mode, logout } = useAuth();
  const [page, setPage] = useState("map");
  const [collapsed, setCollapsed] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [sharedGeojson, setSharedGeojson] = useState(null);
  const [selectedParcel, setSelectedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    fetchParcelsGeoJson()
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        if (data?.type === "FeatureCollection" && Array.isArray(data.features)) {
          setSharedGeojson(data);
          if (data.features[0]?.properties) {
            setSelectedParcel(data.features[0].properties);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-sm text-slate-500">
        Đang tải phiên...
      </div>
    );
  }

  if (!user || showAuthModal) {
    return (
      <div className="min-h-screen bg-slate-100 p-6">
        {user && (
          <div className="max-w-lg mx-auto mb-3 flex justify-end">
            <button
              onClick={() => setShowAuthModal(false)}
              className="text-xs text-slate-600 hover:text-slate-900 underline"
            >
              Quay lại hệ thống
            </button>
          </div>
        )}
        <LoginPage
          onSuccess={(target) => {
            setShowAuthModal(false);
            setPage(target || "map");
          }}
        />
      </div>
    );
  }

  const currentRole = normalizeRole(user.role);
  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(currentRole));
  const currentPage = allowedNav.some((n) => n.id === page) ? page : "map";
  const currentTitle = allowedNav.find((n) => n.id === currentPage)?.label || "SmartLand AI";

  const handleSelectParcelByCode = (code) => {
    const found = (sharedGeojson?.features || []).find(
      (f) => String(f?.properties?.ma_thua || "").toLowerCase() === String(code || "").toLowerCase()
    );
    if (found?.properties) setSelectedParcel(found.properties);
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex text-slate-800">
      <aside
        className={`${
          collapsed ? "w-20" : "w-60"
        } bg-slate-900 text-slate-100 flex flex-col justify-between transition-all duration-200 shrink-0`}
      >
        <div>
          <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
            {!collapsed && (
              <div>
                <div className="text-sm font-bold tracking-wide text-teal-400">SmartLand AI</div>
                <div className="text-[11px] text-slate-400">WebGIS Địa chính</div>
              </div>
            )}
            <button
              onClick={() => setCollapsed((v) => !v)}
              className="text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              title="Thu gọn thanh bên"
            >
              {collapsed ? ">>" : "<<"}
            </button>
          </div>

          <nav className="p-2.5 space-y-1">
            {allowedNav.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  currentPage === item.id
                    ? "bg-teal-600 text-white font-medium shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/80"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current opacity-80 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
          {!collapsed && (
            <div className="bg-slate-800/70 rounded-lg p-2.5">
              <div className="font-medium text-slate-100 truncate">{user.full_name}</div>
              <div className="text-teal-300 mt-0.5">{currentRole}</div>
            </div>
          )}
          <button
            onClick={() => setShowAuthModal(true)}
            className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            {collapsed ? "Auth" : "Đăng nhập / Đăng ký"}
          </button>
          <button
            onClick={logout}
            className="w-full py-1.5 rounded-lg border border-slate-700 hover:bg-red-950/60 text-slate-300"
          >
            {collapsed ? "Out" : "Đăng xuất"}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-semibold text-slate-900">{currentTitle}</h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-600">
              Chế độ: {mode === "api" ? "API JWT" : "Demo"}
            </span>
          </div>
          <div className="text-xs text-slate-500 tabular-nums">API: localhost:8000</div>
        </header>

        <main className="flex-1 p-4 overflow-auto">
          {currentPage === "map" && <WebGisMapPage />}
          {currentPage === "chat" && (
            <ParcelChatBot
              geojson={sharedGeojson}
              selectedParcel={selectedParcel}
              onSelectParcelByCode={handleSelectParcelByCode}
            />
          )}
          {currentPage === "ocr" && currentRole !== "VIEWER" && <DigitizationPage />}
          {currentPage === "audit" && currentRole !== "VIEWER" && <AuditReportPage />}
          {currentPage === "admin" && currentRole === "ADMIN" && <AdminUsersPage />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}