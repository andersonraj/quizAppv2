"use server";

import { z } from "zod";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createTeacherSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
});

const roleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["student", "teacher", "admin"]),
});

const disableSchema = z.object({
  user_id: z.string().uuid(),
});

const accessSchema = z.object({
  teacher_id: z.string().uuid(),
  trade_id: z.string().uuid(),
});

const tradeSchema = z.object({
  department_id: z.string().uuid(),
  name: z.string().min(2),
  slug: z.string().min(2),
});

const unitSchema = z.object({
  trade_id: z.string().uuid(),
  name: z.string().min(2),
  order_index: z.coerce.number().min(0),
});

const studentCorrectionSchema = z.object({
  user_id: z.string().uuid(),
  department_id: z.string().uuid(),
  trade_id: z.string().uuid(),
});

function getFormData(
  arg1: FormData | { error?: string } | undefined,
  arg2?: FormData
) {
  if (arg1 instanceof FormData) return arg1;
  return arg2;
}

export async function createTeacherUserAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = createTeacherSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
  });
  if (!parsed.success) {
    return { error: "Invalid teacher details." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Could not create teacher." };
  }

  const supabase = await createSupabaseServerClient();
  const { error: profileError } = await supabase.from("profiles").insert({
    user_id: data.user.id,
    role: "teacher",
    first_name: parsed.data.first_name,
    last_name: parsed.data.last_name,
    email: parsed.data.email,
  });

  if (profileError) {
    return { error: profileError.message };
  }

  return {};
}

export async function updateUserRoleAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = roleSchema.safeParse({
    user_id: formData.get("user_id"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: "Invalid role update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role })
    .eq("user_id", parsed.data.user_id);

  if (error) {
    return { error: error.message };
  }

  return {};
}

export async function disableUserAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = disableSchema.safeParse({
    user_id: formData.get("user_id"),
  });
  if (!parsed.success) {
    return { error: "Invalid user update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_disabled: true })
    .eq("user_id", parsed.data.user_id);

  if (error) {
    return { error: error.message };
  }

  return {};
}

export async function assignTeacherAccessAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = accessSchema.safeParse({
    teacher_id: formData.get("teacher_id"),
    trade_id: formData.get("trade_id"),
  });
  if (!parsed.success) {
    return { error: "Invalid teacher access request." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("teacher_trade_access").insert({
    teacher_id: parsed.data.teacher_id,
    trade_id: parsed.data.trade_id,
  });

  if (error) {
    return { error: error.message };
  }

  return {};
}

export async function createTradeAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = tradeSchema.safeParse({
    department_id: formData.get("department_id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    return { error: "Invalid trade data." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("trades").insert(parsed.data);

  if (error) {
    return { error: error.message };
  }
  return {};
}

export async function createUnitAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = unitSchema.safeParse({
    trade_id: formData.get("trade_id"),
    name: formData.get("name"),
    order_index: formData.get("order_index"),
  });
  if (!parsed.success) {
    return { error: "Invalid unit data." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("units").insert(parsed.data);

  if (error) {
    return { error: error.message };
  }
  return {};
}

export async function studentCorrectionAction(
  arg1: FormData | { error?: string },
  arg2?: FormData
) {
  const formData = getFormData(arg1, arg2);
  if (!formData) {
    return { error: "Invalid form submission." };
  }

  const parsed = studentCorrectionSchema.safeParse({
    user_id: formData.get("user_id"),
    department_id: formData.get("department_id"),
    trade_id: formData.get("trade_id"),
  });
  if (!parsed.success) {
    return { error: "Invalid student update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("student_profiles")
    .update({
      department_id: parsed.data.department_id,
      trade_id: parsed.data.trade_id,
    })
    .eq("user_id", parsed.data.user_id);

  if (error) {
    return { error: error.message };
  }
  return {};
}
