import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateQuizForm } from "@/app/teacher/trades/[tradeId]/create-quiz/create-quiz-form";

export default async function CreateQuizPage({
  params,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();
  const { data: units } = await supabase
    .from("units")
    .select("id, name")
    .eq("trade_id", resolvedParams.tradeId)
    .order("order_index");

  return <CreateQuizForm tradeId={resolvedParams.tradeId} units={units ?? []} />;
}
