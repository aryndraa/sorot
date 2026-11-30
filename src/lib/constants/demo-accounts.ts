import type { UserRole } from "@/lib/constants/roles";

export interface DemoAccount {
  id: string;
  label: string;
  role: UserRole;
  email: string;
  password: string;
  redirectTo: string;
}

/**
 * Local demo accounts for judging and testing (NFR-15).
 * Never store production admin credentials or secret keys here (NFR-17).
 */
export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    id: "demo-citizen",
    label: "Warga Bali",
    role: "citizen",
    email: "warga.demo@sorot.id",
    password: "DemoUser2026!",
    redirectTo: "/user/dashboard",
  },
  {
    id: "demo-government",
    label: "Dinas PUPR",
    role: "government",
    email: "instansi.demo@sorot.id",
    password: "DemoInstansi2026!",
    redirectTo: "/government/dashboard",
  },
  {
    id: "demo-admin",
    label: "Super Admin",
    role: "admin",
    email: "admin.demo@sorot.id",
    password: "DemoAdmin2026!",
    redirectTo: "/admin/dashboard",
  },
] as const;

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case "government":
      return "/government/dashboard";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/user/dashboard";
  }
}
