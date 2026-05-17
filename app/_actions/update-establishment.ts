"use server"

import { db } from "../_lib/prisma"
import { revalidatePath } from "next/cache"

interface UpdateEstablishmentData {
  id: string
  name: string
  address: string
  phones: string[]
  openingTime: string
  closingTime: string
  saturdayOpeningTime: string
  saturdayClosingTime: string
}

export const updateEstablishment = async (data: UpdateEstablishmentData) => {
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
