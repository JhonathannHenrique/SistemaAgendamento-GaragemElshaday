import { startOfDay, endOfDay } from "date-fns";
import { db } from "../_lib/prisma";

export const getTodayBookings = async () => {
  const now = new Date();
  
  const bookings = await db.booking.findMany({
    where: {
      date: {
        gte: startOfDay(now),
        lte: endOfDay(now),
      },
    },
    include: {
      user: true,
      service: {
        include: {
          establishment: true,
        },
      },
    },
    orderBy: {
      date: 'asc',
    },
  });

  return bookings;
};
