import { createSupabaseServerClient } from "@/lib/supabase/server";
import { studentCorrectionAction } from "@/app/admin/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function StudentCorrectionsPage() {
  const supabase = await createSupabaseServerClient();

  const { data: students } = await supabase
    .from("student_profiles")
    .select("user_id, student_number, department_id, trade_id, profiles(first_name, last_name, email)");

  const { data: departments } = await supabase.from("departments").select("id, name");
  const { data: trades } = await supabase.from("trades").select("id, name, department_id");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Corrections</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students?.map((student) => (
              <TableRow key={student.user_id}>
                <TableCell>
                  {(Array.isArray(student.profiles)
                    ? student.profiles[0]
                    : student.profiles
                  )?.first_name}{" "}
                  {(Array.isArray(student.profiles)
                    ? student.profiles[0]
                    : student.profiles
                  )?.last_name}{" "}
                  ({student.student_number})
                </TableCell>
                <TableCell>
                  <form
                    action={studentCorrectionAction as unknown as string}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="user_id" value={student.user_id} />
                    <select
                      name="department_id"
                      defaultValue={student.department_id}
                      className="rounded-md border px-2 py-1 text-sm"
                    >
                      {departments?.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                    <select
                      name="trade_id"
                      defaultValue={student.trade_id}
                      className="rounded-md border px-2 py-1 text-sm"
                    >
                      {trades?.map((trade) => (
                        <option key={trade.id} value={trade.id}>
                          {trade.name}
                        </option>
                      ))}
                    </select>
                    <Button type="submit" size="sm" variant="outline">
                      Save
                    </Button>
                  </form>
                </TableCell>
              </TableRow>
            ))}
            {!students?.length && (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-muted-foreground">
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
