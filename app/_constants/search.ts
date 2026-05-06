import { Car, Gem, Shield, Sparkles } from "lucide-react"
import { LucideIcon } from "lucide-react"

export interface QuickSearchOption {
  icon: LucideIcon
  title: string
}

export const quickSearchOptions: QuickSearchOption[] = [
  {
    icon: Car,
    title: "Limpeza",
  },
  {
    icon: Sparkles,
    title: "Polimento",
  },
  {
    icon: Shield,
    title: "Proteção",
  },
  {
    icon: Gem,
    title: "Pacotes",
  },
]

/**
 * Mapa de palavras-chave para cada categoria.
 * A busca filtra serviços cujo nome contenha qualquer uma das palavras.
 */
export const categoryKeywords: Record<string, string[]> = {
  Limpeza: ["limpeza", "higienização"],
  Polimento: ["polimento", "descontaminação"],
  Proteção: ["enceramento", "vitrificação", "cristalização"],
  Pacotes: ["pacote"],
}
