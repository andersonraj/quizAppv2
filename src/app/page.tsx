import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <PageShell>
      <div className="flex min-h-[70vh] items-center justify-center">
        <Card className="relative w-full max-w-5xl overflow-hidden rounded-3xl border bg-white/90 p-10 shadow-sm">
          <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-amber-200/40 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-56 w-56 rounded-full bg-sky-200/50 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-500">
              Quiz Portal
            </div>
            <h1 className="text-5xl font-semibold text-slate-900">
              A smart quiz hub for students and teachers
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground">
              Launch secure quizzes, practice by unit, and track progress across trades with
              clean dashboards and fast setup.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/register">Student Register</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/teacher">Teacher Workspace</Link>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
