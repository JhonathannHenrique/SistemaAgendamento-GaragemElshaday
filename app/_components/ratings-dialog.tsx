"use client"

import { StarIcon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface RatingItem {
  id: string
  score: number
  comment?: string | null
  createdAt: string
  user: {
    name?: string | null
    image?: string | null
  }
}

interface RatingsDialogProps {
  ratings: RatingItem[]
  average: string
  children: React.ReactNode
}

export default function RatingsDialog({
  ratings,
  average,
  children,
}: RatingsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[85vh] w-[95%] max-w-[480px] overflow-y-auto rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="text-left text-lg">Avaliações</DialogTitle>
        </DialogHeader>

        {/* Resumo */}
        <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-card py-4">
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold">{average}</span>
            <div className="mt-1 flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  size={16}
                  className={
                    star <= Math.round(parseFloat(average.replace(",", ".")))
                      ? "fill-primary text-primary"
                      : "text-gray-600"
                  }
                />
              ))}
            </div>
            <span className="mt-1 text-xs text-gray-400">
              {ratings.length}{" "}
              {ratings.length === 1 ? "avaliação" : "avaliações"}
            </span>
          </div>
        </div>

        {/* Lista */}
        {ratings.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-400">
            Nenhuma avaliação ainda. Seja o primeiro!
          </p>
        ) : (
          <div className="space-y-4">
            {ratings.map((rating) => (
              <div
                key={rating.id}
                className="flex gap-3 rounded-xl border border-solid p-4"
              >
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={rating.user?.image ?? ""} />
                  <AvatarFallback>
                    {rating.user?.name?.charAt(0).toUpperCase() ?? "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      {rating.user?.name ?? "Usuário"}
                    </p>
                    <span className="text-xs text-gray-400">
                      {format(new Date(rating.createdAt), "dd/MM/yyyy", {
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                  {/* estrelas individuais */}
                  <div className="mt-0.5 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon
                        key={star}
                        size={13}
                        className={
                          star <= rating.score
                            ? "fill-primary text-primary"
                            : "text-gray-600"
                        }
                      />
                    ))}
                  </div>
                  {rating.comment && (
                    <p className="mt-2 text-sm text-gray-300">
                      {rating.comment}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
