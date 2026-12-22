export const ROLES = {
  VIEWER: "VIEWER",
  OFFICER: "OFFICER",
  ADMIN: "ADMIN",
};

export const NAV_ITEMS = [
  {
    key: "map",
    label: "Tra cứu thửa đất",
    roles: [ROLES.VIEWER, ROLES.OFFICER, ROLES.ADMIN],
  },
  {
    key: "chat",
    label: "AI ChatBot thửa đất",
    roles: [ROLES.VIEWER, ROLES.OFFICER, ROLES.ADMIN],
  },
  {
    key: "ocr",
    label: "OCR & Trích xuất",
    roles: [ROLES.OFFICER, ROLES.ADMIN],
  },
  {
    key: "upload",
    label: "Đẩy dữ liệu & Đối soát",
    roles: [ROLES.OFFICER, ROLES.ADMIN],
  },
  {
    key: "rbac",
    label: "Quản lý phân quyền",
    roles: [ROLES.ADMIN],
  },
];

export function getAllowedNavItems(role) {
  const normalized = (role || ROLES.VIEWER).toUpperCase();
  return NAV_ITEMS.filter((item) => item.roles.includes(normalized));
}