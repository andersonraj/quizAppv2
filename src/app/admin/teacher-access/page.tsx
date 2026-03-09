import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assignTeacherAccessAction } from "@/app/admin/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function TeacherAccessPage() {
  const supabase = await createSupabaseServerClient();
  const { data: teachers } = await supabase
    .from("profiles")
    .select("user_id, first_name, last_name")
    .eq("role", "teacher")
    .order("last_name");

  const { data: trades } = await supabase
    .from("trades")
    .select("id, name")
    .order("name");

  const { data: access } = await supabase
    .from("teacher_trade_access")
    .select("id, teacher_id, trade_id");

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Assign Trade Access</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={assignTeacherAccessAction as unknown as string}
            className="flex flex-wrap gap-3"
          >
            <select
              name="teacher_id"
              className="rounded-md border px-3 py-2 text-sm"
            >
              {teachers?.map((teacher) => (
                <option key={teacher.user_id} value={teacher.user_id}>
                  {teacher.first_name} {teacher.last_name}
                </option>
              ))}
            </select>
            <select name="trade_id" className="rounded-md border px-3 py-2 text-sm">
              {trades?.map((trade) => (
                <option key={trade.id} value={trade.id}>
                  {trade.name}
                </option>
              ))}
            </select>
            <Button type="submit">Assign</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Teacher</TableHead>
                <TableHead>Trade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {access?.map((entry) => {
                const teacher = teachers?.find((t) => t.user_id === entry.teacher_id);
                const trade = trades?.find((t) => t.id === entry.trade_id);
                return (
                  <TableRow key={entry.id}>
                    <TableCell>
                      {teacher?.first_name} {teacher?.last_name}
                    </TableCell>
                    <TableCell>{trade?.name}</TableCell>
                  </TableRow>
                );
              })}
              {!access?.length && (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-muted-foreground">
                    No assignments yet.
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
