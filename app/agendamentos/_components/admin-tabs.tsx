"use client"

import { Booking, Establishment, Service, User } from "@prisma/client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../_components/ui/tabs"
import { ServiceManager } from "./service-manager"
import { SettingsManager } from "./settings-manager"
import BookingItem from "../../_components/booking-item"
import { Button } from "../../_components/ui/button"
import { MonitorIcon, CalendarIcon, SettingsIcon, WrenchIcon, FilterXIcon, ClipboardCheckIcon } from "lucide-react"
import { useState, useMemo } from "react"
import { DailyPanel } from "./daily-panel"
import { Calendar } from "../../_components/ui/calendar"
import { ptBR } from "date-fns/locale"
import { isSameDay, isToday } from "date-fns"
import Link from "next/link"

interface AdminTabsProps {
  establishment: Establishment & {
    services: Service[]
  }
  allBookings: (Booking & {
    service: Service
    user: User
  })[]
}

export const AdminTabs = ({ establishment, allBookings }: AdminTabsProps) => {
  const [showDailyPanel, setShowDailyPanel] = useState(false)
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined)

  const todayBookings = useMemo(() => {
    return allBookings.filter((booking) => isToday(new Date(booking.date)))
  }, [allBookings])

  const filteredBookings = useMemo(() => {
    if (!selectedDay) return allBookings
    return allBookings.filter((booking) => isSameDay(new Date(booking.date), selectedDay))
  }, [allBookings, selectedDay])

  if (showDailyPanel) {
    return (
      <div className="fixed inset-0 z-[100] bg-black">
        <DailyPanel bookings={todayBookings} />
        <Button
          className="fixed bottom-4 right-4 z-[101]"
          variant="secondary"
          onClick={() => setShowDailyPanel(false)}
        >
          Sair do Painel Diário
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="gap-2 border-primary text-primary hover:bg-primary hover:text-white">
            <Link href="/vistoria">
              <ClipboardCheckIcon size={18} />
              Vistoria
            </Link>
          </Button>
          <Button onClick={() => setShowDailyPanel(true)} variant="outline" className="gap-2 border-primary text-primary hover:bg-primary hover:text-white">
            <MonitorIcon size={18} />
            Painel Diário
          </Button>
        </div>
      </div>

      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
          <TabsTrigger value="bookings" className="gap-2">
            <CalendarIcon size={16} />
            Agendamentos
          </TabsTrigger>
          <TabsTrigger value="services" className="gap-2">
            <WrenchIcon size={16} />
            Serviços
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <SettingsIcon size={16} />
            Configurações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-6">
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="lg:w-[350px]">
              <div className="rounded-md border p-4 bg-card">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">Filtrar por data</h3>
                  {selectedDay && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedDay(undefined)}
                      className="h-8 gap-2 text-xs text-red-400"
                    >
                      <FilterXIcon size={14} />
                      Limpar
                    </Button>
                  )}
                </div>
                <Calendar
                  mode="single"
                  selected={selectedDay}
                  onSelect={setSelectedDay}
                  locale={ptBR}
                  className="rounded-md border"
                />
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <h2 className="text-xl font-semibold">
                {selectedDay
                  ? `Agendamentos de ${selectedDay.toLocaleDateString("pt-BR")}`
                  : "Todos os agendamentos"}
              </h2>

              {filteredBookings.length === 0 ? (
                <p className="text-muted-foreground italic">Nenhum agendamento encontrado para este critério.</p>
              ) : (
                <div className="grid gap-3">
                  {filteredBookings.map((booking) => (
                    <BookingItem key={booking.id} booking={JSON.parse(JSON.stringify(booking))} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="services" className="mt-6">
          <ServiceManager services={establishment.services} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsManager establishment={establishment} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
