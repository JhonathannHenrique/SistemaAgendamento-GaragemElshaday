import { format } from "date-fns"
import { Card, CardContent } from "./ui/card"
import { Establishment, Service } from "@prisma/client"
import { ptBR } from "date-fns/locale"

interface BookingSummaryProps {
  service: Pick<Service, "name" | "price" | "durationMinutes">
  establishment: Pick<Establishment, "name">
  selectedDate: Date
}

import { getEndDateTime } from "../_lib/booking-utils"

const BookingSummary = ({
  service,
  establishment,
  selectedDate,
}: BookingSummaryProps) => {
  return (
    <Card>
      <CardContent className="space-y-3 p-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">{service.name}</h2>
          <p className="text-sm font-bold">
            {Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(Number(service.price))}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm text-gray-400">Data</h2>
          <p className="text-sm">
            {format(selectedDate, "d 'de' MMMM", {
              locale: ptBR,
            })}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm text-gray-400">Horário</h2>
          <p className="text-sm">{format(selectedDate, "HH:mm")}</p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm text-gray-400">Estabelecimento</h2>
          <p className="text-sm">{establishment.name}</p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm text-gray-400">Duração</h2>
          <p className="text-sm">{service.durationMinutes} min</p>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm text-gray-400">Término Estimado</h2>
          <p className="text-sm text-primary">
            {format(getEndDateTime(selectedDate, service.durationMinutes), "dd/MM 'às' HH:mm", {
              locale: ptBR,
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export default BookingSummary
