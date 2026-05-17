"use client"

import { Booking, Prisma } from "@prisma/client"
import { Avatar, AvatarImage } from "./ui/avatar"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"
import { format, isFuture, set } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet"
import Image from "next/image"
import PhoneItem from "./phone-item"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { DialogClose } from "@radix-ui/react-dialog"
import { deleteBooking } from "../_actions/delete-booking"
import { toast } from "sonner"
import { useEffect, useMemo, useState } from "react"
import BookingSummary from "./booking-summary"
import { Calendar } from "./ui/calendar"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel"
import { getTimeList } from "../_lib/booking-utils"
import { getBookings } from "../_actions/get-bookings"
import { updateBooking } from "../_actions/update-booking"

interface BookingItemProps {
  booking: Prisma.BookingGetPayload<{
    include: {
      service: {
        include: {
          establishment: true
        }
      }
    }
  }>
}

// TODO: receber agendamento como prop
const BookingItem = ({ booking }: BookingItemProps) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string | undefined>(
    undefined,
  )
  const [dayBookings, setDayBookings] = useState<Booking[]>([])

  const {
    service: { establishment },
  } = booking
  const isConfirmed = isFuture(booking.date)

  useEffect(() => {
    const fetch = async () => {
      if (!selectedDay) return
      const bookings = await getBookings({
        date: selectedDay,
        serviceId: booking.service.id,
      })
      setDayBookings(bookings)
    }
    fetch()
  }, [selectedDay, booking.service.id])

  const selectedDate = useMemo(() => {
    if (!selectedDay || !selectedTime) return
    return set(selectedDay, {
      hours: Number(selectedTime?.split(":")[0]),
      minutes: Number(selectedTime?.split(":")[1]),
    })
  }, [selectedDay, selectedTime])

  const handleCancelBooking = async () => {
    try {
      await deleteBooking(booking.id)
      setIsSheetOpen(false)
      toast.success("Reserva cancelada com sucesso!")
    } catch (error) {
      console.error(error)
      toast.error("Erro ao cancelar reserva. Tente novamente.")
    }
  }

  const handleUpdateBooking = async () => {
    try {
      if (!selectedDate) return
      await updateBooking({
        bookingId: booking.id,
        date: selectedDate,
      })
      toast.success("Reserva atualizada com sucesso!")
      setIsEditSheetOpen(false)
      setIsSheetOpen(false)
    } catch (error) {
      console.error(error)
      toast.error("Erro ao atualizar reserva. Tente novamente.")
    }
  }

  const handleSheetOpenChange = (isOpen: boolean) => {
    setIsSheetOpen(isOpen)
  }

  const handleEditSheetOpenChange = (isOpen: boolean) => {
    setSelectedDay(undefined)
    setSelectedTime(undefined)
    setDayBookings([])
    setIsEditSheetOpen(isOpen)
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDay(date)
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
  }

  const timeList = useMemo(() => {
    if (!selectedDay) return []
    return getTimeList({
      bookings: dayBookings,
      selectedDay,
      durationMinutes: booking.service.durationMinutes,
      businessHours: {
        openingTime: establishment.openingTime,
        closingTime: establishment.closingTime,
        saturdayOpeningTime: establishment.saturdayOpeningTime,
        saturdayClosingTime: establishment.saturdayClosingTime,
      },
    })
  }, [dayBookings, selectedDay, booking.service.durationMinutes, establishment])

  return (
    <Sheet open={isSheetOpen} onOpenChange={handleSheetOpenChange}>
      <SheetTrigger className="w-full min-w-[90%]">
        <Card className="min-w-[90%]">
          <CardContent className="flex justify-between p-0">
            {/* ESQUERDA */}
            <div className="flex flex-col gap-2 py-5 pl-5">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={booking.service.establishment.imageUrl} />
                </Avatar>
                <p className="text-sm xl:text-base">
                  {booking.service.establishment.name}
                </p>
              </div>
              <h3 className="ml-8 text-start text-sm font-semibold xl:text-base">
                {booking.service.name}
              </h3>
              <Badge
                className="ml-7 w-fit text-xs xl:text-sm"
                variant={isConfirmed ? "default" : "secondary"}
              >
                {isConfirmed ? "Confirmado" : "Finalizado"}
              </Badge>
            </div>
            {/* DIREITA */}
            <div className="flex flex-col items-center justify-center border-l-2 border-solid px-5">
              <p className="text-sm capitalize">
                {format(booking.date, "MMMM", { locale: ptBR })}
              </p>
              <p className="text-2xl">
                {format(booking.date, "dd", { locale: ptBR })}
              </p>
              <p className="text-sm">
                {format(booking.date, "HH:mm", { locale: ptBR })}
              </p>
            </div>
          </CardContent>
        </Card>
      </SheetTrigger>
      <SheetContent className="w-[85%]">
        <SheetHeader>
          <SheetTitle className="text-left">Informações da Reserva</SheetTitle>
        </SheetHeader>

        <div className="relative mt-6 flex h-[180px] w-full items-end">
          <Image
            alt={`Mapa do estabelecimento ${booking.service.establishment.name}`}
            src="/map.svg"
            fill
            className="rounded-xl object-cover"
          />

          <Card className="z-50 mx-5 mb-3 w-full rounded-xl">
            <CardContent className="flex items-center gap-3 px-5 py-3">
              <Avatar>
                <AvatarImage src={establishment.imageUrl} />
              </Avatar>
              <div>
                <h3 className="font-bold">{establishment.name}</h3>
                <p className="text-xs">{establishment.address}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-6">
          <Badge
            className="w-fit"
            variant={isConfirmed ? "default" : "secondary"}
          >
            {isConfirmed ? "Confirmado" : "Finalizado"}
          </Badge>

          <div className="mb-3 mt-6">
            <BookingSummary
              service={booking.service}
              selectedDate={booking.date}
            />
          </div>

          <div className="space-y-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {establishment.phones.map((phone: any, index: number) => (
              <PhoneItem key={index} phone={phone} />
            ))}
          </div>
        </div>
        <SheetFooter className="mt-6">
          <div className="flex items-center gap-3">
            <SheetClose asChild>
              <Button variant="outline" className="w-full">
                Voltar
              </Button>
            </SheetClose>

            {isConfirmed && (
              <>
                <Sheet
                  open={isEditSheetOpen}
                  onOpenChange={handleEditSheetOpenChange}
                >
                  <SheetTrigger asChild>
                    <Button variant="secondary" className="w-full">
                      Editar Reserva
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="w-[85%] px-0">
                    <SheetHeader>
                      <SheetTitle className="text-center">
                        Editar Reserva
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
                                    selectedTime === time
                                      ? "default"
                                      : "outline"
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
                          service={booking.service}
                          selectedDate={selectedDate}
                        />
                      </div>
                    )}
                    <SheetFooter className="mt-1 px-4">
                      <Button
                        className="w-full"
                        onClick={handleUpdateBooking}
                        disabled={!selectedDay || !selectedTime}
                      >
                        Confirmar
                      </Button>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>

                <Dialog>
                  <DialogTrigger className="w-full">
                    <Button variant="destructive" className="w-full">
                      Cancelar Reserva
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="w-[90%]">
                    <DialogHeader>
                      <DialogTitle>
                        Você deseja cancelar sua reserva?
                      </DialogTitle>
                      <DialogDescription>
                        Ao cancelar, você perderá sua reserva e não poderá
                        recuperá-la. Essa ação é irreversível.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-row gap-3">
                      <DialogClose asChild>
                        <Button variant="secondary" className="w-full">
                          Voltar
                        </Button>
                      </DialogClose>
                      <DialogClose className="w-full">
                        <Button
                          variant="destructive"
                          onClick={handleCancelBooking}
                          className="w-full"
                        >
                          Confirmar
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default BookingItem
