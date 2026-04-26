import Image from "next/image"
import { MenuIcon } from "lucide-react"
import Link from "next/link"

import { Card, CardContent } from "./ui/card"
import SidebarSheet from "./sidebar-sheet"
import { Sheet, SheetTrigger } from "./ui/sheet"
import { Button } from "./ui/button"
import { Navbar } from "./navbar"

const Header = () => {
  return (
    <Card className="w-full rounded-none rounded-bl-xl rounded-br-xl">
      <CardContent className="mx-auto flex max-w-[1180px] flex-row items-center justify-between p-5">
        <Link href="/">
          <Image src="/LogoName.jpeg" alt="Garagem Elshaday" width={100} height={18} style={{ width: "auto", height: "auto" }} />
        </Link>

        <div className="flex items-center gap-1">
          <Navbar />
          <Sheet>
            <SheetTrigger asChild>
              <Button size={"icon"} variant={"outline"}>
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SidebarSheet />
          </Sheet>
        </div>
      </CardContent>
    </Card>
  )
}

export default Header
