import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type UserRole = "student" | "teacher" | "admin";

export async function getUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    return { user: null, error };
  }
  return { user: data.user, error: null };
}

export async function getProfile() {
  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, role, first_name, last_name, email")
    .eq("user_id", userData.user.id)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function requireRole(role: UserRole) {
  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("user_id, role, first_name, last_name, email, is_disabled")
    .eq("user_id", userData.user.id)
    .single();

  if (error || !profile) {
    redirect("/login");
  }

  if (profile.is_disabled) {
    redirect("/login");
  }

  if (profile.role !== role) {
    redirect(`/${profile.role}`);
  }

  return profile;
}
