"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"

interface CreateBookingParams {
  serviceId: string
  date: Date
}

export const createBooking = async (params: CreateBookingParams) => {
  const user = await getServerSession(authOptions)
  if (!user) {
    throw new Error("Usuário não autenticado")
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userId = (user.user as any).id

  // 1. Verifica se o usuário já possui um agendamento ativo
  const userActiveBooking = await db.booking.findFirst({
    where: {
      userId,
      date: {
        gte: new Date(),
      },
    },
  })

  if (userActiveBooking) {
    throw new Error(
      "Você já possui um agendamento ativo. Finalize o atual para realizar um novo.",
    )
  }

  // 2. Verifica se já existe agendamento no mesmo horário exato
  const conflictingBooking = await db.booking.findFirst({
    where: {
      date: new Date(params.date),
    },
  })

  if (conflictingBooking) {
    throw new Error("Este horário já foi reservado por outro cliente.")
  }

  await db.booking.create({
    data: {
      ...params,
      userId,
    },
  })

  revalidatePath("/establishments/[id]")
  revalidatePath("/bookings")
}
