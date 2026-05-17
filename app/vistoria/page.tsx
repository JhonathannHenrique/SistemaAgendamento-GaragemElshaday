"use client"

import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { useState } from "react"
import { Camera, User, Car, ClipboardCheck, Trash2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "../_components/ui/button"
import { Input } from "../_components/ui/input"
import { Label } from "../_components/ui/label"
import { Textarea } from "../_components/ui/textarea"
import { toast } from "sonner"

interface InspectionItem {
  category: string
  label: string
  status: "OK" | "AVARIA"
  observations: string
  photos: string[]
}

const INITIAL_ITEMS = [
  { category: "Exterior", label: "Pintura e Funilaria" },
  { category: "Exterior", label: "Pneus e Rodas" },
  { category: "Exterior", label: "Vidros e Retrovisores" },
  { category: "Pneus", label: "Estado das Rodas e Pneus" },
  { category: "Iluminação", label: "Faróis e Lanternas" },
  { category: "Interior", label: "Bancos e Revestimentos" },
  { category: "Interior", label: "Painel e Multimídia" },
  { category: "Extras", label: "Estepe e Macaco" },
]

export default function VistoriaPage() {
  const [clientName, setClientName] = useState("")
  const [vehicleModel, setVehicleModel] = useState("")
  const [plate, setPlate] = useState("")
  const [km, setKm] = useState("")
  const [items, setItems] = useState<InspectionItem[]>(
    INITIAL_ITEMS.map((item) => ({
      ...item,
      status: "OK",
      observations: "",
      photos: [],
    }))
  )
  const [isGenerating, setIsGenerating] = useState(false)

  const handleStatusChange = (index: number, status: "OK" | "AVARIA") => {
    const newItems = [...items]
    newItems[index].status = status
    setItems(newItems)
  }

  const handleObservationChange = (index: number, observations: string) => {
    const newItems = [...items]
    newItems[index].observations = observations
    setItems(newItems)
  }

  const handleAddPhoto = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (items[index].photos.length >= 3) {
      toast.error("Máximo 3 fotos por item")
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const newItems = [...items]
      newItems[index].photos.push(event.target?.result as string)
      setItems(newItems)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  const handleRemovePhoto = (itemIndex: number, photoIndex: number) => {
    const newItems = [...items]
    newItems[itemIndex].photos.splice(photoIndex, 1)
    setItems(newItems)
  }

  const handleGeneratePDF = async () => {
    if (isGenerating) return
    setIsGenerating(true)

    try {
      const doc = new jsPDF()

      const name = (clientName || "Cliente").toUpperCase()
      const p = (plate || "S/P").toUpperCase()
      const model = (vehicleModel || "Veículo").toUpperCase()
      const mileage = km || "0"
      const dataHora = new Date().toLocaleString("pt-BR")

      // design styles matching the HTML original
      const corPrimaria = [203, 6, 19]
      const corFundo = [248, 249, 250]

      // Header
      doc.setFillColor(30, 30, 30)
      doc.rect(0, 0, 210, 45, "F")

      // Attempt to add logo
      try {
        doc.addImage("/Logo-GE.png", "PNG", 15, 10, 40, 25)
      } catch (_logoError) {
        doc.setFont("helvetica", "bold")
        doc.setFontSize(22)
        doc.setTextColor(255, 255, 255)
        doc.text("GARAGEM", 15, 22)
        doc.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2])
        doc.text("ELSHADAY", 15, 32)
      }

      doc.setFontSize(14)
      doc.setTextColor(255, 255, 255)
      doc.setFont("helvetica", "bold")
      doc.text("RELATÓRIO DE VISTORIA", 130, 22, { align: "left" })

      doc.setFontSize(9)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(180, 180, 180)
      doc.text(`DATA: ${dataHora}`, 130, 28)
      doc.text(`ID: #${Math.floor(Math.random() * 90000) + 10000}`, 130, 33)

      // Vehicle Data Box
      doc.setFillColor(corFundo[0], corFundo[1], corFundo[2])
      doc.roundedRect(15, 50, 180, 30, 3, 3, "F")
      doc.setDrawColor(220, 220, 220)
      doc.roundedRect(15, 50, 180, 30, 3, 3, "S")

      const labelStyle = (x: number, y: number, text: string) => {
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.setFont("helvetica", "bold")
        doc.text(text, x, y)
      }

      const valueStyle = (x: number, y: number, text: string) => {
        doc.setFontSize(11)
        doc.setTextColor(40, 40, 40)
        doc.setFont("helvetica", "bold")
        doc.text(text, x, y)
      }

      labelStyle(20, 58, "CLIENTE")
      valueStyle(20, 66, name)
      labelStyle(85, 58, "VEÍCULO")
      valueStyle(85, 66, model)
      labelStyle(145, 58, "PLACA")
      valueStyle(145, 66, p)
      labelStyle(175, 58, "KM")
      valueStyle(175, 66, mileage)

      // Items Table
      const tableData = items.map((item) => [
        item.label.toUpperCase(),
        item.status,
        item.status === "AVARIA" ? item.observations : "Conforme padrões.",
      ])

      // @ts-ignore
      autoTable(doc, {
        startY: 90,
        head: [["ITEM DE INSPEÇÃO", "STATUS", "OBSERVAÇÕES DETALHADAS"]],
        body: tableData,
        theme: "grid",
        headStyles: {
          fillColor: [40, 40, 40],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          halign: "center",
          fontSize: 10,
        },
        columnStyles: {
          0: { cellWidth: 50, fontStyle: "bold" },
          1: { cellWidth: 30, halign: "center" },
          2: { cellWidth: "auto" },
        },
        styles: { fontSize: 9, cellPadding: 6, valign: "middle" },
        didDrawCell: function (data: { section: string; column: { index: number }; cell: { raw: string } }) {
          if (data.section === "body" && data.column.index === 1) {
            const status = data.cell.raw
            if (status === "OK") {
              doc.setTextColor(16, 185, 129)
            } else {
              doc.setTextColor(corPrimaria[0], corPrimaria[1], corPrimaria[2])
              doc.setFont("helvetica", "bold")
            }
          }
        },
      })

      // Photos
      // @ts-expect-error lastAutoTable is added by the autoTable plugin
      let finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15
      const itemsWithPhotos = items.filter((item) => item.photos.length > 0)

      if (itemsWithPhotos.length > 0) {
        if (finalY > 230) {
          doc.addPage()
          finalY = 20
        }

        doc.setFillColor(corPrimaria[0], corPrimaria[1], corPrimaria[2])
        doc.rect(15, finalY, 180, 8, "F")
        doc.setFontSize(10)
        doc.setTextColor(255, 255, 255)
        doc.setFont("helvetica", "bold")
        doc.text("REGISTRO FOTOGRÁFICO DE AVARIAS", 105, finalY + 5.5, { align: "center" })

        finalY += 15

        for (const item of itemsWithPhotos) {
          if (finalY > 230) {
            doc.addPage()
            finalY = 20
          }

          doc.setFontSize(9)
          doc.setTextColor(40, 40, 40)
          doc.setFont("helvetica", "bold")
          doc.text(`• ${item.label.toUpperCase()}`, 15, finalY)
          finalY += 6

          let xPos = 15
          for (const img of item.photos) {
            doc.setDrawColor(200, 200, 200)
            doc.rect(xPos, finalY, 44, 44)
            doc.addImage(img, "JPEG", xPos + 1, finalY + 1, 42, 42)
            xPos += 47
          }
          finalY += 52
        }
      }

      // Footer
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFillColor(30, 30, 30)
        doc.rect(0, 282, 210, 15, "F")
        doc.setFontSize(8)
        doc.setTextColor(255, 255, 255)
        doc.text("GARAGEM ELSHADAY", 105, 289, { align: "center" })
        doc.setTextColor(150, 150, 150)
        doc.text(`Página ${i} de ${pageCount}`, 195, 289, { align: "right" })
      }

      const pdfBlob = doc.output("blob")
      const fileName = `Vistoria_${p}_${model.replace(/\s+/g, "_")}.pdf`
      const file = new File([pdfBlob], fileName, { type: "application/pdf" })

      const textoMensagem = `Olá *${name}*! 🚗✌️

Segue o *Relatório de Vistoria Digital* do seu *${model}* (Placa: ${p}).

Realizamos uma inspeção detalhada para garantir a máxima transparência e cuidado com seu veículo durante nossa estadia.

📍 *Favor conferir o documento anexo.*

Para darmos sequência aos serviços, por favor responda com: **"DE ACORDO"**.

*Garagem Elshaday* 🫧🔴✨`

      // Copy the message text to clipboard first
      try {
        await navigator.clipboard.writeText(textoMensagem)
      } catch (_clipboardError) {
        // Clipboard may fail silently on some devices
      }

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          // Share ONLY the file — no text, to avoid WhatsApp creating two attachments
          await navigator.share({
            files: [file],
          })
          toast.success("PDF compartilhado! A mensagem foi copiada — basta colar no WhatsApp.")
        } catch (err: unknown) {
          if (err instanceof Error && err.name === 'AbortError') {
            return
          }
          downloadPDF(pdfBlob, fileName)
          toast.success("PDF baixado! A mensagem foi copiada — basta colar no WhatsApp.")
        }
      } else {
        downloadPDF(pdfBlob, fileName)
        toast.success("PDF baixado! A mensagem foi copiada — basta colar no WhatsApp.")
      }
    } catch (error) {
      console.error(error)
      toast.error("Ocorreu um erro ao gerar o relatório.")
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadPDF = (blob: Blob, fileName: string) => {
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = fileName
    link.click()
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-red-500/30 pb-10">

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-[70px] bg-black/80 backdrop-blur-md border-b border-[#222] z-50 flex items-center">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <Link href="/agendamentos">
                <ArrowLeft size={20} />
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <Image src="/Logo-GE.png" alt="Garagem Elshaday" width={35} height={35} className="object-contain" />
              <div className="font-black text-base uppercase tracking-tighter hidden sm:block">
                  GARAGEM <span className="text-[#CB0613]">ELSHADAY</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] font-extrabold opacity-80 text-right text-gray-400">
            VISTORIA<br />DIGITAL
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-[600px] px-4 pt-24 space-y-6">
        {/* Client Data */}
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5 space-y-5 shadow-2xl">
          <div className="text-[#CB0613] font-extrabold uppercase text-[13px] tracking-wider flex items-center gap-2">
            <User size={16} strokeWidth={3} />
            Dados do Cliente
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-gray-400 uppercase">Nome do Cliente</Label>
              <Input 
                value={clientName} 
                onChange={(e) => setClientName(e.target.value)} 
                placeholder="Nome completo" 
                className="bg-black border-[#222] focus-visible:ring-[#CB0613]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-gray-400 uppercase">Modelo / Marca</Label>
              <Input 
                value={vehicleModel} 
                onChange={(e) => setVehicleModel(e.target.value)} 
                placeholder="Ex: VW Golf"
                className="bg-black border-[#222] focus-visible:ring-[#CB0613]"
              />
            </div>
          </div>
        </div>

        {/* Vehicle Data */}
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5 space-y-5 shadow-2xl">
          <div className="text-[#CB0613] font-extrabold uppercase text-[13px] tracking-wider flex items-center gap-2">
            <Car size={16} strokeWidth={3} />
            Dados do Veículo
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-gray-400 uppercase">Placa</Label>
              <Input 
                value={plate} 
                onChange={(e) => setPlate(e.target.value)} 
                placeholder="ABC-1234"
                className="bg-black border-[#222] focus-visible:ring-[#CB0613]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[11px] font-semibold text-gray-400 uppercase">Quilometragem (KM)</Label>
              <Input 
                type="number"
                value={km} 
                onChange={(e) => setKm(e.target.value)} 
                placeholder="00000"
                className="bg-black border-[#222] focus-visible:ring-[#CB0613]"
              />
            </div>
          </div>
        </div>

        {/* Inspection Items */}
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5 space-y-5 shadow-2xl">
          <div className="text-[#CB0613] font-extrabold uppercase text-[13px] tracking-wider flex items-center gap-2">
            <ClipboardCheck size={16} strokeWidth={3} />
            Itens de Inspeção
          </div>
          <div className="divide-y divide-[#222]">
            {items.map((item, index) => (
              <div key={index} className="py-5 first:pt-0 last:pb-0 space-y-4">
                <div className="flex justify-between items-center gap-4">
                  <div className="flex-1">
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{item.category}</div>
                    <div className="text-[15px] font-semibold">{item.label}</div>
                  </div>
                  <div className="flex bg-black rounded-xl border border-[#222] p-1 h-10 w-fit">
                    <button 
                      onClick={() => handleStatusChange(index, "OK")}
                      className={`px-4 rounded-lg text-[11px] font-extrabold transition-all ${item.status === "OK" ? "bg-emerald-500 text-white shadow-lg" : "text-gray-600 hover:text-gray-400"}`}
                    >
                      OK
                    </button>
                    <button 
                      onClick={() => handleStatusChange(index, "AVARIA")}
                      className={`px-3 rounded-lg text-[11px] font-extrabold transition-all ${item.status === "AVARIA" ? "bg-[#CB0613] text-white shadow-lg" : "text-gray-600 hover:text-gray-400"}`}
                    >
                      AVARIA
                    </button>
                  </div>
                </div>

                {item.status === "AVARIA" && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300 space-y-3">
                    <Textarea 
                      placeholder="Descreva os detalhes da avaria aqui..."
                      value={item.observations}
                      onChange={(e) => handleObservationChange(index, e.target.value)}
                      className="bg-black border-[#222] focus-visible:ring-[#CB0613] min-h-[80px]"
                    />
                    <div className="space-y-3">
                      <Label className="cursor-pointer">
                        <div className="bg-[#1a1a1a] border border-[#222] rounded-xl p-3 flex items-center justify-center gap-2 text-[13px] font-semibold hover:bg-[#222] transition-colors">
                          <Camera size={18} />
                          Adicionar Foto da Avaria
                        </div>
                        <Input 
                          type="file" 
                          accept="image/*" 
                          capture="environment" 
                          className="hidden" 
                          onChange={(e) => handleAddPhoto(index, e)} 
                        />
                      </Label>
                      {item.photos.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {item.photos.map((photo, pIdx) => (
                            <div key={pIdx} className="relative group">
                              <div className="w-20 h-20 rounded-xl border-2 border-[#CB0613] bg-cover bg-center" style={{ backgroundImage: `url(${photo})` }} />
                              <button 
                                onClick={() => handleRemovePhoto(index, pIdx)}
                                className="absolute -top-1.5 -right-1.5 bg-[#CB0613] text-white rounded-full p-1 shadow-lg hover:scale-110 transition-transform"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <Button 
          onClick={handleGeneratePDF}
          disabled={isGenerating}
          className="w-full bg-[#CB0613] hover:bg-[#A0050F] text-white py-8 rounded-2xl text-base font-black uppercase tracking-widest shadow-[0_8px_25px_rgba(203,6,19,0.4)] transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGenerating ? "Gerando Relatório..." : "Finalizar e Enviar ao Cliente"}
        </Button>
      </main>
    </div>
  )
}
