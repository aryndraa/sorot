import type { Metadata } from "next";
import { MOCK_USER_PROFILE } from "@/lib/constants/mock-user-dashboard";
import { UserProfileView } from "@/components/user/user-profile-view";

export const metadata: Metadata = {
  title: "Profil Saya — SOROT",
  description: "Kelola informasi pribadi dan keamanan akun warga Anda di platform SOROT.",
};

export default function UserProfilePage() {
  return <UserProfileView initialProfile={MOCK_USER_PROFILE} />;
}
