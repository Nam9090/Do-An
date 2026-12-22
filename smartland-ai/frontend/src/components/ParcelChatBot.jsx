import { useMemo, useState } from "react";

const formatArea = (value) =>
  Number(value || 0).toLocaleString("vi-VN", { maximumFractionDigits: 2 });

function answerParcelQuestion(question, geojson, selectedParcel) {
  const q = question.trim().toLowerCase();
  const features = geojson?.features || [];

  if (!q) return "Bạn hãy nhập câu hỏi về thửa đất (ví dụ: diện tích, chủ sử dụng, tổng diện tích, lệch hồ sơ).";

  if (q.includes("tổng diện tích") || q.includes("tong dien tich")) {
    const total = features.reduce((sum, f) => sum + (Number(f?.properties?.dien_tich_m2) || 0), 0);
    return `Hiện có ${features.length} thửa trong lớp, tổng diện tích là ${formatArea(total)} m².`;
  }

  const matched = features.find((f) => {
    const p = f?.properties || {};
    const code = `${p.ma_thua || ""} ${p.to_ban_do || ""}/${p.thua_dat || ""}`.toLowerCase();
    return p.ma_thua && q.includes(String(p.ma_thua).toLowerCase()) || (p.thua_dat && q.includes(`thửa ${p.thua_dat}`));
  });

  const target = matched?.properties || selectedParcel;
  if (!target) {
    return "Chưa có dữ liệu thửa đất để tra cứu.";
  }

  if (q.includes("chủ") || q.includes("chu")) {
    return `Thửa ${target.ma_thua} (Tờ ${target.to_ban_do}/Thửa ${target.thua_dat}) do ${target.chu_su_dung} đứng tên.`;
  }
  if (q.includes("diện tích") || q.includes("dien tich")) {
    return `Thửa ${target.ma_thua} có diện tích ${formatArea(target.dien_tich_m2)} m², loại đất ${target.loai_dat}.`;
  }
  if (q.includes("đối soát") || q.includes("lệch") || q.includes("lech")) {
    return `Trạng thái đối soát của thửa ${target.ma_thua}: ${target.trang_thai}.`;
  }

  return `Thửa ${target.ma_thua} (Tờ ${target.to_ban_do}/Thửa ${target.thua_dat}): chủ sử dụng ${target.chu_su_dung}, diện tích ${formatArea(target.dien_tich_m2)} m², loại đất ${target.loai_dat}, trạng thái "${target.trang_thai}".`;
}

export default function ParcelChatBot({ geojson, selectedParcel, onSelectParcelByCode }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Xin chào! Tôi là AI ChatBot tra cứu thửa đất. Bạn có thể hỏi về chủ sử dụng, diện tích, tổng diện tích hoặc trạng thái đối soát.",
    },
  ]);

  const quickPrompts = useMemo(
    () => [
      "Tổng diện tích các thửa hiện tại?",
      selectedParcel ? `Thửa ${selectedParcel.ma_thua} diện tích bao nhiêu?` : "Thông tin thửa đang chọn",
      "Trạng thái đối soát của thửa này?",
    ],
    [selectedParcel]
  );

  const sendQuestion = (text) => {
    const content = text.trim();
    if (!content) return;

    const reply = answerParcelQuestion(content, geojson, selectedParcel);
    const found = (geojson?.features || []).find(
      (f) => f?.properties?.ma_thua && content.toLowerCase().includes(String(f.properties.ma_thua).toLowerCase())
    );
    if (found?.properties?.ma_thua) {
      onSelectParcelByCode?.(found.properties.ma_thua);
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", text: content },
      { role: "assistant", text: reply },
    ]);
    setInput("");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-[calc(100vh-150px)] min-h-[500px]">
      <div className="px-4 py-3 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900">AI ChatBot hỏi về thửa đất</h3>
        <p className="text-xs text-slate-500">
          Ngữ cảnh hiện tại: {selectedParcel ? `${selectedParcel.ma_thua} — ${selectedParcel.chu_su_dung}` : "Chưa chọn thửa"}
        </p>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-auto bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-800"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="px-4 py-2 border-t border-slate-100 flex flex-wrap gap-1.5">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="p-3 border-t border-slate-200 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi về mã thửa, diện tích, chủ sử dụng..."
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium"
        >
          Gửi
        </button>
      </form>
    </div>
  );
}