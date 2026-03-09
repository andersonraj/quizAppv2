import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("admin");

  return (
    <AppShell
      title="Admin Console"
      userName={`${profile.first_name} ${profile.last_name}`}
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Users", href: "/admin/users" },
        { label: "Teacher Access", href: "/admin/teacher-access" },
        { label: "Master Data", href: "/admin/master-data" },
        { label: "Students", href: "/admin/students" },
      ]}
    >
      {children}
    </AppShell>
  );
}
