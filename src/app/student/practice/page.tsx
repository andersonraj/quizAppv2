import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PracticeForm } from "@/app/student/practice/practice-form";

export default async function PracticePage({
  searchParams,
}: {
  searchParams?: { unit?: string };
}) {
  const profile = await requireRole("student");
  const supabase = await createSupabaseServerClient();

  const { data: student } = await supabase
    .from("student_profiles")
    .select("trade_id")
    .eq("user_id", profile.user_id)
    .single();

  const { data: units } = await supabase
    .from("units")
    .select("id, name")
    .eq("trade_id", student?.trade_id ?? "")
    .order("order_index");

  return <PracticeForm units={units ?? []} initialUnitId={searchParams?.unit} />;
}
