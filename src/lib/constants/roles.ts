export const USER_ROLES = {
  CITIZEN: "citizen",
  GOVERNMENT: "government",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  citizen: "Warga",
  government: "Instansi",
  admin: "Super Admin",
};
