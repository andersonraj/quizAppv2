import Link from "next/link";

import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function TeacherHome() {
  const profile = await requireRole("teacher");
  const supabase = await createSupabaseServerClient();

  const { data: access, error: accessError } = await supabase
    .from("teacher_trade_access")
    .select("trade_id")
    .eq("teacher_id", profile.user_id);

  const tradeIds = access?.map((item) => item.trade_id) ?? [];
  const { data: trades, error: tradesError } =
    tradeIds.length > 0
      ? await supabase
          .from("trades")
          .select("id, name, department_id")
          .in("id", tradeIds)
      : { data: [], error: null };

  const deptIds = trades?.map((trade) => trade.department_id) ?? [];
  const { data: departments, error: departmentsError } =
    deptIds.length > 0
      ? await supabase
          .from("departments")
          .select("id, name")
          .in("id", deptIds)
      : { data: [], error: null };

  const deptMap = new Map(departments?.map((dept) => [dept.id, dept.name]) ?? []);
  const debugError = accessError ?? tradesError ?? departmentsError;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">My Trades</h1>
        <p className="text-sm text-muted-foreground">
          Select a trade to open its workspace.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trades?.map((trade) => (
          <Link key={trade.id} href={`/teacher/trades/${trade.id}`}>
            <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{trade.name}</CardTitle>
                  <Badge variant="secondary">{deptMap.get(trade.department_id)}</Badge>
                </div>
                <CardDescription>Open trade workspace</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          </Link>
        ))}
        {!trades?.length && (
          <Card>
            <CardHeader>
              <CardTitle>No trades assigned</CardTitle>
              <CardDescription>
                {debugError
                  ? `Query error: ${debugError.message}`
                  : `Contact an admin to assign trade access. Teacher ID: ${profile.user_id}`}
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
