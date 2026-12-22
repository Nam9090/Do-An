// API truy vấn thửa đất GeoJSON & đối soát
import axiosClient from "./axiosClient";

export const fetchParcelsGeoJson = (params = {}) =>
  axiosClient.get("/parcels/", { params });