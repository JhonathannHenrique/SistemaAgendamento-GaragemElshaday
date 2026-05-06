/* eslint-disable @typescript-eslint/no-explicit-any */
import { EstablishmentInfo } from "@/app/_components/establishment-info"
import Header from "@/app/_components/header"
import PhoneItem from "@/app/_components/phone-item"
import ServiceItem from "@/app/_components/service-item"
import SidebarSheet from "@/app/_components/sidebar-sheet"
import { Button } from "@/app/_components/ui/button"
import { Sheet, SheetTrigger } from "@/app/_components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/app/_components/ui/table"
import { db } from "@/app/_lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/_lib/auth"
import { ChevronLeftIcon, MapPinIcon, MenuIcon, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import RatingForm from "@/app/_components/rating-form"
import RatingsDialog from "@/app/_components/ratings-dialog"

interface EstablishmentPageProps {
  params: {
    id: string
  }
}

const EstablishmentPage = async ({ params }: EstablishmentPageProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const establishment = (await (db as any).establishment.findUnique({
    where: {
      id: params.id,
    },
    include: {
      services: true,
      ratings: {
        include: { user: true },
        orderBy: { createdAt: "desc" },
      },
    },
  })) as any

  const session = await getServerSession(authOptions)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ratings: { id: string; score: number; userId: string; comment?: string | null; createdAt: string; user: { name?: string | null; image?: string | null } }[] =
    (establishment?.ratings ?? []) as any
  const ratingCount = ratings.length
  const average = ratingCount
    ? ratings.reduce((acc: number, r) => acc + (r.score ?? 0), 0) / ratingCount
    : 0
  const averageDisplay = average ? average.toFixed(1).replace(".", ",") : "0,0"
  const userId = (session?.user as any)?.id as string | undefined
  const userRating = ratings.find((r) => r.userId === userId)

  if (!establishment) {
    return notFound()
  }

  return (
    <div>
      <div className="hidden md:block">
        <Header />
      </div>

      <div className="w-full md:m-auto md:w-[1146px] md:max-w-[96%] md:py-10 lg:flex lg:items-start lg:gap-10">
        <div className="lg:flex-1">
          <div className="relative h-[250px] w-full md:h-[485px]">
            <Image
              src={establishment.imageUrl}
              alt={establishment.name}
              fill
              className="object-cover md:rounded-lg"
            />

            <Button
              size="icon"
              variant="secondary"
              className="absolute left-4 top-4"
              asChild
            >
              <Link href="/">
                <ChevronLeftIcon />
              </Link>
            </Button>

            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button
                  size={"icon"}
                  variant={"outline"}
                  className="absolute right-4 top-4"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SidebarSheet />
            </Sheet>
          </div>

          {/* NOME, ENDEREÇO E MÉDIA */}
          <div className="border-b border-solid p-5 md:px-0 lg:flex lg:items-start lg:justify-between lg:border-0">
            <div>
              <h1 className="mb-3 text-xl font-bold lg:text-3xl">
                {establishment.name}
              </h1>

              <div className="mb-2 flex items-center gap-2">
                <MapPinIcon className="text-primary" size={18} />
                <p className="text-sm">{establishment?.address}</p>
              </div>
            </div>

            <RatingsDialog
              ratings={JSON.parse(JSON.stringify(ratings))}
              average={averageDisplay}
            >
              <button className="mx-auto flex max-w-[300px] cursor-pointer flex-col items-center gap-2 rounded-lg bg-card px-5 py-3 transition hover:bg-card/80">
                <div className="flex items-center gap-2">
                  <StarIcon className="fill-primary text-primary" size={18} />
                  <p className="text-sm lg:text-xl">{averageDisplay}</p>
                </div>
                <p className="text-sm">({ratingCount} avaliações)</p>
              </button>
            </RatingsDialog>
          </div>

          {/* FORMULÁRIO DE AVALIAÇÃO */}
          {session && (
            <div className="border-b border-solid p-5 md:px-0">
              <RatingForm
                establishmentId={establishment.id}
                initialScore={userRating?.score ?? null}
                initialComment={userRating?.comment ?? null}
              />
            </div>
          )}

          <div className="space-y-2 border-b border-solid p-5 md:px-0 lg:hidden">
            <h2 className="text-xs font-bold uppercase text-gray-400">
              Sobre nós
            </h2>
            <p className="text-justify text-sm">{establishment.description}</p>
          </div>

          <div className="space-y-3 border-b border-solid p-3 md:px-0 lg:border-0">
            <h2 className="text-xs font-bold uppercase text-gray-400 lg:text-sm">
              Serviços
            </h2>

            <div className="space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
              {establishment.services.map((service: any) => (
                <ServiceItem
                  key={service.id}
                  service={JSON.parse(JSON.stringify(service))}
                  establishment={JSON.parse(JSON.stringify(establishment))}
                />
              ))}
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="w-full lg:w-[32%] lg:rounded-lg lg:bg-card lg:p-5">
          <div className="hidden lg:block">
            <EstablishmentInfo establishment={establishment} />
          </div>

          {/* DESCRIÇÃO */}
          <div className="hidden space-y-3 border-b border-solid p-5 md:px-0 lg:block">
            <h2 className="text-sm font-bold uppercase text-white">
              Sobre Nós
            </h2>

            <p className="text-justify text-sm text-gray-500">
              {establishment?.description}
            </p>
          </div>

          {/* CONTATO */}
          <div className="space-y-3 p-5 md:px-0">
            <h2 className="text-xs font-bold uppercase text-gray-400 lg:text-sm lg:text-white">
              Contato
            </h2>

            {establishment.phones.map((phone: any, index: number) => (
              <PhoneItem key={index} phone={phone} />
            ))}
          </div>

          {/* HORÁRIOS */}
          <div className="hidden border-y border-solid py-3 lg:block">
            <Table>
              <TableBody>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Segunda
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Terça-feira
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Quarta-feira
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Quinta-feira
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Sexta-feira
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Sábado
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    08:00 - 18:00
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-0 border-0">
                  <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                    Domingo
                  </TableCell>
                  <TableCell className="flex justify-end px-0 py-1.5 text-sm text-white">
                    Fechado
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

        </div>
      </div>
    </div>
  )
}

export default EstablishmentPage
