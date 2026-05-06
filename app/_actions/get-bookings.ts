"use server"

import { addDays, endOfDay, startOfDay } from "date-fns"
import { db } from "../_lib/prisma"

interface GetBookingsProps {
  date: Date
  serviceId?: string
}

export const getBookings = ({ date }: GetBookingsProps) => {
  // Fetch from previous day start to next day end to handle overflows
  const start = startOfDay(addDays(date, -1))
  const end = endOfDay(addDays(date, 1))
  
  return db.booking.findMany({
    where: {
      date: {
        lte: end,
        gte: start,
      },
    },
    include: {
      service: true,
    },
  })
}
