"use server";

import { auth } from "../../auth";
import { revalidatePath } from "next/cache";
import { updatePopupSettings } from "../../lib/popup-db";
import {
  normalizePopup,
  type PopupSettings,
} from "../../lib/popup";

export async function savePopup(settings: PopupSettings) {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;

  if (
    !adminEmail ||
    !session?.user?.email ||
    session.user.email.trim().toLowerCase() !==
      adminEmail.trim().toLowerCase()
  ) {
    return {
      success: false,
      message: "Unauthorized access.",
    };
  }

  try {
    await updatePopupSettings(normalizePopup(settings));

    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Popup successfully published.",
    };
  } catch (error) {
    console.error("[BSN Popup]", error);

    return {
      success: false,
      message: "Unable to save popup settings.",
    };
  }
}