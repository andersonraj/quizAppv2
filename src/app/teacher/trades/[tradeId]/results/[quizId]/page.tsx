import Link from "next/link";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function QuizResultsDetail({
  params,
}: {
  params:
  | { tradeId: string; quizId: string }
  | Promise<{ tradeId: string; quizId: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, name, code, settings, attempts_allowed")
    .eq("id", resolvedParams.quizId)
    .single();

  const { data: attempts } = await supabase
    .from("attempts")
    .select("id, score, total, submitted_at, student_id, student_profiles(student_number, profiles(first_name, last_name))")
    .eq("quiz_id", resolvedParams.quizId)
    .order("submitted_at", { ascending: false });

  const { data: answerStats } = await supabase
    .from("attempt_answers")
    .select("question_id, is_correct, questions(question_text, unit_id, units(name)), attempts!inner(quiz_id)")
    .eq("attempts.quiz_id", resolvedParams.quizId);

  const questionStats = new Map<
    string,
    { question: string; total: number; wrong: number; unitName?: string | null }
  >();
  answerStats?.forEach((entry) => {
    const q = Array.isArray(entry.questions) ? entry.questions[0] : entry.questions;
    const questionText = q?.question_text ?? "Question";
    const u = Array.isArray(q?.units) ? q.units[0] : q?.units;
    const unitName = u?.name ?? null;

    const current = questionStats.get(entry.question_id) ?? {
      question: questionText,
      total: 0,
      wrong: 0,
      unitName,
    };
    current.total += 1;
    if (entry.is_correct === false) {
      current.wrong += 1;
    }
    questionStats.set(entry.question_id, current);
  });

  const mostMissed = Array.from(questionStats.values())
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 5);

  const unitStats = new Map<string, { unit: string; total: number; correct: number }>();
  answerStats?.forEach((entry) => {
    const q = Array.isArray(entry.questions) ? entry.questions[0] : entry.questions;
    const u = Array.isArray(q?.units) ? q.units[0] : q?.units;
    const unitName = u?.name ?? "Unknown Unit";

    const stat = unitStats.get(unitName) ?? { unit: unitName, total: 0, correct: 0 };
    stat.total += 1;
    if (entry.is_correct) {
      stat.correct += 1;
    }
    unitStats.set(unitName, stat);
  });
  const unitAccuracy = Array.from(unitStats.values()).map((stat) => ({
    ...stat,
    accuracy: stat.total ? Math.round((stat.correct / stat.total) * 100) : 0,
  }));

  const average =
    attempts && attempts.length
      ? Math.round(
        (attempts.reduce((sum, attempt) => sum + (attempt.score ?? 0), 0) /
          attempts.length) *
        10
      ) / 10
      : 0;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>{quiz?.name ?? "Quiz Results"}</CardTitle>
            <p className="text-sm text-muted-foreground">Quiz code: {quiz?.code}</p>
          </div>
          <Button asChild variant="outline">
            <Link href={`/teacher/trades/${resolvedParams.tradeId}/results/${resolvedParams.quizId}/export`}>
              Export CSV
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6 text-sm text-muted-foreground">
          <div>
            <p className="text-lg font-semibold text-foreground">{attempts?.length ?? 0}</p>
            <p>Attempts</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{average}</p>
            <p>Average score</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Student Attempts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Submitted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attempts?.map((attempt) => {
                const sp = Array.isArray(attempt.student_profiles)
                  ? attempt.student_profiles[0]
                  : attempt.student_profiles;
                const p = Array.isArray(sp?.profiles) ? sp.profiles[0] : sp?.profiles;

                return (
                  <TableRow key={attempt.id}>
                    <TableCell>
                      {p?.first_name} {p?.last_name} ({sp?.student_number})
                    </TableCell>
                    <TableCell>
                      {attempt.score ?? 0}/{attempt.total}
                    </TableCell>
                    <TableCell>
                      {attempt.submitted_at
                        ? new Date(attempt.submitted_at).toLocaleString()
                        : "In progress"}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!attempts?.length && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No attempts yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Most Missed Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {mostMissed.length ? (
              mostMissed.map((item, index) => (
                <div key={`${item.question}-${index}`} className="space-y-1">
                  <p className="text-foreground">{item.question}</p>
                  <p>
                    Missed {item.wrong} of {item.total} • {item.unitName ?? "Unknown Unit"}
                  </p>
                </div>
              ))
            ) : (
              <p>No question stats yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unit Accuracy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            {unitAccuracy.length ? (
              unitAccuracy.map((unit) => (
                <div key={unit.unit} className="flex items-center justify-between">
                  <span>{unit.unit}</span>
                  <span className="text-foreground">{unit.accuracy}%</span>
                </div>
              ))
            ) : (
              <p>No unit stats yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
