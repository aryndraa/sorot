import { requireCitizenAccess } from "@/lib/auth/require-role";
import { UserShell } from "@/components/user/user-shell";

export const dynamic = "force-dynamic";

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireCitizenAccess();
  return <UserShell>{children}</UserShell>;
}
