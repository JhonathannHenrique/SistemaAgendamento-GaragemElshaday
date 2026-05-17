"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"

export const deleteService = async (id: string) => {
  await db.service.delete({
    where: { id },
  })

  revalidatePath("/agendamentos")
  revalidatePath("/")
}
