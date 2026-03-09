import * as React from "react";

import { cn } from "@/lib/utils";

type PageShellProps = {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

export function PageShell({ title, description, children, className }: PageShellProps) {
  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50", className)}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        {(title || description) && (
          <div className="space-y-2">
            {title && <h1 className="text-3xl font-semibold text-slate-900">{title}</h1>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
