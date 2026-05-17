import Header from "../_components/header"
import Search from "../_components/search"
import ServiceItem from "../_components/service-item"
import { db } from "../_lib/prisma"
import { categoryKeywords } from "../_constants/search"

interface ServicesPageProps {
  searchParams: {
    category?: string
  }
}

const ServicesPage = async ({ searchParams }: ServicesPageProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orConditions: any[] = []

  if (searchParams?.category) {
    // 1. Busca exata pela nova categoria
    orConditions.push({ category: searchParams.category })

    // 2. Busca por nome (fallback para serviços que ainda não têm a tag cadastrada)
    const keywords = categoryKeywords[searchParams.category] ?? [searchParams.category]
    for (const kw of keywords) {
      orConditions.push({
        name: { contains: kw, mode: "insensitive" },
      })
    }
  }

  const [services, establishment] = await Promise.all([
    db.service.findMany({
      where: orConditions.length > 0 ? { OR: orConditions } : {},
      include: {
        establishment: {
          select: {
            name: true,
          },
        },
      },
    }),
    db.establishment.findFirst()
  ])

  const businessHours = establishment ? {
    openingTime: establishment.openingTime,
    closingTime: establishment.closingTime,
    saturdayOpeningTime: establishment.saturdayOpeningTime,
    saturdayClosingTime: establishment.saturdayClosingTime,
  } : {
    openingTime: "08:30",
    closingTime: "18:00",
    saturdayOpeningTime: "09:30",
    saturdayClosingTime: "18:00"
  }

  const searchLabel = searchParams.category

  return (
    <div>
      <Header />
      <div className="mx-auto my-6 max-w-[1200px] px-5">
        <Search />
      </div>
      <div className="mx-auto mb-5 max-w-[1200px] px-4">
        {searchLabel && (
          <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
            {`Serviços da categoria: ${searchLabel}`}
          </h2>
        )}
        
        {services.length === 0 && searchLabel && (
          <p className="text-sm text-gray-400 mt-4">Nenhum serviço encontrado para esta categoria.</p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {services.map((service: any) => (
            <div key={service.id} className="min-w-0">
              <ServiceItem
                service={JSON.parse(JSON.stringify(service))}
                businessHours={businessHours}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ServicesPage
