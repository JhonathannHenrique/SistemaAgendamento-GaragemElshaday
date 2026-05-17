"use client"

import { Booking, Service, User } from "@prisma/client"
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Card, CardContent } from "../../_components/ui/card"
import { Badge } from "../../_components/ui/badge"
import { ClockIcon, UserIcon, WrenchIcon } from "lucide-react"

interface DailyPanelProps {
  bookings: (Booking & {
    service: Service
    user: User
  })[]
}

export const DailyPanel = ({ bookings }: DailyPanelProps) => {
  const [currentTime, setCurrentTime] = useState(new Date())

  // Atualiza a hora a cada minuto
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  // Auto-refresh da página a cada 5 minutos para o painel de TV
  useEffect(() => {
    const refreshTimer = setInterval(() => window.location.reload(), 300000)
    return () => clearInterval(refreshTimer)
  }, [])

  return (
    <div className="flex h-screen flex-col bg-slate-950 p-6 text-white overflow-hidden">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-primary">
            Painel Diário de Serviços
          </h1>
          <p className="text-xl text-slate-400">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-5xl font-mono font-bold leading-none">
            {format(currentTime, "HH:mm")}
          </p>
          <Badge variant="outline" className="mt-2 animate-pulse border-primary text-primary">
            Sincronizado
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-auto pb-10">
        {bookings.length === 0 ? (
          <div className="col-span-full flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-800">
            <p className="text-2xl text-slate-500">Nenhum agendamento para hoje</p>
          </div>
        ) : (
          bookings
            .sort((a, b) => a.date.getTime() - b.date.getTime())
            .map((booking) => (
              <Card key={booking.id} className="border-none bg-slate-900 shadow-2xl transition-all hover:scale-[1.02]">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <ClockIcon size={32} />
                      </div>
                      <div>
                        <p className="text-3xl font-bold leading-none">
                          {format(booking.date, "HH:mm")}
                        </p>
                        <p className="text-sm uppercase tracking-widest text-slate-500">
                          Início
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-600 px-3 py-1 text-sm font-bold uppercase">
                      Confirmado
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <UserIcon className="text-primary" size={24} />
                      <p className="text-2xl font-bold tracking-tight text-slate-100">
                        {booking.user.name || "Cliente"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <WrenchIcon className="text-slate-400" size={24} />
                      <p className="text-xl font-medium text-slate-300">
                        {booking.service.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3 mt-4">
                      <p className="text-sm font-bold uppercase text-slate-400">Previsão Entrega</p>
                      <p className="text-lg font-bold text-primary">
                        {format(booking.endDate, "HH:mm")}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 h-2 bg-primary/20">
        <div className="h-full bg-primary animate-progress-bar" style={{ width: "100%" }} />
      </div>
    </div>
  )
}
