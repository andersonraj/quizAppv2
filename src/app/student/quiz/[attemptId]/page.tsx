import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { QuizAttemptClient } from "@/app/student/quiz/quiz-client";

export default async function StudentQuizAttemptPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const profile = await requireRole("student");
  const { attemptId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, quiz_id, started_at, settings, mode")
    .eq("id", attemptId)
    .eq("student_id", profile.user_id)
    .single();

  if (!attempt) {
    notFound();
  }

  const { data: answers } = await supabase
    .from("attempt_answers")
    .select("question_id, selected_option, question_order")
    .eq("attempt_id", attempt.id)
    .order("question_order");

  const questionIds = answers?.map((answer) => answer.question_id) ?? [];
  const { data: questions } = await supabase
    .from("questions")
    .select("id, question_text, option_a, option_b, option_c, option_d, explanation")
    .in("id", questionIds);

  const questionMap = new Map(questions?.map((q) => [q.id, q]) ?? []);
  const orderedQuestions = answers
    ?.map((answer) => questionMap.get(answer.question_id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  let settings = (attempt.settings as Record<string, unknown>) ?? {};
  if (attempt.quiz_id) {
    const { data: quiz } = await supabase
      .from("quizzes")
      .select("settings")
      .eq("id", attempt.quiz_id)
      .single();
    if (quiz?.settings) {
      settings = quiz.settings as Record<string, unknown>;
    }
  }

  const timeLimitMinutes =
    typeof settings.time_limit_minutes === "number" ? settings.time_limit_minutes : null;
  const shuffleOptions = Boolean(settings.shuffle_options);

  const initialAnswers: Record<string, string | null> = {};
  answers?.forEach((answer) => {
    initialAnswers[answer.question_id] = answer.selected_option ?? null;
  });

  return (
    <QuizAttemptClient
      attempt={{
        attemptId: attempt.id,
        startedAt: attempt.started_at,
        timeLimitMinutes,
        shuffleOptions,
        questions: (orderedQuestions ?? []) as NonNullable<typeof orderedQuestions>,
        initialAnswers,
      }}
    />
  );
}
