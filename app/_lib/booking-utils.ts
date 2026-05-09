import { Booking } from "@prisma/client"
import { isPast, isToday, set } from "date-fns"
import { TIME_LIST } from "../_constants/booking"

interface GetTimeListProps {
  bookings: Booking[]
  selectedDay: Date
}

export const getTimeList = ({ bookings, selectedDay }: GetTimeListProps) => {
  return TIME_LIST.filter((time) => {
    const hour = Number(time.split(":")[0])
    const minutes = Number(time.split(":")[1])

    const slotStart = set(selectedDay, {
      hours: hour,
      minutes,
      seconds: 0,
      milliseconds: 0,
    })

    if (isPast(slotStart) && isToday(selectedDay)) {
      return false
    }

    const hasBooking = bookings.some(
      (booking) =>
        new Date(booking.date).getTime() === slotStart.getTime(),
    )

    return !hasBooking
  })
}
