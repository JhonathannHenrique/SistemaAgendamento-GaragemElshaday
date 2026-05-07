"use client"

import { Establishment, Service, Booking } from "@prisma/client"
import Image from "next/image"
import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"
import { Calendar } from "./ui/calendar"
import { ptBR } from "date-fns/locale"
import { useEffect, useMemo, useState } from "react"
import { set } from "date-fns"
import { createBooking } from "../_actions/create-booking"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { getBookings } from "../_actions/get-bookings"
import { Dialog, DialogContent } from "./ui/dialog"
import SignInDialog from "./sign-in-dialog"
import { useRouter } from "next/navigation"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel"
import BookingSummary from "./booking-summary"

interface ServiceItemProps {
  service: Service
  establishment: Pick<Establishment, "name">
}
import { getTimeList } from "../_lib/booking-utils"

const ServiceItem = ({ service, establishment }: ServiceItemProps) => {
  const { data } = useSession()
  const router = useRouter()
  const [signInDialogIsOpen, setSignInDialogIsOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string | undefined>(
    undefined,
  )
  const [dayBookings, setDayBookings] = useState<(Booking & { service: Service })[]>([])
  const [bookingSheetIsOpen, setBookingSheetIsOpen] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      if (!selectedDay) return
      const bookings = await getBookings({
        date: selectedDay,
        serviceId: service.id,
      })
      setDayBookings(bookings)
    }
    fetch()
  }, [selectedDay, service.id])

  const selectedDate = useMemo(() => {
    if (!selectedDay || !selectedTime) return
    return set(selectedDay, {
      hours: Number(selectedTime?.split(":")[0]),
      minutes: Number(selectedTime?.split(":")[1]),
    })
  }, [selectedDay, selectedTime])

  const handleBookingClick = () => {
    if (data?.user) {
      return setBookingSheetIsOpen(true)
    }
    return setSignInDialogIsOpen(true)
  }

  const handleBookingSheetOpenChange = () => {
    setSelectedDay(undefined)
    setSelectedTime(undefined)
    setDayBookings([])
    setBookingSheetIsOpen(false)
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDay(date)
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
  }

  const handleCreateBooking = async () => {
    try {
      if (!selectedDate) return
      await createBooking({
        serviceId: service.id,
        date: selectedDate,
      })
      handleBookingSheetOpenChange()
      toast.success("Reserva criada com sucesso!", {
        action: {
          label: "Ver agendamentos",
          onClick: () => router.push("/bookings"),
        },
      })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || "Erro ao criar reserva!")
    }
  }

  const timeList = useMemo(() => {
    if (!selectedDay) return []
    return getTimeList({
      bookings: dayBookings,
      selectedDay,
      newServiceDuration: service.durationMinutes,
    })
  }, [dayBookings, selectedDay, service.durationMinutes])

  return (
    <>
      <Card className="h-full w-full">
        <CardContent className="flex items-center gap-4 p-3">
          {/* IMAGE */}
          <div className="relative max-h-[110px] min-h-[110px] min-w-[110px] max-w-[110px]">
            <Image
              alt={service.name}
              src={service.imageUrl}
              fill
              className="rounded-lg object-cover"
            />
          </div>

          {/* DIREITA */}
          <div className="flex h-[110px] w-full min-w-0 flex-col justify-between">
            <div className="overflow-hidden">
              <h3 className="truncate text-sm font-semibold xl:text-base">
                {service.name}
              </h3>
              <p className="line-clamp-2 text-sm text-gray-400 xl:text-base">
                {service.description}
              </p>
            </div>

            {/* PREÇO E BOTÃO */}
            {/* 3. Adicionado gap-2 para afastar o botão do preço */}
            <div className="mt-auto flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <p className="text-sm font-bold text-red-400 xl:text-base">
                  {Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(Number(service.price))}
                </p>
                <p className="text-xs text-gray-400">
                  ⏱ {service.durationMinutes} min
                </p>
              </div>

              <Sheet
                open={bookingSheetIsOpen}
                onOpenChange={handleBookingSheetOpenChange}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  className="xl:px-8 xl:py-5"
                  onClick={handleBookingClick}
                >
                  Reservar
                </Button>
                <SheetContent className="w-[250px] px-0 sm:w-[320px] md:w-[400px]">
                  <SheetHeader>
                    <SheetTitle className="text-center">
                      Fazer Reserva
                    </SheetTitle>
                  </SheetHeader>

                  <div className="border-b border-solid py-5 lg:py-1">
                    <Calendar
                      className="flex justify-center"
                      mode="single"
                      locale={ptBR}
                      selected={selectedDay}
                      onSelect={handleDateSelect}
                      fromDate={new Date()}
                      styles={{
                        head_cell: {
                          width: "100%",
                          textTransform: "capitalize",
                        },
                        cell: {
                          width: "100%",
                        },
                        button: {
                          width: "100%",
                        },
                        nav_button_previous: {
                          width: "32px",
                          height: "32px",
                        },
                        nav_button_next: {
                          width: "32px",
                          height: "32px",
                        },
                        caption: {
                          textTransform: "capitalize",
                        },
                        months: {
                          width: "100%",
                        },
                        month: {
                          width: "100%",
                        },
                        table: {
                          width: "100%",
                        },
                      }}
                    />
                  </div>

                  {selectedDay && (
                    <Carousel className="p-5">
                      <CarouselContent className="gap-1">
                        {timeList.length > 0 ? (
                          timeList.map((time) => (
                            <CarouselItem
                              key={time}
                              className="basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/5"
                            >
                              <Button
                                variant={
                                  selectedTime === time ? "default" : "outline"
                                }
                                className="rounded-full"
                                onClick={() => handleTimeSelect(time)}
                              >
                                {time}
                              </Button>
                            </CarouselItem>
                          ))
                        ) : (
                          <CarouselItem>
                            <p className="text-xs">
                              Não há horários disponíveis para este dia.
                            </p>
                          </CarouselItem>
                        )}
                      </CarouselContent>
                      <CarouselPrevious />
                      <CarouselNext />
                    </Carousel>
                  )}

                  {selectedDate && (
                    <div className="px-4 py-2">
                      <BookingSummary
                        establishment={establishment}
                        service={service}
                        selectedDate={selectedDate}
                      />
                    </div>
                  )}
                  <SheetFooter className="mt-1 px-4">
                    <Button
                      className="w-full"
                      onClick={handleCreateBooking}
                      disabled={!selectedDay || !selectedTime}
                    >
                      Confirmar
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={signInDialogIsOpen}
        onOpenChange={(open) => setSignInDialogIsOpen(open)}
      >
        <DialogContent className="w-[90%]">
          <SignInDialog />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ServiceItem