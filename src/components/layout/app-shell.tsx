import Link from "next/link";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
};

type AppShellProps = {
  title: string;
  userName: string;
  navItems?: NavItem[];
  children: React.ReactNode;
};

export function AppShell({ title, userName, navItems = [], children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              CTS/CITS Quiz Portal
            </span>
            <span className="text-lg font-semibold text-slate-900">{title}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{userName}</span>
            <form action={logoutAction}>
              <Button size="sm" variant="outline" type="submit">
                Sign out
              </Button>
            </form>
          </div>
        </div>
        {navItems.length > 0 && (
          <div className="border-t bg-white">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-3 px-6 py-3 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
