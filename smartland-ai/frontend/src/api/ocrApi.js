// API upload hồ sơ & nhận kết quả bóc tách AI/OCR
import axiosClient from "./axiosClient";

export const extractDocumentApi = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosClient.post("/ocr/extract", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};