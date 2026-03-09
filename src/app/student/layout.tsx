import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("student");

  return (
    <AppShell
      title="Student Portal"
      userName={`${profile.first_name} ${profile.last_name}`}
      navItems={[
        { label: "Dashboard", href: "/student" },
        { label: "Enter Quiz Code", href: "/student/quiz-code" },
        { label: "Practice by Unit", href: "/student/practice" },
      ]}
    >
      {children}
    </AppShell>
  );
}
