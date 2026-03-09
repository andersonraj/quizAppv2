import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

export default async function StudentDashboard() {
  const profile = await requireRole("student");
  const supabase = await createSupabaseServerClient();

  const { data: studentProfile } = await supabase
    .from("student_profiles")
    .select("student_number, department_id, trade_id")
    .eq("user_id", profile.user_id)
    .single();

  const { data: department } = await supabase
    .from("departments")
    .select("name")
    .eq("id", studentProfile?.department_id ?? "")
    .single();

  const { data: trade } = await supabase
    .from("trades")
    .select("name")
    .eq("id", studentProfile?.trade_id ?? "")
    .single();

  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, score, total, submitted_at, mode")
    .eq("student_id", profile.user_id)
    .order("submitted_at", { ascending: false })
    .limit(3);

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {profile.first_name} {profile.last_name}
          </CardTitle>
          <CardDescription>Student number: {studentProfile?.student_number}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-muted-foreground">
          <p>Department: {department?.name ?? "-"}</p>
          <p>Trade: {trade?.name ?? "-"}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Enter Quiz Code</CardTitle>
            <CardDescription>Take a teacher-provided quiz.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/student/quiz-code">Enter Code</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Practice by Unit</CardTitle>
            <CardDescription>Build confidence with targeted practice.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/student/practice">Start Practice</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Attempts</CardTitle>
          <CardDescription>Your latest quiz activity.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {attempts?.length ? (
            attempts.map((attempt) => (
              <div key={attempt.id} className="flex items-center justify-between text-sm">
                <span>
                  {attempt.mode === "practice" ? "Practice" : "Quiz"} •{" "}
                  {attempt.score ?? 0}/{attempt.total}
                </span>
                {attempt.submitted_at && (
                  <span className="text-muted-foreground">
                    {new Date(attempt.submitted_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No attempts yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
