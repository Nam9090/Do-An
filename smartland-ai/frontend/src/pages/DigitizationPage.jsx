// Trang số hóa hồ sơ AI/OCR
import { useState } from "react";
import { extractDocumentApi } from "../api/ocrApi";

export default function DigitizationPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({
    seri_gcn: "AA 123456",
    to_ban_do: "12",
    thua_dat: "45",
    dien_tich: "420.0",
    cccd: "022099001234",
    chu_su_dung: "Nguyễn Văn A",
  });

  const handleExtract = async () => {
    if (!file) {
      setStatus("Chọn file PDF hoặc ảnh GCN/TBXN/CCCD trước.");
      return;
    }
    setLoading(true);
    setStatus("");
    try {
      const res = await extractDocumentApi(file);
      if (res?.data?.fields) {
        setForm((prev) => ({ ...prev, ...res.data.fields }));
      }
      setStatus("Đã nhận kết quả bóc tách từ API /api/ocr/extract.");
    } catch {
      setStatus("API OCR chưa bật logic thật — điền dữ liệu mẫu để kiểm tra form hiệu chỉnh.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Tải hồ sơ địa chính (AI/OCR)</h2>
        <input
          type="file"
          accept=".pdf,image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
        />
        <button
          onClick={handleExtract}
          disabled={loading}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          {loading ? "Đang bóc tách..." : "Chạy OCR & trích xuất"}
        </button>
        {status && <p className="text-sm text-slate-600">{status}</p>}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Hiệu chỉnh trường bóc tách</h2>
        {[
          ["seri_gcn", "Số seri GCN (1 chữ 6 số / 2 chữ 8 số)"],
          ["to_ban_do", "Số tờ bản đồ"],
          ["thua_dat", "Số thửa đất"],
          ["dien_tich", "Diện tích hồ sơ (m²)"],
          ["cccd", "Số CCCD"],
          ["chu_su_dung", "Chủ sử dụng đất"],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
            <input
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm tabular-nums"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setStatus(`Đã xác nhận hồ sơ seri ${form.seri_gcn} (chờ lưu DB).`)}
          className="mt-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Xác nhận dữ liệu chuẩn hóa
        </button>
      </div>
    </div>
  );
}