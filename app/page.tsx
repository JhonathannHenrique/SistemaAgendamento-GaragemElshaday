/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "./_lib/prisma"
import Link from "next/link"
import { quickSearchOptions } from "./_constants/search"
import { getServerSession } from "next-auth"
import { authOptions } from "./_lib/auth"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { getConfirmedBookings } from "./_data/get-confirmed-bookings"

import Header from "./_components/header"
import { Button } from "./_components/ui/button"
import EstablishmentItem from "./_components/establishment-item"
import BookingItem from "./_components/booking-item"
import Search from "./_components/search"
import ServiceItem from "./_components/service-item"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./_components/ui/carousel"

const Home = async () => {
  const session = await getServerSession(authOptions)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const establishments = await (db as any).establishment.findMany({
    include: { ratings: true },
  })

  const establishment = await db.establishment.findFirst()

  const recommendedServices = await db.service.findMany({
    where: {
      OR: [
        { category: "Pacotes" },
        { name: { contains: "pacote", mode: "insensitive" } },
      ],
    },
    include: {
      establishment: {
        select: { name: true },
      },
    },
  })

  const businessHours = establishment ? {
    openingTime: establishment.openingTime,
    closingTime: establishment.closingTime,
    saturdayOpeningTime: establishment.saturdayOpeningTime,
    saturdayClosingTime: establishment.saturdayClosingTime,
  } : undefined

  // Order recommended establishments by average rating (desc)
  const establishmentsWithAvg = establishments
    .map((b: any) => {
      const ratings = b.ratings ?? []
      const count = ratings.length
      const avg = count
        ? ratings.reduce((acc: number, r: any) => acc + (r.score ?? 0), 0) /
        count
        : 0
      return { ...b, _avg: avg }
    })
    .sort((a: any, b: any) => (b._avg ?? 0) - (a._avg ?? 0))

  const confirmedBookings = await getConfirmedBookings()

  return (
    <div>
      {/* header */}
      <Header />

      <div className="bg-[url('/background.png')] bg-no-repeat bg-center lg:bg-cover lg:py-14">        <div className="w-full p-3 lg:m-auto lg:flex lg:gap-12 lg:pl-3 lg:pr-8 xl:max-w-[1146px] xl:gap-20 xl:p-0">
        <div className="md:w-[10%]: mt-3 lg:mt-0 lg:w-[35%] lg:flex-1">
          {/* TEXTO */}
          <h2 className="text-xl font-bold lg:text-2xl">
            Olá, {session?.user ? session.user.name : "bem vindo"}!
          </h2>
          <p>
            <span className="capitalize">
              {format(new Date(), "EEEE, dd", { locale: ptBR })}
            </span>
            <span>&nbsp;de&nbsp;</span>
            <span className="capitalize">
              {format(new Date(), "MMMM", { locale: ptBR })}
            </span>
          </p>

          {/* PESQUISA */}
          <div className="mt-6 xl:mt-10">
            <Search />
          </div>

          {/* BUSCA RÁPIDA */}
          <div className="mt-3 flex gap-3 overflow-x-scroll lg:hidden [&::-webkit-scrollbar]:hidden">
            {quickSearchOptions.map((option) => (
              <Button
                className="gap-2 text-sm"
                variant="secondary"
                key={option.title}
                asChild
              >
                <Link href={`/services?category=${option.title}`}>
                  <option.icon size={16} className="shrink-0" />
                  <span className="whitespace-nowrap">{option.title}</span>
                </Link>
              </Button>
            ))}
          </div>

          <div className="">
            {confirmedBookings.length > 0 && (
              <>
                <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
                  Agendamentos
                </h2>

                {/* AGENDAMENTO */}
                <Carousel opts={{ align: "start" }}>
                  <CarouselContent>
                    {confirmedBookings.map((booking) => (
                      <CarouselItem key={booking.id}>
                        <BookingItem
                          booking={JSON.parse(JSON.stringify(booking))}
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="text-md hidden h-10 w-10 disabled:opacity-0 lg:left-[-1.4rem] lg:flex" />
                  <CarouselNext className="text-md hidden h-10 w-10 disabled:opacity-0 lg:right-[-1.4rem] lg:flex" />
                </Carousel>
              </>
            )}
          </div>
        </div>

        <div className="w-full lg:w-[596px]">
          <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:mt-0 lg:text-sm">
            estabelecimento
          </h2>

          <div className="w-full">
            {establishmentsWithAvg.length > 0 && (
              <EstablishmentItem establishment={establishmentsWithAvg[0]} />
            )}
          </div>
        </div>
      </div>
      </div>

      <div className="p-3 lg:m-auto lg:w-[1146px] lg:max-w-[96%] lg:p-0 lg:py-8 lg:pr-1 xl:pr-0">
        <h2 className="mb-3 text-xs font-bold uppercase text-gray-400 lg:text-sm">
          Serviços recomendados
        </h2>

        <Carousel opts={{ align: "start" }}>
          <CarouselContent className="gap-2 xl:gap-4">
          {recommendedServices.map((service: any) => (
              <CarouselItem
                key={service.id}
                className="basis-[85%] sm:basis-1/2 lg:basis-1/3"
              >
                <div className="h-full pr-1 sm:pr-0">
                  <ServiceItem
                    service={JSON.parse(JSON.stringify(service))}
                    businessHours={businessHours || {
                      openingTime: "08:30",
                      closingTime: "18:00",
                      saturdayOpeningTime: "09:30",
                      saturdayClosingTime: "18:00"
                    }}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="text-md hidden h-12 w-12 disabled:opacity-0 lg:left-[-1.4rem] lg:flex" />
          <CarouselNext className="text-md hidden h-12 w-12 disabled:opacity-0 lg:right-[-1.4rem] lg:flex" />
        </Carousel>
      </div>
    </div>
  )
}

export default Home
