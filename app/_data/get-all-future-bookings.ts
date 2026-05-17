"use server"

import { db } from "../_lib/prisma"

export const getAllBookings = async () => {
  return db.booking.findMany({
    include: {
      service: true,
      user: true,
    },
    orderBy: {
      date: "desc",
    },
  })
}
