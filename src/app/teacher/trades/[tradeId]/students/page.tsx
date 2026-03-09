import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function TradeStudentsPage({
  params,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  const supabase = await createSupabaseServerClient();

  const { data: students } = await supabase
    .from("student_profiles")
    .select("user_id, student_number, profiles(first_name, last_name, email)")
    .eq("trade_id", resolvedParams.tradeId)
    .order("student_number");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Students</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student #</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students?.map((student) => {
              const profile = Array.isArray(student.profiles)
                ? student.profiles[0]
                : student.profiles;
              return (
                <TableRow key={student.user_id}>
                  <TableCell>{student.student_number}</TableCell>
                  <TableCell>
                    {profile?.first_name} {profile?.last_name}
                  </TableCell>
                  <TableCell>{profile?.email}</TableCell>
                </TableRow>
              );
            })}
            {!students?.length && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No students enrolled yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
