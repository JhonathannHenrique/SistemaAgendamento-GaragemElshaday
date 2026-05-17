"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"

interface UpsertServiceData {
  id?: string
  name: string
  description: string
  price: number
  imageUrl: string
  durationMinutes: number
  category?: string
}

export const upsertService = async (data: UpsertServiceData) => {
  const establishment = await db.establishment.findFirst()

  if (!establishment) {
    throw new Error("Estabelecimento não encontrado.")
  }

  if (data.id) {
    await db.service.update({
      where: { id: data.id },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl,
        durationMinutes: data.durationMinutes,
        category: data.category,
      },
    })
  } else {
    await db.service.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl,
        durationMinutes: data.durationMinutes,
        category: data.category,
        establishmentId: establishment.id,
      },
    })
  }

  revalidatePath("/agendamentos")
  revalidatePath("/")
}
