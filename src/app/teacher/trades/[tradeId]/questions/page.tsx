import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toggleQuestionActiveAction } from "@/app/teacher/actions";

export default async function QuestionBankPage({
  params,
  searchParams,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
  searchParams?: { unit?: string; difficulty?: string; keyword?: string };
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();
  const { data: units } = await supabase
    .from("units")
    .select("id, name")
    .eq("trade_id", resolvedParams.tradeId)
    .order("order_index");

  let query = supabase
    .from("questions")
    .select("id, question_text, difficulty, is_active, units(name)")
    .eq("trade_id", resolvedParams.tradeId);

  if (searchParams?.unit) {
    query = query.eq("unit_id", searchParams.unit);
  }
  if (searchParams?.difficulty) {
    query = query.eq("difficulty", searchParams.difficulty);
  }
  if (searchParams?.keyword) {
    query = query.ilike("question_text", `%${searchParams.keyword}%`);
  }

  const { data: questions } = await query.order("created_at", { ascending: false });

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Question Bank</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <form className="contents" method="get">
            <Input
              name="keyword"
              placeholder="Search keywords"
              defaultValue={searchParams?.keyword ?? ""}
            />
            <Select name="unit" defaultValue={searchParams?.unit}>
              <SelectTrigger>
                <SelectValue placeholder="All units" />
              </SelectTrigger>
              <SelectContent>
                {units?.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select name="difficulty" defaultValue={searchParams?.difficulty}>
              <SelectTrigger>
                <SelectValue placeholder="All difficulties" />
              </SelectTrigger>
              <SelectContent>
                {["Easy", "Medium", "Hard"].map((difficulty) => (
                  <SelectItem key={difficulty} value={difficulty}>
                    {difficulty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" className="md:col-span-3">
              Apply Filters
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions?.map((question) => (
                <TableRow key={question.id}>
                  <TableCell className="max-w-[380px] truncate">{question.question_text}</TableCell>
                  <TableCell>
                    {(Array.isArray(question.units)
                      ? question.units[0]
                      : question.units
                    )?.name ?? "-"}
                  </TableCell>
                  <TableCell>{question.difficulty}</TableCell>
                  <TableCell>{question.is_active ? "Active" : "Disabled"}</TableCell>
                  <TableCell>
                    <form action={toggleQuestionActiveAction as unknown as string}>
                      <input type="hidden" name="question_id" value={question.id} />
                      <input type="hidden" name="is_active" value={(!question.is_active).toString()} />
                      <Button size="sm" variant="outline" type="submit">
                        {question.is_active ? "Disable" : "Enable"}
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
              {!questions?.length && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No questions found. Upload or create questions to populate the bank.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
