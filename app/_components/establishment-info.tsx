import { Establishment } from "@prisma/client"
import Image from "next/image"

import { Avatar, AvatarImage } from "./ui/avatar"
import { Card, CardContent } from "./ui/card"

interface EstablishmentInfoProps {
  establishment: Establishment
}

export function EstablishmentInfo({ establishment }: EstablishmentInfoProps) {
  return (
    <a 
      href="https://maps.app.goo.gl/2pRCDQZQGjC8f5c1A"
      target="_blank"
      rel="noopener noreferrer"
      className="relative flex h-[180px] w-full items-end transition-opacity hover:opacity-90"
    >
      <Image
        alt={`Mapa de ${establishment.name}`}
        src="/map.svg"
        fill
        className="rounded-xl object-cover"
      />

      <Card className="z-50 mx-5 mb-3 w-full rounded-xl lg:mx-12 lg:mb-5 cursor-pointer">
        <CardContent className="flex items-center gap-3 px-5 py-3">
          <Avatar>
            <AvatarImage src={establishment.imageUrl} />
          </Avatar>

          <div>
            <h3 className="font-bold">{establishment.name}</h3>
            <p className="text-xs">{establishment.address}</p>
          </div>
        </CardContent>
      </Card>
    </a>
  )
}
