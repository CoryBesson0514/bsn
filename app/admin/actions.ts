
"use server";

import { auth, signOut } from "../../auth";
import { updateWebsiteMode } from "../../lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function setWebsiteMode(formData: FormData) {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;

  if (
    !adminEmail ||
    !session?.user?.email ||
    session.user.email.toLowerCase() !==
      adminEmail.toLowerCase()
  ) {
    redirect("/login");
  }

  const mode = formData.get("mode");

  if (
    mode !== "online" &&
    mode !== "coming-soon" &&
    mode !== "maintenance"
  ) {
    throw new Error("Invalid website mode.");
  }

  await updateWebsiteMode(mode);

  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function logout() {
  await signOut({
    redirectTo: "/",
  });
}
