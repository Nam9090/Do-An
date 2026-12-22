import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import { fetchParcelsGeoJson } from "../api/parcelApi";

const FALLBACK_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        ma_thua: "LM-12-45",
        to_ban_do: "12",
        thua_dat: "45",
        chu_su_dung: "Nguyễn Văn A",
        dien_tich_m2: 420,
        loai_dat: "ONT + CLN",
        trang_thai: "Khớp hồ sơ",
      },
      geometry: {
        type: "Polygon",
        coordinates: [[[107.185, 21.385], [107.188, 21.385], [107.188, 21.387], [107.185, 21.387], [107.185, 21.385]]],
      },
    },
    {
      type: "Feature",
      properties: {
        ma_thua: "LM-12-46",
        to_ban_do: "12",
        thua_dat: "46",
        chu_su_dung: "Trần Thị B",
        dien_tich_m2: 615,
        loai_dat: "LUC",
        trang_thai: "Lệch diện tích",
      },
      geometry: {
        type: "Polygon",
        coordinates: [[[107.188, 21.385], [107.191, 21.385], [107.191, 21.387], [107.188, 21.387], [107.188, 21.385]]],
      },
    },
  ],
};

const formatArea = (value) =>
  Number(value || 0).toLocaleString("vi-VN", { maximumFractionDigits: 2 });

function MapController({ focusTarget, resetSeq, allData }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (!focusTarget?.feature?.geometry) return;
    const layer = L.geoJSON(focusTarget.feature);
    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.flyToBounds(bounds.pad(0.6), { maxZoom: 18, duration: 0.6 });
    }
  }, [focusTarget, map]);

  useEffect(() => {
    if (resetSeq === 0 || !allData?.features?.length) return;
    const layer = L.geoJSON(allData);
    const bounds = layer.getBounds();
    if (bounds.isValid()) {
      map.flyToBounds(bounds.pad(0.6), { maxZoom: 17, duration: 0.6 });
    }
  }, [resetSeq, allData, map]);

  return null;
}

