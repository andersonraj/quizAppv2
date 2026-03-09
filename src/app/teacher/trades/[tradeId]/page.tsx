import Link from "next/link";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function TradeDashboard({
  params,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();

  const { count: studentCount = 0 } = await supabase
    .from("student_profiles")
    .select("user_id", { count: "exact", head: true })
    .eq("trade_id", resolvedParams.tradeId);

  const { count: questionCount = 0 } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("trade_id", resolvedParams.tradeId);

  const { count: quizCount = 0 } = await supabase
    .from("quizzes")
    .select("id", { count: "exact", head: true })
    .eq("trade_id", resolvedParams.tradeId);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{studentCount}</CardTitle>
            <CardDescription>Students enrolled</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{questionCount}</CardTitle>
            <CardDescription>Active questions</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{quizCount}</CardTitle>
            <CardDescription>Quizzes created</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your trade workflow.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href={`/teacher/trades/${resolvedParams.tradeId}/create-quiz`}>Create Quiz</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/teacher/trades/${resolvedParams.tradeId}/upload`}>Upload Questions</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/teacher/trades/${resolvedParams.tradeId}/questions`}>Question Bank</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
