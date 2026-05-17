"use client"

import { Establishment } from "@prisma/client"
import { Button } from "../../_components/ui/button"
import { Input } from "../../_components/ui/input"
import { Label } from "../../_components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "../../_components/ui/card"
import { updateEstablishment } from "../../_actions/update-establishment"
import { toast } from "sonner"
import { useState } from "react"

interface SettingsManagerProps {
  establishment: Establishment
}

export const SettingsManager = ({ establishment }: SettingsManagerProps) => {
  const [phones, setPhones] = useState(establishment.phones)

  const handlePhoneChange = (index: number, value: string) => {
    const newPhones = [...phones]
    newPhones[index] = value
    setPhones(newPhones)
  }

  const addPhone = () => setPhones([...phones, ""])
  const removePhone = (index: number) => setPhones(phones.filter((_, i) => i !== index))

  const handleSave = async (formData: FormData) => {
    try {
      await updateEstablishment({
        id: establishment.id,
        name: formData.get("name") as string,
        address: formData.get("address") as string,
        phones: phones.filter(p => p.trim() !== ""),
        openingTime: formData.get("openingTime") as string,
        closingTime: formData.get("closingTime") as string,
        saturdayOpeningTime: formData.get("saturdayOpeningTime") as string,
        saturdayClosingTime: formData.get("saturdayClosingTime") as string,
      })

      toast.success("Configurações atualizadas com sucesso!")
    } catch (_error) {
      toast.error("Erro ao atualizar configurações.")
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Dados Gerais</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSave} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Estabelecimento</Label>
                <Input id="name" name="name" defaultValue={establishment.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Endereço</Label>
                <Input id="address" name="address" defaultValue={establishment.address} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Telefones</Label>
              {phones.map((phone, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={phone}
                    onChange={(e) => handlePhoneChange(index, e.target.value)}
                    placeholder="(00) 00000-0000"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removePhone(index)}
                    disabled={phones.length === 1}
                  >
                    ✕
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addPhone}>
                Adicionar Telefone
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Horário Semana (Seg-Sex)</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Abertura</Label>
                    <Input type="time" name="openingTime" defaultValue={establishment.openingTime} required />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Fechamento</Label>
                    <Input type="time" name="closingTime" defaultValue={establishment.closingTime} required />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Horário Sábado</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Abertura</Label>
                    <Input type="time" name="saturdayOpeningTime" defaultValue={establishment.saturdayOpeningTime} required />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Fechamento</Label>
                    <Input type="time" name="saturdayClosingTime" defaultValue={establishment.saturdayClosingTime} required />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Button type="submit" className="w-full">
              Salvar Alterações
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
