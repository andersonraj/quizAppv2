"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  student_number: z.string().min(3),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  department_id: z.string().uuid(),
  trade_id: z.string().uuid(),
});

type ActionState = {
  error?: string;
};

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
) {
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: "Enter a valid email and password." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: result.data.email,
    password: result.data.password,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Login failed." };
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: "Server is missing Supabase service role key." };
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("user_id, role, is_disabled, email")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError) {
    return { error: profileError.message };
  }

  if (!profile) {
    const { data: profileByEmail, error: profileByEmailError } = await admin
      .from("profiles")
      .select("user_id, role, is_disabled, email")
      .eq("email", result.data.email)
      .maybeSingle();

    if (profileByEmailError) {
      return { error: profileByEmailError.message };
    }

    if (profileByEmail) {
      await admin
        .from("profiles")
        .update({ user_id: data.user.id })
        .eq("user_id", profileByEmail.user_id);
    } else {
      // START FIX: strict bootstrap logic
      const isAdminBootstrap =
        process.env.ADMIN_BOOTSTRAP_EMAIL &&
        process.env.ADMIN_BOOTSTRAP_EMAIL.toLowerCase() === result.data.email.toLowerCase();

      if (isAdminBootstrap) {
        await admin.from("profiles").insert({
          user_id: data.user.id,
          role: "admin",
          first_name: "Admin",
          last_name: "User",
          email: result.data.email,
        });
      } else {
        // Reject incomplete student logins - they must register to get a student_profile
        await supabase.auth.signOut();
        return { error: "Profile not found. Please register as a student first." };
      }
      // END FIX
    }
  }

  const resolvedProfile = await admin
    .from("profiles")
    .select("role, is_disabled")
    .eq("user_id", data.user.id)
    .maybeSingle()
    .then((res) => res.data);

  if (resolvedProfile?.is_disabled) {
    await supabase.auth.signOut();
    return { error: "Your account is disabled. Contact an admin." };
  }

  redirect(`/${resolvedProfile?.role ?? "student"}`);
}

export async function studentRegisterAction(
  _prevState: ActionState,
  formData: FormData
) {
  const result = registerSchema.safeParse({
    student_number: formData.get("student_number"),
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    department_id: formData.get("department_id"),
    trade_id: formData.get("trade_id"),
  });

  if (!result.success) {
    return { error: "Please complete all required fields." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Registration failed." };
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    user_id: data.user.id,
    role: "student",
    first_name: result.data.first_name,
    last_name: result.data.last_name,
    email: result.data.email,
  });

  if (profileError) {
    return { error: profileError.message };
  }

  const { error: studentError } = await supabase.from("student_profiles").insert({
    user_id: data.user.id,
    student_number: result.data.student_number,
    department_id: result.data.department_id,
    trade_id: result.data.trade_id,
  });

  if (studentError) {
    return { error: studentError.message };
  }

  redirect("/student");
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
