"use server";

import { cookies } from "next/headers";
import { db } from "../_lib/prisma";

export const validateAdminPassword = async (password: string) => {
  try {
    const adminSettings = await db.adminSettings.findFirst();

    if (!adminSettings) {
      return { success: false, error: "Senha não configurada no banco de dados." };
    }

    if (adminSettings.password === password) {
      cookies().set("admin_access", "true", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24, // 24 hours
      });
      return { success: true };
    }

    return { success: false, error: "Senha incorreta." };
  } catch (error) {
    console.error("Error validating admin password:", error);
    return { success: false, error: "Erro interno ao validar senha." };
  }
};
