"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const establishmentSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  address: z.string().min(1),
  phones: z.array(z.string()),
  openingTime: z.string(),
  closingTime: z.string(),
  saturdayOpeningTime: z.string(),
  saturdayClosingTime: z.string(),
})

export const updateEstablishment = async (data: z.infer<typeof establishmentSchema>) => {
  await db.establishment.update({
    where: { id: data.id },
    data: {
      name: data.name,
      address: data.address,
      phones: data.phones,
      openingTime: data.openingTime,
      closingTime: data.closingTime,
      saturdayOpeningTime: data.saturdayOpeningTime,
      saturdayClosingTime: data.saturdayClosingTime,
    },
  })

  revalidatePath("/agendamentos")
  revalidatePath("/")
  revalidatePath("/establishments")
}
