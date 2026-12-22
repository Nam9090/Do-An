// Trang đối soát sai lệch & xuất báo cáo Excel
import { useState } from "react";

const INITIAL_ROWS = [
  { ma_thua: "LM-12-45", seri: "AA 123456", dt_ho_so: 420.0, dt_ban_do: 420.5, trang_thai: "Khớp" },
  { ma_thua: "LM-12-46", seri: "BC 12345678", dt_ho_so: 615.0, dt_ban_do: 590.2, trang_thai: "Lệch diện tích" },
  { ma_thua: "LM-12-47", seri: "AD 654321", dt_ho_so: 300.0, dt_ban_do: 300.0, trang_thai: "Khớp" },
];

export default function AuditReportPage() {
  const [onlyDiff, setOnlyDiff] = useState(false);

  const rows = INITIAL_ROWS.map((r) => ({
    ...r,
    chenh_lech: Number((r.dt_ban_do - r.dt_ho_so).toFixed(2)),
  })).filter((r) => (!onlyDiff ? true : Math.abs(r.chenh_lech) > 1));

  const exportCsv = () => {
    const header = "ma_thua,seri,dt_ho_so,dt_ban_do,chenh_lech,trang_thai";
    const lines = rows.map(
      (r) => `${r.ma_thua},"${r.seri}",${r.dt_ho_so},${r.dt_ban_do},${r.chenh_lech},"${r.trang_thai}"`
    );
    const blob = new Blob(["\uFEFF" + [header, ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doi_soat_dia_chinh.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Đối soát hồ sơ & bản đồ số</h2>
          <p className="text-sm text-slate-500">Kiểm tra chênh lệch diện tích và xuất báo cáo phục vụ tổng hợp.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm flex items-center gap-2 text-slate-700">
            <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
            Chỉ hiện thửa lệch &gt; 1 m²
          </label>
          <button
            onClick={exportCsv}
            className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-lg text-sm font-medium"
          >
            Xuất CSV (mở Excel)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-50 text-left border-b border-slate-200">
              <th className="py-2.5 px-3">Mã thửa</th>
              <th className="py-2.5 px-3">Số seri</th>
              <th className="py-2.5 px-3">DT hồ sơ (m²)</th>
              <th className="py-2.5 px-3">DT bản đồ (m²)</th>
              <th className="py-2.5 px-3">Chênh lệch</th>
              <th className="py-2.5 px-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ma_thua} className="border-b border-slate-100">
                <td className="py-2.5 px-3 font-medium">{r.ma_thua}</td>
                <td className="py-2.5 px-3">{r.seri}</td>
                <td className="py-2.5 px-3">{r.dt_ho_so}</td>
                <td className="py-2.5 px-3">{r.dt_ban_do}</td>
                <td className="py-2.5 px-3">{r.chenh_lech}</td>
                <td className="py-2.5 px-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      Math.abs(r.chenh_lech) > 1
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {r.trang_thai}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}