"use server";

import { supabase } from "@/lib/supabase";

export async function authenticateModerator(authCode: string) {
  if (!authCode) {
    return { success: false, error: "Auth code is required." };
  }

  try {
    const { data, error } = await supabase
      .from("moderators")
      .select("id, name")
      .eq("auth_code", authCode)
      .single();

    if (error || !data) {
      return { success: false, error: "Invalid authentication code." };
    }

    return { success: true, moderatorId: data.id, moderatorName: data.name };
  } catch (err) {
    return { success: false, error: "An unexpected error occurred." };
  }
}

export async function searchUserByPhone(phoneNumber: string) {
  if (!phoneNumber) return { success: false, error: "Phone number is required." };
  
  try {
    // We join the moderators table to get the creator's name
    const { data, error } = await supabase
      .from("users")
      .select(`
        id, 
        display_id, 
        phone_number, 
        name, 
        address, 
        date_of_birth,
        moderators ( name )
      `)
      .eq("phone_number", phoneNumber)
      .single();
      
    if (error || !data) {
      return { success: false, error: "User not found." };
    }
    
    return { success: true, user: data };
  } catch (err) {
    return { success: false, error: "Failed to search for user." };
  }
}

export async function submitUserEntry(formData: FormData) {
  const moderatorId = formData.get("moderatorId") as string;
  const userId = formData.get("userId") as string | null;
  const phoneNumber = formData.get("phoneNumber") as string;
  const name = formData.get("name") as string | null;
  const address = formData.get("address") as string | null;
  const dob = formData.get("dob") as string | null;

  if (!moderatorId || !phoneNumber) {
    return { success: false, error: "Phone number is required." };
  }

  try {
    if (userId) {
      // UPDATE mode
      const { error } = await supabase
        .from("users")
        .update({
          name: name || null,
          address: address || null,
          date_of_birth: dob || null,
        })
        .eq("id", userId);
        
      if (error) throw error;
      return { success: true, mode: 'updated' };
    } else {
      // INSERT mode
      const { error } = await supabase.from("users").insert({
        phone_number: phoneNumber,
        name: name || null,
        address: address || null,
        date_of_birth: dob || null,
        created_by: moderatorId,
      });

      if (error) {
        if (error.code === "23505") {
          return { success: false, error: "This phone number already exists. Please use search instead." };
        }
        throw error;
      }

      return { success: true, mode: 'created' };
    }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit entry." };
  }
}
