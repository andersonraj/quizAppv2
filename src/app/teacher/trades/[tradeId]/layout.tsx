import { notFound } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function TradeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  const profile = await requireRole("teacher");
  const supabase = await createSupabaseServerClient();

  const { data: access } = await supabase
    .from("teacher_trade_access")
    .select("id")
    .eq("teacher_id", profile.user_id)
    .eq("trade_id", resolvedParams.tradeId)
    .single();

  if (!access) {
    notFound();
  }

  const { data: trade } = await supabase
    .from("trades")
    .select("name")
    .eq("id", resolvedParams.tradeId)
    .single();

  return (
    <AppShell
      title={trade?.name ?? "Trade Workspace"}
      userName={`${profile.first_name} ${profile.last_name}`}
      navItems={[
        { label: "Dashboard", href: `/teacher/trades/${resolvedParams.tradeId}` },
        { label: "Students", href: `/teacher/trades/${resolvedParams.tradeId}/students` },
        { label: "Question Bank", href: `/teacher/trades/${resolvedParams.tradeId}/questions` },
        { label: "Upload Questions", href: `/teacher/trades/${resolvedParams.tradeId}/upload` },
        { label: "Create Quiz", href: `/teacher/trades/${resolvedParams.tradeId}/create-quiz` },
        { label: "Results", href: `/teacher/trades/${resolvedParams.tradeId}/results` },
      ]}
    >
      {children}
    </AppShell>
  );
}
