"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"
import { getBookings } from "./get-bookings"
import { getEndDateTime, isOverlapping } from "../_lib/booking-utils"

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

  // 1. Check if user already has an active booking (any booking in the future)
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

  // 2. Check for time conflicts (server-side)
  const service = await db.service.findUnique({
    where: { id: params.serviceId },
  })

  if (!service) {
    throw new Error("Serviço não encontrado")
  }

  const newBookingStart = new Date(params.date)
  const newBookingEnd = getEndDateTime(newBookingStart, service.durationMinutes)

  const dayBookings = await getBookings({ date: newBookingStart })

  const hasConflict = dayBookings.some((booking) => {
    const bStart = new Date(booking.date)
    const bEnd = getEndDateTime(bStart, booking.service.durationMinutes)
    return isOverlapping(newBookingStart, newBookingEnd, bStart, bEnd)
  })

  if (hasConflict) {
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
