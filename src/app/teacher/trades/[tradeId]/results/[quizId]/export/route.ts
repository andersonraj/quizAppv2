import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: { quizId: string } | Promise<{ quizId: string }> }
) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();
  const { data: attempts } = await supabase
    .from("attempts")
    .select("score, total, submitted_at, student_profiles(student_number, profiles(first_name, last_name, email))")
    .eq("quiz_id", resolvedParams.quizId)
    .order("submitted_at", { ascending: false });

  const rows = [
    ["student_number", "first_name", "last_name", "email", "score", "total", "submitted_at"],
    ...(attempts ?? []).map((attempt) => {
      const sp = Array.isArray(attempt.student_profiles)
        ? attempt.student_profiles[0]
        : attempt.student_profiles;
      const p = Array.isArray(sp?.profiles) ? sp.profiles[0] : sp?.profiles;

      return [
        sp?.student_number ?? "",
        p?.first_name ?? "",
        p?.last_name ?? "",
        p?.email ?? "",
        String(attempt.score ?? 0),
        String(attempt.total ?? 0),
        attempt.submitted_at ?? "",
      ];
    }),
  ];

  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="quiz-results-${resolvedParams.quizId}.csv"`,
    },
  });
}
