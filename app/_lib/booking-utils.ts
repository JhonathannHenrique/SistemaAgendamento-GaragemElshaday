import { Booking, Service } from "@prisma/client"
import { addDays, isPast, isToday, set } from "date-fns"
import { TIME_LIST } from "../_constants/booking"

interface GetTimeListProps {
  bookings: (Booking & { service: Service })[]
  selectedDay: Date
  newServiceDuration: number
}

export const getEndDateTime = (start: Date, duration: number): Date => {
  let remaining = duration
  let current = new Date(start)

  while (remaining > 0) {
    const dayEnd = new Date(current)
    dayEnd.setHours(18, 0, 0, 0)

    // Check if we are starting at/after end of workday
    if (current.getTime() >= dayEnd.getTime()) {
      current = addDays(current, 1)
      current.setHours(8, 0, 0, 0)
      if (current.getDay() === 0) {
        current = addDays(current, 1)
      }
      continue
    }

    const minutesToDayEnd = (dayEnd.getTime() - current.getTime()) / (1000 * 60)

    if (remaining <= minutesToDayEnd) {
      current.setMinutes(current.getMinutes() + remaining)
      remaining = 0
    } else {
      remaining -= minutesToDayEnd
      current = addDays(current, 1)
      current.setHours(8, 0, 0, 0)
      if (current.getDay() === 0) {
        current = addDays(current, 1)
      }
    }
  }
  return current
}

export const isOverlapping = (
  s1: Date,
  e1: Date,
  s2: Date,
  e2: Date,
): boolean => {
  return s1 < e2 && s2 < e1
}

export const getTimeList = ({
  bookings,
  selectedDay,
  newServiceDuration,
}: GetTimeListProps) => {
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

    const slotEnd = getEndDateTime(slotStart, newServiceDuration)

    const hasBookingConflict = bookings.some((booking) => {
      const bStart = new Date(booking.date)
      const bEnd = getEndDateTime(bStart, booking.service.durationMinutes)
      return isOverlapping(slotStart, slotEnd, bStart, bEnd)
    })

    return !hasBookingConflict
  })
}
