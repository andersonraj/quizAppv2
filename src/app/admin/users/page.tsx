import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { createTeacherUserAction, disableUserAction, updateUserRoleAction } from "@/app/admin/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function AdminUsersPage() {
  const supabase = await createSupabaseServerClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("user_id, first_name, last_name, email, role, is_disabled")
    .order("created_at", { ascending: false });

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Teacher</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createTeacherUserAction as unknown as string}
            className="grid gap-4 md:grid-cols-4"
          >
            <div className="space-y-2">
              <Label>First name</Label>
              <Input name="first_name" required />
            </div>
            <div className="space-y-2">
              <Label>Last name</Label>
              <Input name="last_name" required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label>Temp password</Label>
              <Input name="password" type="password" required />
            </div>
            <Button type="submit" className="md:col-span-4 w-fit">
              Create Teacher
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles?.map((profile) => (
                <TableRow key={profile.user_id}>
                  <TableCell>
                    {profile.first_name} {profile.last_name}
                  </TableCell>
                  <TableCell>{profile.email}</TableCell>
                  <TableCell>
                    <form action={updateUserRoleAction as unknown as string}>
                      <input type="hidden" name="user_id" value={profile.user_id} />
                      <select
                        name="role"
                        defaultValue={profile.role}
                        className="rounded-md border px-2 py-1 text-sm"
                      >
                        <option value="student">student</option>
                        <option value="teacher">teacher</option>
                        <option value="admin">admin</option>
                      </select>
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        className="ml-2"
                      >
                        Update
                      </Button>
                    </form>
                  </TableCell>
                  <TableCell>{profile.is_disabled ? "Disabled" : "Active"}</TableCell>
                  <TableCell>
                    <form action={disableUserAction as unknown as string}>
                      <input type="hidden" name="user_id" value={profile.user_id} />
                      <Button type="submit" size="sm" variant="destructive">
                        Disable
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
