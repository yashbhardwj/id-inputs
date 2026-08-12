"use server";

import { supabase } from "@/lib/supabase";

export async function authenticateModerator(authCode: string) {
  if (!authCode) {
    return { success: false, error: "Auth code is required." };
  }

  try {
    const { data, error } = await supabase
      .from("moderators")
      .select("id")
      .eq("auth_code", authCode)
      .single();

    if (error || !data) {
      return { success: false, error: "Invalid authentication code." };
    }

    return { success: true, moderatorId: data.id };
  } catch (err) {
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function submitUserEntry(formData: FormData) {
  const moderatorId = formData.get("moderatorId") as string;
  const phoneNumber = formData.get("phoneNumber") as string;
  const name = formData.get("name") as string | null;
  const address = formData.get("address") as string | null;
  const dob = formData.get("dob") as string | null;

  if (!moderatorId || !phoneNumber) {
    return { success: false, error: "Phone number is required." };
  }

  try {
    const { error } = await supabase.from("users").insert({
      phone_number: phoneNumber,
      name: name || null,
      address: address || null,
      date_of_birth: dob || null,
      created_by: moderatorId,
    });

    if (error) {
      // Handle Postgres unique constraint violation
      if (error.code === "23505") {
        return { success: false, error: "This phone number already exists." };
      }
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: "Failed to submit entry." };
  }
}
