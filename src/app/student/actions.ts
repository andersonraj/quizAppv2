"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateQuizEligibility } from "@/lib/quizzes/validate-quiz";

const startQuizSchema = z.object({
  quiz_id: z.string().uuid(),
});

const practiceSchema = z.object({
  unit_id: z.string().uuid(),
  question_count: z.coerce.number().min(1).max(50),
  difficulty: z.string(),
});

const submitSchema = z.object({
  attempt_id: z.string().uuid(),
  answers: z.string(),
  time_taken_seconds: z.coerce.number().min(0),
});

const retrySchema = z.object({
  attempt_id: z.string().uuid(),
});

type AnswerInput = { questionId: string; selectedOption: "A" | "B" | "C" | "D" };

function shuffleArray<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function startQuizAttemptAction(
  arg1: unknown,
  arg2?: FormData
) {
  const formData = arg1 instanceof FormData ? arg1 : arg2;

  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = startQuizSchema.safeParse({
    quiz_id: formData.get("quiz_id"),
  });
  if (!parsed.success) {
    return { error: "Invalid quiz request." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const { data: student } = await supabase
    .from("student_profiles")
    .select("trade_id")
    .eq("user_id", userData.user.id)
    .single();

  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .select("id, trade_id, settings, starts_at, ends_at, attempts_allowed, is_active")
    .eq("id", parsed.data.quiz_id)
    .single();

  if (quizError || !quiz || !student) {
    return { error: "Quiz not found." };
  }

  const { count } = await supabase
    .from("attempts")
    .select("id", { count: "exact", head: true })
    .eq("quiz_id", quiz.id)
    .eq("student_id", userData.user.id);

  const attemptsUsed = count ?? 0;

  const eligibility = validateQuizEligibility({
    isActive: quiz.is_active,
    tradeId: quiz.trade_id,
    studentTradeId: student.trade_id,
    startsAt: quiz.starts_at,
    endsAt: quiz.ends_at,
    attemptsAllowed: quiz.attempts_allowed,
    attemptsUsed,
  });

  if (!eligibility.ok) {
    return { error: eligibility.reason ?? "Quiz not available." };
  }

  const { data: quizQuestions } = await supabase
    .from("quiz_questions")
    .select("question_id")
    .eq("quiz_id", quiz.id);

  const questionIds = quizQuestions?.map((q) => q.question_id) ?? [];
  const settings = (quiz.settings as Record<string, unknown>) ?? {};
  const shuffled = settings.shuffle_questions ? shuffleArray(questionIds) : questionIds;

  const { data: attempt, error: attemptError } = await supabase
    .from("attempts")
    .insert({
      quiz_id: quiz.id,
      student_id: userData.user.id,
      trade_id: quiz.trade_id,
      total: shuffled.length,
      mode: "code",
      settings: { question_ids: shuffled },
    })
    .select("id")
    .single();

  if (attemptError || !attempt) {
    return { error: "Could not start quiz." };
  }

  if (shuffled.length) {
    const insertRows = shuffled.map((questionId, index) => ({
      attempt_id: attempt.id,
      question_id: questionId,
      question_order: index + 1,
    }));
    const { error: insertError } = await supabase.from("attempt_answers").insert(insertRows);
    if (insertError) {
      return { error: "Could not prepare quiz questions." };
    }
  }

  redirect(`/student/quiz/${attempt.id}`);
}

export async function startPracticeAttemptAction(
  arg1: unknown,
  arg2?: FormData
) {
  const formData = arg1 instanceof FormData ? arg1 : arg2;

  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = practiceSchema.safeParse({
    unit_id: formData.get("unit_id"),
    question_count: formData.get("question_count"),
    difficulty: formData.get("difficulty"),
  });

  if (!parsed.success) {
    return { error: "Invalid practice setup." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const { data: student } = await supabase
    .from("student_profiles")
    .select("trade_id")
    .eq("user_id", userData.user.id)
    .single();

  if (!student) {
    return { error: "Student profile missing." };
  }

  let query = supabase
    .from("questions")
    .select("id")
    .eq("trade_id", student.trade_id)
    .eq("unit_id", parsed.data.unit_id)
    .eq("is_active", true);

  if (parsed.data.difficulty !== "Balanced") {
    query = query.eq("difficulty", parsed.data.difficulty);
  }

  const { data: questions } = await query;
  const questionIds = shuffleArray(questions?.map((q) => q.id) ?? []).slice(
    0,
    parsed.data.question_count
  );

  const { data: attempt, error: attemptError } = await supabase
    .from("attempts")
    .insert({
      student_id: userData.user.id,
      trade_id: student.trade_id,
      unit_id: parsed.data.unit_id,
      total: questionIds.length,
      mode: "practice",
      settings: {
        difficulty: parsed.data.difficulty,
        question_ids: questionIds,
      },
    })
    .select("id")
    .single();

  if (attemptError || !attempt) {
    return { error: "Could not start practice." };
  }

  if (questionIds.length) {
    const insertRows = questionIds.map((questionId, index) => ({
      attempt_id: attempt.id,
      question_id: questionId,
      question_order: index + 1,
    }));
    const { error: insertError } = await supabase.from("attempt_answers").insert(insertRows);
    if (insertError) {
      return { error: "Could not prepare practice questions." };
    }
  }

  redirect(`/student/quiz/${attempt.id}`);
}

export async function submitAttemptAction(_prevState: unknown, formData: FormData) {
  const parsed = submitSchema.safeParse({
    attempt_id: formData.get("attempt_id"),
    answers: formData.get("answers"),
    time_taken_seconds: formData.get("time_taken_seconds"),
  });

  if (!parsed.success) {
    return { error: "Invalid submission." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const { data: attemptData } = await supabase
    .from("attempts")
    .select("created_at, quiz:quizzes ( settings, ends_at )")
    .eq("id", parsed.data.attempt_id)
    .single();

  if (!attemptData || !attemptData.quiz) {
    return { error: "Invalid attempt context." };
  }

  // START FIX: Server-side time validation
  const quizData = Array.isArray(attemptData.quiz) ? attemptData.quiz[0] : attemptData.quiz;
  if (!quizData) {
    return { error: "Quiz data not found." };
  }

  const now = new Date();
  const startedAt = new Date(attemptData.created_at);
  const serverTimeTakenSeconds = Math.floor((now.getTime() - startedAt.getTime()) / 1000);

  // Check 1: Quiz Ends At (Hard Deadline)
  if (quizData.ends_at) {
    const endsAt = new Date(quizData.ends_at);
    // Allow 2 minute grace period for submission latency
    if (now.getTime() > endsAt.getTime() + 2 * 60 * 1000) {
      return { error: "Quiz submission deadline has passed." };
    }
  }

  // Check 2: Time Limit (Duration)
  const settings = quizData.settings as { time_limit_minutes?: number };
  if (settings.time_limit_minutes) {
    const timeLimitSeconds = settings.time_limit_minutes * 60;
    // Allow 2 minute grace period
    if (serverTimeTakenSeconds > timeLimitSeconds + 120) {
      return { error: "Time limit exceeded. Submission rejected." };
    }
  }
  // END FIX

  const answers = JSON.parse(parsed.data.answers) as AnswerInput[];
  const questionIds = answers.map((answer) => answer.questionId);

  const { data: questions } = await supabase
    .from("questions")
    .select("id, correct_option")
    .in("id", questionIds);

  const correctMap = new Map(
    questions?.map((question) => [question.id, question.correct_option]) ?? []
  );

  let score = 0;
  await Promise.all(
    answers.map(async (answer) => {
      const correctOption = correctMap.get(answer.questionId);
      const isCorrect = correctOption === answer.selectedOption;
      if (isCorrect) score += 1;
      await supabase
        .from("attempt_answers")
        .update({
          selected_option: answer.selectedOption,
          is_correct: isCorrect,
        })
        .match({
          attempt_id: parsed.data.attempt_id,
          question_id: answer.questionId,
        });
    })
  );

  await supabase
    .from("attempts")
    .update({
      submitted_at: new Date().toISOString(),
      score,
      total: questionIds.length,
      time_taken_seconds: serverTimeTakenSeconds, // Use server time, not client time
    })
    .eq("id", parsed.data.attempt_id);

  redirect(`/student/results/${parsed.data.attempt_id}`);
}

export async function retryWrongAction(
  arg1: unknown,
  arg2?: FormData
) {
  const formData = arg1 instanceof FormData ? arg1 : arg2;

  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = retrySchema.safeParse({
    attempt_id: formData.get("attempt_id"),
  });

  if (!parsed.success) {
    return { error: "Invalid retry request." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, trade_id")
    .eq("id", parsed.data.attempt_id)
    .eq("student_id", userData.user.id)
    .single();

  if (!attempt) {
    return { error: "Attempt not found." };
  }

  const { data: wrongAnswers } = await supabase
    .from("attempt_answers")
    .select("question_id")
    .eq("attempt_id", attempt.id)
    .eq("is_correct", false);

  const questionIds = wrongAnswers?.map((answer) => answer.question_id) ?? [];
  if (!questionIds.length) {
    return { error: "No wrong answers to retry." };
  }

  const { data: newAttempt, error: attemptError } = await supabase
    .from("attempts")
    .insert({
      student_id: userData.user.id,
      trade_id: attempt.trade_id,
      total: questionIds.length,
      mode: "practice",
      settings: {
        retry_from_attempt: attempt.id,
      },
    })
    .select("id")
    .single();

  if (attemptError || !newAttempt) {
    return { error: "Could not start retry." };
  }

  const insertRows = questionIds.map((questionId, index) => ({
    attempt_id: newAttempt.id,
    question_id: questionId,
    question_order: index + 1,
  }));
  await supabase.from("attempt_answers").insert(insertRows);

  redirect(`/student/quiz/${newAttempt.id}`);
}
