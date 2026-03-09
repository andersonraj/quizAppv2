"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseQuestionsFromBuffer } from "@/lib/excel/parse-questions";
import { generateQuizCode } from "@/lib/quizzes/code";

const importSchema = z.object({
  trade_id: z.string().uuid(),
});

const quizSchema = z.object({
  trade_id: z.string().uuid(),
  name: z.string().optional(),
  unit_ids: z.string().optional(),
  question_count: z.coerce.number().min(1).max(100),
  difficulty_mode: z.string(),
  time_limit_minutes: z.coerce.number().min(0).optional(),
  shuffle_questions: z.string().optional(),
  shuffle_options: z.string().optional(),
  attempts_allowed: z.coerce.number().min(0).max(10),
  starts_at: z.string().optional(),
  ends_at: z.string().optional(),
  show_explanations: z.string().optional(),
});

const toggleQuestionSchema = z.object({
  question_id: z.string().uuid(),
  is_active: z.string(),
});

type ImportState = {
  imported?: number;
  failed?: number;
  errors?: { row: number; message: string }[];
  preview?: { unit: string; difficulty: string; question: string }[];
  error?: string;
};

function getFormData(
  arg1: FormData | ImportState | { error?: string } | undefined,
  arg2?: FormData
) {
  if (arg1 instanceof FormData) return arg1;
  return arg2;
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function importQuestionsAction(
  arg1: FormData | ImportState,
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = importSchema.safeParse({
    trade_id: formData.get("trade_id"),
  });
  if (!parsed.success) {
    return { error: "Invalid trade context." };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Upload an Excel file." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const { data: units } = await supabase
    .from("units")
    .select("id, name")
    .eq("trade_id", parsed.data.trade_id);

  const unitMap = new Map(units?.map((unit) => [unit.name, unit.id]) ?? []);
  const { rows, issues } = parseQuestionsFromBuffer(
    await file.arrayBuffer(),
    new Set(unitMap.keys())
  );

  const errors = issues.map((issue) => ({ row: issue.row, message: issue.message }));

  if (!rows.length) {
    return { imported: 0, failed: errors.length, errors };
  }

  const insertRows = rows.map((row) => ({
    trade_id: parsed.data.trade_id,
    unit_id: unitMap.get(row.unit) ?? "",
    difficulty: row.difficulty,
    question_text: row.question,
    option_a: row.optionA,
    option_b: row.optionB,
    option_c: row.optionC,
    option_d: row.optionD,
    correct_option: row.correctOption,
    explanation: row.explanation ?? null,
    is_active: true,
    created_by: userData.user.id,
  }));

  const { error } = await supabase.from("questions").insert(insertRows);
  if (error) {
    return { error: error.message };
  }

  return {
    imported: insertRows.length,
    failed: errors.length,
    errors,
    preview: rows.slice(0, 5).map((row) => ({
      unit: row.unit,
      difficulty: row.difficulty,
      question: row.question,
    })),
  };
}

export async function createQuizAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = quizSchema.safeParse({
    trade_id: formData.get("trade_id"),
    name: formData.get("name"),
    unit_ids: formData.get("unit_ids"),
    question_count: formData.get("question_count"),
    difficulty_mode: formData.get("difficulty_mode"),
    time_limit_minutes: formData.get("time_limit_minutes"),
    shuffle_questions: formData.get("shuffle_questions"),
    shuffle_options: formData.get("shuffle_options"),
    attempts_allowed: formData.get("attempts_allowed"),
    starts_at: formData.get("starts_at"),
    ends_at: formData.get("ends_at"),
    show_explanations: formData.get("show_explanations"),
  });

  if (!parsed.success) {
    return { error: "Please complete the quiz form." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { error: "Not authenticated." };
  }

  const unitIds = parsed.data.unit_ids
    ? parsed.data.unit_ids.split(",").filter(Boolean)
    : [];

  let questionQuery = supabase
    .from("questions")
    .select("id, difficulty")
    .eq("trade_id", parsed.data.trade_id)
    .eq("is_active", true);

  if (unitIds.length) {
    questionQuery = questionQuery.in("unit_id", unitIds);
  }

  const { data: questions } = await questionQuery;
  const available = questions ?? [];
  if (!available.length) {
    return { error: "No questions available for the selected units." };
  }

  let selected: typeof available = [];
  if (parsed.data.difficulty_mode === "Balanced") {
    selected = shuffle(available).slice(0, parsed.data.question_count);
  } else if (parsed.data.difficulty_mode === "Exam") {
    const easy = available.filter((q) => q.difficulty === "Easy");
    const medium = available.filter((q) => q.difficulty === "Medium");
    const hard = available.filter((q) => q.difficulty === "Hard");
    const mix = [
      ...shuffle(easy).slice(0, Math.ceil(parsed.data.question_count * 0.3)),
      ...shuffle(medium).slice(0, Math.ceil(parsed.data.question_count * 0.4)),
      ...shuffle(hard).slice(0, Math.ceil(parsed.data.question_count * 0.3)),
    ];
    selected = shuffle(mix).slice(0, parsed.data.question_count);
  } else {
    selected = shuffle(
      available.filter((q) => q.difficulty === parsed.data.difficulty_mode)
    ).slice(0, parsed.data.question_count);
  }

  const code = generateQuizCode();
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .insert({
      trade_id: parsed.data.trade_id,
      created_by: userData.user.id,
      name: parsed.data.name || null,
      code,
      settings: {
        time_limit_minutes: parsed.data.time_limit_minutes || null,
        shuffle_questions: parsed.data.shuffle_questions === "on",
        shuffle_options: parsed.data.shuffle_options === "on",
        show_explanations: parsed.data.show_explanations === "on",
        difficulty_mode: parsed.data.difficulty_mode,
      },
      attempts_allowed: parsed.data.attempts_allowed,
      starts_at: parsed.data.starts_at || null,
      ends_at: parsed.data.ends_at || null,
    })
    .select("id")
    .single();

  if (quizError || !quiz) {
    return { error: quizError?.message ?? "Could not create quiz." };
  }

  if (unitIds.length) {
    await supabase.from("quiz_units").insert(
      unitIds.map((unitId) => ({
        quiz_id: quiz.id,
        unit_id: unitId,
      }))
    );
  }

  await supabase.from("quiz_questions").insert(
    selected.map((question) => ({
      quiz_id: quiz.id,
      question_id: question.id,
    }))
  );

  redirect(`/teacher/trades/${parsed.data.trade_id}/results/${quiz.id}`);
}

export async function toggleQuestionActiveAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = toggleQuestionSchema.safeParse({
    question_id: formData.get("question_id"),
    is_active: formData.get("is_active"),
  });

  if (!parsed.success) {
    return { error: "Invalid question update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("questions")
    .update({ is_active: parsed.data.is_active === "true" })
    .eq("id", parsed.data.question_id);

  if (error) {
    return { error: error.message };
  }
  return {};
}
