"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"
import { calculateBookingEndDate } from "../_lib/booking-logic"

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

  // 2. Busca o serviço para saber a duração e o estabelecimento para horários
  const [service, establishment] = await Promise.all([
    db.service.findUnique({
      where: { id: params.serviceId },
    }),
    db.establishment.findFirst()
  ])

  if (!service) {
    throw new Error("Serviço não encontrado")
  }

  if (!establishment) {
    throw new Error("Estabelecimento não encontrado")
  }

  const startDate = new Date(params.date)
  const endDate = calculateBookingEndDate(startDate, service.durationMinutes, {
    openingTime: establishment.openingTime,
    closingTime: establishment.closingTime,
    saturdayOpeningTime: establishment.saturdayOpeningTime,
    saturdayClosingTime: establishment.saturdayClosingTime,
  })

  // 3. Verifica se existe agendamento que sobrepõe este intervalo
  const conflictingBooking = await db.booking.findFirst({
    where: {
      date: { lt: endDate },
      endDate: { gt: startDate },
    },
  })

  if (conflictingBooking) {
    throw new Error("Este horário já possui conflito com outro agendamento.")
  }

  await db.booking.create({
    data: {
      serviceId: params.serviceId,
      date: startDate,
      endDate: endDate,
      durationMinutes: service.durationMinutes,
      userId,
    },
  })

  revalidatePath("/establishments/[id]")
  revalidatePath("/bookings")
}
