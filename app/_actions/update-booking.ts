"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"

interface UpdateBookingParams {
  bookingId: string
  date: Date
}

export const updateBooking = async ({ bookingId, date }: UpdateBookingParams) => {
  const user = await getServerSession(authOptions)
  if (!user) {
    throw new Error("Usuário não autenticado")
  }
  await db.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      date,
    },
  })
  revalidatePath("/establishments/[id]")
  revalidatePath("/bookings")
}
