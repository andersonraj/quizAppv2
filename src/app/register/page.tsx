import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PageShell } from "@/components/layout/page-shell";
import { RegisterForm } from "@/app/register/register-form";

export default async function RegisterPage() {
  const supabase = await createSupabaseServerClient();
  const { data: departments } = await supabase
    .from("departments")
    .select("id, name")
    .order("name");
  const { data: trades } = await supabase
    .from("trades")
    .select("id, name, department_id")
    .order("name");

  return (
    <PageShell title="Student Registration" description="Join your trade and start practicing.">
      <div className="flex justify-center">
        <RegisterForm departments={departments ?? []} trades={trades ?? []} />
      </div>
    </PageShell>
  );
}
