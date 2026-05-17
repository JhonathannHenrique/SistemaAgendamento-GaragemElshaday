"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().min(0),
  imageUrl: z.string().url(),
  durationMinutes: z.number().int().min(1),
  category: z.string().optional(),
})

export const upsertService = async (data: z.infer<typeof serviceSchema>) => {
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
