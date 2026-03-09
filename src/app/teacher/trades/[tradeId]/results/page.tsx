import Link from "next/link";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ResultsPage({
  params,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();
  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("id, name, code, created_at, attempts_allowed, is_active")
    .eq("trade_id", resolvedParams.tradeId)
    .order("created_at", { ascending: false });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiz Results</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quiz</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quizzes?.map((quiz) => (
              <TableRow key={quiz.id}>
                <TableCell>
                  <Link className="text-primary underline" href={`/teacher/trades/${resolvedParams.tradeId}/results/${quiz.id}`}>
                    {quiz.name ?? "Untitled Quiz"}
                  </Link>
                </TableCell>
                <TableCell>{quiz.code}</TableCell>
                <TableCell>{quiz.is_active ? "Active" : "Inactive"}</TableCell>
                <TableCell>{new Date(quiz.created_at).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
            {!quizzes?.length && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No quizzes created yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
