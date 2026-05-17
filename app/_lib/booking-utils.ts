import { Booking } from "@prisma/client"
import { isPast, isToday, set, getDay } from "date-fns"
import { WEEKDAY_TIME_LIST, SATURDAY_TIME_LIST } from "../_constants/booking"
import { calculateBookingEndDate, isBookingOverlapping, BusinessHours } from "./booking-logic"

interface GetTimeListProps {
  bookings: Booking[]
  selectedDay: Date
  durationMinutes: number
  businessHours: BusinessHours
}

export const getTimeList = ({ bookings, selectedDay, durationMinutes, businessHours }: GetTimeListProps) => {
  const day = getDay(selectedDay)
  const isSaturday = day === 6
  const isSunday = day === 0

  if (isSunday) {
    return []
  }

  const list = isSaturday ? SATURDAY_TIME_LIST : WEEKDAY_TIME_LIST

  return list.filter((time) => {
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

    // Calcula o fim previsto para este slot baseado na duração do serviço atual
    const slotEnd = calculateBookingEndDate(slotStart, durationMinutes, businessHours)

    const hasBookingConflict = bookings.some(
      (booking) =>
        isBookingOverlapping(
          new Date(booking.date),
          new Date(booking.endDate),
          slotStart,
          slotEnd,
        ),
    )

    return !hasBookingConflict
  })
}
