import { notFound } from "next/navigation";

import Link from "next/link";

import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ResultsClient } from "@/app/student/results/results-client";
import { Button } from "@/components/ui/button";
import { retryWrongAction } from "@/app/student/actions";

export default async function StudentResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const profile = await requireRole("student");
  const { attemptId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, score, total, time_taken_seconds, quiz_id, mode, unit_id")
    .eq("id", attemptId)
    .eq("student_id", profile.user_id)
    .single();

  if (!attempt) {
    notFound();
  }

  const { data: answers } = await supabase
    .from("attempt_answers")
    .select("question_id, selected_option")
    .eq("attempt_id", attempt.id);

  const questionIds = answers?.map((answer) => answer.question_id) ?? [];
  const { data: questions } = await supabase
    .from("questions")
    .select(
      "id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation"
    )
    .in("id", questionIds);

  const questionMap = new Map(questions?.map((q) => [q.id, q]) ?? []);
  const review = answers
    ?.map((answer) => {
      const question = questionMap.get(answer.question_id);
      if (!question) return null;
      return {
        ...question,
        selected_option: answer.selected_option,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  let showExplanations = true;
  if (attempt.quiz_id) {
    const { data: quiz } = await supabase
      .from("quizzes")
      .select("settings")
      .eq("id", attempt.quiz_id)
      .single();
    const settings = (quiz?.settings as Record<string, unknown>) ?? {};
    showExplanations = Boolean(settings.show_explanations);
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <form action={retryWrongAction as unknown as string}>
          <input type="hidden" name="attempt_id" value={attempt.id} />
          <Button type="submit" variant="outline">
            Retry Wrong Questions
          </Button>
        </form>
        {attempt.unit_id && (
          <Button asChild variant="outline">
            <Link href={`/student/practice?unit=${attempt.unit_id}`}>Practice this unit</Link>
          </Button>
        )}
      </div>
      <ResultsClient
        results={{
          score: attempt.score ?? 0,
          total: attempt.total ?? 0,
          timeTakenSeconds: attempt.time_taken_seconds,
          review: (review ?? []) as NonNullable<typeof review>,
          showExplanations,
        }}
      />
    </div>
  );
}
