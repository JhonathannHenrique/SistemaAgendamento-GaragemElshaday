import EstablishmentItem from "../_components/establishment-item"
import Header from "../_components/header"
import Search from "../_components/search"
import { db } from "../_lib/prisma"
import { categoryKeywords } from "../_constants/search"

interface EstablishmentsPageProps {
  searchParams: {
    title?: string
    service?: string
    category?: string
  }
}

const EstablishmentsPage = async ({ searchParams }: EstablishmentsPageProps) => {
  // Build OR conditions based on params
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orConditions: any[] = []

  if (searchParams?.title) {
    orConditions.push({
      name: { contains: searchParams.title, mode: "insensitive" },
    })
  }

  if (searchParams?.service) {
    orConditions.push({
      services: {
        some: { name: { contains: searchParams.service, mode: "insensitive" } },
      },
    })
  }

  if (searchParams?.category) {
    const keywords = categoryKeywords[searchParams.category] ?? [searchParams.category]
    for (const kw of keywords) {
      orConditions.push({
        services: {
          some: { name: { contains: kw, mode: "insensitive" } },
        },
      })
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const establishments = await (db as any).establishment.findMany({
    where: orConditions.length > 0 ? { OR: orConditions } : {},
  })

  const searchLabel =
    searchParams.category ?? searchParams.title ?? searchParams.service

  return (
    <div>
      <Header />
      <div className="mx-auto my-6 max-w-[1200px] px-5">
        <Search />
      </div>
      <div className="mx-auto mb-5 max-w-[1200px] px-4">
        {searchLabel && (
          <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
            {searchParams.category
              ? `Categoria: ${searchLabel}`
              : `Resultados para "${searchLabel}"`}
          </h2>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {establishments.map((establishment: any) => (
            <EstablishmentItem key={establishment.id} establishment={establishment} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default EstablishmentsPage
