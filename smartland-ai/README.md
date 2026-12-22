# SmartLand AI
Hệ thống GIS tích hợp AI hỗ trợ số hóa, quản lý và phân tích dữ liệu địa chính.

## Cấu trúc dự án
- `backend/`: FastAPI + PostgreSQL/PostGIS + AI/OCR + GeoPandas
- `frontend/`: ReactJS + Vite + Tailwind CSS + WebGIS
- `database/`: Kịch bản khởi tạo PostGIS và dữ liệu mẫu
- `sample_data/`: Bản đồ số mẫu (GeoJSON/Shapefile) và hồ sơ kiểm thử (GCN, TBXN, CCCD)
- `docs/`: Tài liệu thiết kế (UML, ERD, kịch bản kiểm thử)

## Hướng dẫn chạy nhanh
### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
