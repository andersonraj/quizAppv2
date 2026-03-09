import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function AdminOverview() {
  const supabase = await createSupabaseServerClient();

  const { count: userCount = 0 } = await supabase
    .from("profiles")
    .select("user_id", { count: "exact", head: true });

  const { count: tradeCount = 0 } = await supabase
    .from("trades")
    .select("id", { count: "exact", head: true });

  const { count: unitCount = 0 } = await supabase
    .from("units")
    .select("id", { count: "exact", head: true });

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>{userCount}</CardTitle>
          <CardDescription>Users</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{tradeCount}</CardTitle>
          <CardDescription>Trades</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{unitCount}</CardTitle>
          <CardDescription>Units</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
