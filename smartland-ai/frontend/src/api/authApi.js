// API xác thực & quản lý người dùng
import axiosClient from "./axiosClient";

export const loginApi = (payload) => axiosClient.post("/auth/login", payload);
export const registerApi = (payload) => axiosClient.post("/auth/register", payload);
export const getMeApi = () => axiosClient.get("/auth/me");
export const listUsersApi = () => axiosClient.get("/auth/users");
export const updateUserRoleApi = (username, payload) =>
  axiosClient.patch(`/auth/users/${encodeURIComponent(username)}/role`, payload);