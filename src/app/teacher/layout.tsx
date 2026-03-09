import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("teacher");

  return (
    <AppShell
      title="Teacher Workspace"
      userName={`${profile.first_name} ${profile.last_name}`}
      navItems={[{ label: "My Trades", href: "/teacher" }]}
    >
      {children}
    </AppShell>
  );
}
