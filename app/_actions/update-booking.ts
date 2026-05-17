"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"
import { calculateBookingEndDate } from "../_lib/booking-logic"

interface UpdateBookingParams {
  bookingId: string
  date: Date
}

export const updateBooking = async ({ bookingId, date }: UpdateBookingParams) => {
  const user = await getServerSession(authOptions)
  if (!user) {
    throw new Error("Usuário não autenticado")
  }
  const booking = await db.booking.findUnique({
    where: {
      id: bookingId,
    },
  })

  if (!booking) {
    throw new Error("Reserva não encontrada")
  }

  const startDate = new Date(date)
  const endDate = calculateBookingEndDate(startDate, booking.durationMinutes)

  const conflictingBooking = await db.booking.findFirst({
    where: {
      id: { not: bookingId },
      date: { lt: endDate },
      endDate: { gt: startDate },
    },
  })

  if (conflictingBooking) {
    throw new Error("Este horário já possui conflito com outro agendamento.")
  }

  await db.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      date: startDate,
      endDate: endDate,
    },
  })
  revalidatePath("/establishments/[id]")
  revalidatePath("/bookings")
}
