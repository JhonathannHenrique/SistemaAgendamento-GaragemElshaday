import { BUSINESS_HOURS } from "../_constants/booking"
import { addMinutes, set, getDay, isAfter, isBefore, startOfDay, addDays } from "date-fns"

export interface BusinessHours {
  openingTime: string
  closingTime: string
  saturdayOpeningTime: string
  saturdayClosingTime: string
}

/**
 * Calcula a data de término de um agendamento, considerando o transbordo para os dias seguintes
 * baseado nos horários de funcionamento e pulando domingos.
 */
export const calculateBookingEndDate = (
  startDate: Date, 
  durationMinutes: number,
  config?: BusinessHours
) => {
  let currentTime = new Date(startDate)
  let remainingMinutes = durationMinutes

  const hours = config || {
    openingTime: BUSINESS_HOURS.WEEKDAYS.start,
    closingTime: BUSINESS_HOURS.WEEKDAYS.end,
    saturdayOpeningTime: BUSINESS_HOURS.SATURDAY.start,
    saturdayClosingTime: BUSINESS_HOURS.SATURDAY.end,
  }

  while (remainingMinutes > 0) {
    const dayOfWeek = getDay(currentTime)
    const isSaturday = dayOfWeek === 6
    const isSunday = dayOfWeek === 0

    if (isSunday) {
      // Se cair no domingo, pula para a abertura de segunda-feira
      currentTime = set(addDays(startOfDay(currentTime), 1), {
        hours: Number(hours.openingTime.split(":")[0]),
        minutes: Number(hours.openingTime.split(":")[1]),
        seconds: 0,
        milliseconds: 0,
      })
      continue
    }

    const currentOpening = isSaturday ? hours.saturdayOpeningTime : hours.openingTime
    const currentClosing = isSaturday ? hours.saturdayClosingTime : hours.closingTime

    const closingTime = set(currentTime, {
      hours: Number(currentClosing.split(":")[0]),
      minutes: Number(currentClosing.split(":")[1]),
      seconds: 0,
      milliseconds: 0,
    })

    const openingTime = set(currentTime, {
      hours: Number(currentOpening.split(":")[0]),
      minutes: Number(currentOpening.split(":")[1]),
      seconds: 0,
      milliseconds: 0,
    })

    // Se o horário atual for antes da abertura, pula para a abertura
    if (isBefore(currentTime, openingTime)) {
      currentTime = openingTime
    }

    // Se o horário atual for após o fechamento, pula para o início do próximo dia
    if (isAfter(currentTime, closingTime) || currentTime.getTime() === closingTime.getTime()) {
      const nextDay = addDays(startOfDay(currentTime), 1)
      const nextDayOfWeek = getDay(nextDay)
      const nextOpening = nextDayOfWeek === 6 ? hours.saturdayOpeningTime : hours.openingTime
      
      currentTime = set(nextDay, {
        hours: Number(nextOpening.split(":")[0]),
        minutes: Number(nextOpening.split(":")[1]),
        seconds: 0,
        milliseconds: 0,
      })
      continue
    }

    const availableMinutesToday = (closingTime.getTime() - currentTime.getTime()) / 60000

    if (availableMinutesToday >= remainingMinutes) {
      // O serviço termina hoje
      return addMinutes(currentTime, remainingMinutes)
    } else {
      // O serviço transporda para o próximo dia útil
      remainingMinutes -= availableMinutesToday
      const nextDay = addDays(startOfDay(currentTime), 1)
      const nextDayOfWeek = getDay(nextDay)
      const nextOpening = nextDayOfWeek === 6 ? hours.saturdayOpeningTime : hours.openingTime
      
      currentTime = set(nextDay, {
        hours: Number(nextOpening.split(":")[0]),
        minutes: Number(nextOpening.split(":")[1]),
        seconds: 0,
        milliseconds: 0,
      })
    }
  }

  return currentTime
}

export const isBookingOverlapping = (
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date,
) => {
  return start1 < end2 && end1 > start2
}
