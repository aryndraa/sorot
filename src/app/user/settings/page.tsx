import { redirect } from "next/navigation";

export default function UserSettingsRedirectPage() {
  redirect("/user/profile");
}
