import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";
import { LoginForm } from "@/app/login/login-form";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <PageShell title="Welcome back" description="Login to access your dashboard.">
      <div className="flex flex-col items-center gap-6">
        <LoginForm />
        <Button asChild variant="link">
          <Link href="/register">Need a student account? Register here.</Link>
        </Button>
      </div>
    </PageShell>
  );
}
