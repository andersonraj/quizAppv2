import { validateQuizEligibility } from "@/lib/quizzes/validate-quiz";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { startQuizAttemptAction } from "@/app/student/actions";

export default async function QuizCodePage({
  searchParams,
}: {
  searchParams?: Promise<{ code?: string }>;
}) {
  const profile = await requireRole("student");
  const supabase = await createSupabaseServerClient();
  const { code: rawCode } = (await searchParams) ?? {};
  const code = rawCode?.trim().toUpperCase();

  const { data: student } = await supabase
    .from("student_profiles")
    .select("trade_id, department_id")
    .eq("user_id", profile.user_id)
    .single();

  let quizData: {
    id: string;
    name: string | null;
    settings: Record<string, unknown>;
    starts_at: string | null;
    ends_at: string | null;
    attempts_allowed: number;
    is_active: boolean;
    trade_id: string;
  } | null = null;
  let validationError: string | null = null;
  let units: { name: string }[] = [];
  let questionCount = 0;

  if (code) {
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, name, settings, starts_at, ends_at, attempts_allowed, is_active, trade_id")
      .eq("code", code)
      .single();

    if (quizError || !quiz || !student) {
      validationError = "Quiz code not found.";
    } else {
      const { count: attemptsUsed = 0 } = await supabase
        .from("attempts")
        .select("id", { count: "exact", head: true })
        .eq("quiz_id", quiz.id)
        .eq("student_id", profile.user_id);

      const eligibility = validateQuizEligibility({
        isActive: quiz.is_active,
        tradeId: quiz.trade_id,
        studentTradeId: student.trade_id,
        startsAt: quiz.starts_at,
        endsAt: quiz.ends_at,
        attemptsAllowed: quiz.attempts_allowed ?? 0,
        attemptsUsed: attemptsUsed ?? 0,
      });

      if (!eligibility.ok) {
        validationError = eligibility.reason ?? "Quiz not available.";
      } else {
        quizData = quiz;
        const { data: quizUnits } = await supabase
          .from("quiz_units")
          .select("unit_id")
          .eq("quiz_id", quiz.id);
        if (quizUnits?.length) {
          const unitIds = quizUnits.map((unit) => unit.unit_id);
          const { data: unitRows } = await supabase
            .from("units")
            .select("name")
            .in("id", unitIds);
          units = unitRows ?? [];
        }
        const { count } = await supabase
          .from("quiz_questions")
          .select("question_id", { count: "exact", head: true })
          .eq("quiz_id", quiz.id);
        questionCount = count ?? 0;
      }
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Enter Quiz Code</CardTitle>
          <CardDescription>Enter the code provided by your teacher.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4 md:flex-row" method="get">
            <Input name="code" placeholder="Quiz code" defaultValue={code ?? ""} />
            <Button type="submit">Validate Code</Button>
          </form>
          {validationError && (
            <p className="mt-3 text-sm text-destructive">{validationError}</p>
          )}
        </CardContent>
      </Card>

      {quizData && (
        <Card>
          <CardHeader>
            <CardTitle>Quiz Overview</CardTitle>
            <CardDescription>{quizData.name ?? "Teacher Quiz"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Units: {units.map((unit) => unit.name).join(", ") || "Multiple units"}</p>
            <p>Questions: {questionCount}</p>
            <p>
              Time limit:{" "}
              {(quizData.settings as { time_limit_minutes?: number })?.time_limit_minutes ??
                "No limit"}{" "}
              minutes
            </p>
            <p>
              Attempts allowed:{" "}
              {quizData.attempts_allowed === 0 ? "Unlimited" : quizData.attempts_allowed}
            </p>
            <form action={startQuizAttemptAction as unknown as string} className="pt-2">
              <input type="hidden" name="quiz_id" value={quizData.id} />
              <Button type="submit">Start Quiz</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