export default function WebGisMapPage() {
  const [geojson, setGeojson] = useState(FALLBACK_GEOJSON);
  const [query, setQuery] = useState("");
  const [selectedFeature, setSelectedFeature] = useState(FALLBACK_GEOJSON.features[0]);
  const [focusTarget, setFocusTarget] = useState(null);
  const [resetSeq, setResetSeq] = useState(0);
  const [sourceNote, setSourceNote] = useState("Đang dùng GeoJSON mẫu (fallback)");
  const geoJsonRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchParcelsGeoJson()
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        if (data?.type === "FeatureCollection" && Array.isArray(data.features) && data.features.length > 0) {
          setGeojson(data);
          setSelectedFeature(data.features[0]);
          setSourceNote("Đã đồng bộ từ FastAPI /api/parcels/");
        }
      })
      .catch(() => {
        if (active) setSourceNote("Backend chưa có dữ liệu DB — đang hiển thị mẫu");
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredGeojson = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return geojson;
    return {
      ...geojson,
      features: geojson.features.filter((f) => {
        const p = f.properties || {};
        return `${p.ma_thua || ""} ${p.to_ban_do || ""} ${p.thua_dat || ""} ${p.chu_su_dung || ""}`
          .toLowerCase()
          .includes(q);
      }),
    };
  }, [geojson, query]);

  // Tính tổng diện tích của các thửa đang hiển thị
  const totalAreaM2 = useMemo(() => {
    return (filteredGeojson.features || []).reduce((sum, f) => {
      const val = Number(f?.properties?.dien_tich_m2);
      return sum + (Number.isFinite(val) ? val : 0);
    }, 0);
  }, [filteredGeojson]);

  const focusParcel = (feature) => {
    if (!feature) return;
    setSelectedFeature(feature);
    setFocusTarget({ feature, nonce: Date.now() });
  };

  const styleFeature = (feature) => {
    const isDiff = feature?.properties?.trang_thai === "Lệch diện tích";
    const isSelected =
      selectedFeature?.properties?.ma_thua &&
      feature?.properties?.ma_thua === selectedFeature.properties.ma_thua;
    return {
      color: isSelected ? "#0f172a" : isDiff ? "#dc2626" : "#047857",
      weight: isSelected ? 3.5 : 2,
      fillColor: isDiff ? "#fca5a5" : "#6ee7b7",
      fillOpacity: isSelected ? 0.65 : 0.4,
    };
  };

  // Gắn nhãn chữ xanh ngay trên thửa đất (tên chủ sở hữu + diện tích thửa)
  const onEachFeature = (feature, layer) => {
    const p = feature?.properties || {};
    const owner = p.chu_su_dung || "Chưa rõ chủ";
    const area = `${formatArea(p.dien_tich_m2)} m²`;

    layer.bindTooltip(`<div>${owner}</div><div>${area}</div>`, {
      permanent: true,
      direction: "center",
      className: "parcel-label-tooltip",
    });

    layer.on("click", () => setSelectedFeature(feature));
  };

  const selected = selectedFeature?.properties || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-140px)] min-h-[520px]">
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tờ, thửa, mã thửa hoặc chủ sử dụng..."
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-72 max-w-full"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-blue-700 tabular-nums">
              Tổng diện tích: {formatArea(totalAreaM2)} m²
            </span>
            <span className="text-xs text-slate-500">{sourceNote}</span>
          </div>
        </div>

        <div className="flex-1 min-h-[420px]">
          <MapContainer center={[21.386, 107.188]} zoom={16} className="h-full w-full">
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController
              focusTarget={focusTarget}
              resetSeq={resetSeq}
              allData={filteredGeojson}
            />
            <GeoJSON
              ref={geoJsonRef}
              key={`${query}-${filteredGeojson.features.length}-${selected?.ma_thua || ""}`}
              data={filteredGeojson}
              style={styleFeature}
              onEachFeature={onEachFeature}
            />
          </MapContainer>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 overflow-auto flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900">Thông tin thửa đất</h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => focusParcel(selectedFeature)}
                disabled={!selectedFeature}
                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-medium"
              >
                Trỏ tới thửa
              </button>
              <button
                type="button"
                onClick={() => setResetSeq((n) => n + 1)}
                className="px-2 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs"
              >
                Toàn bộ
              </button>
            </div>
          </div>

          {selected ? (
            <dl className="mt-3 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between"><dt className="text-slate-500">Mã thửa</dt><dd className="font-medium">{selected.ma_thua}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Tờ / Thửa</dt><dd className="font-medium">{selected.to_ban_do} / {selected.thua_dat}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Chủ sử dụng</dt><dd className="font-medium">{selected.chu_su_dung}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Diện tích</dt><dd className="font-medium">{selected.dien_tich_m2} m²</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Tổng diện tích lớp</dt><dd className="font-semibold text-blue-700">{formatArea(totalAreaM2)} m²</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Loại đất</dt><dd className="font-medium">{selected.loai_dat}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Đối soát</dt><dd className="font-medium">{selected.trang_thai}</dd></div>
            </dl>
          ) : (
            <p className="text-sm text-slate-500 mt-3">Chọn một thửa trên bản đồ để xem chi tiết.</p>
          )}
        </div>

        <div className="border-t border-slate-200 pt-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
            Danh sách thửa ({filteredGeojson.features.length})
          </div>
          <div className="space-y-1.5">
            {filteredGeojson.features.map((f, idx) => {
              const p = f.properties || {};
              const active = p.ma_thua === selected?.ma_thua;
              return (
                <button
                  key={`${p.ma_thua || idx}-${idx}`}
                  type="button"
                  onClick={() => focusParcel(f)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between transition ${
                    active
                      ? "border-emerald-600 bg-emerald-50 text-emerald-950 font-medium"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <span>
                    {p.ma_thua} · Tờ {p.to_ban_do}/Thửa {p.thua_dat}
                  </span>
                  <span className="text-slate-500 tabular-nums">{p.dien_tich_m2} m²</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}