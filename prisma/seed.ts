// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("@prisma/client")

const prisma = new PrismaClient()

async function seedDatabase() {
  try {
    // Delete existing data to start fresh with a single shop
    await prisma.barbershopService.deleteMany()
    await prisma.barbershop.deleteMany()

    const services = [
      {
        name: "Lavação Simples",
        description: "Lavagem completa da carroceria, rodas e caixas de roda.",
        price: 50.0,
        imageUrl:
          "https://utfs.io/f/0ddfbd26-a424-43a0-aaf3-c3f1dc6be6d1-1kgxo7.png",
      },
      {
        name: "Lavação Detalhada",
        description: "Lavagem minuciosa com pincéis de detalhamento e produtos de alta performance.",
        price: 120.0,
        imageUrl:
          "https://utfs.io/f/e6bdffb6-24a9-455b-aba3-903c2c2b5bde-1jo6tu.png",
      },
      {
        name: "Polimento Comercial",
        description: "Remoção de riscos leves e restauração do brilho original da pintura.",
        price: 350.0,
        imageUrl:
          "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
      },
      {
        name: "Higienização Interna",
        description: "Limpeza profunda dos bancos, teto, carpete e painel do veículo.",
        price: 250.0,
        imageUrl:
          "https://utfs.io/f/2118f76e-89e4-43e6-87c9-8f157500c333-b0ps0b.png",
      },
      {
        name: "Cristalização de Vidros",
        description: "Aplicação de repelente de água no para-brisa para maior segurança em dias de chuva.",
        price: 80.0,
        imageUrl:
          "https://utfs.io/f/c4919193-a675-4c47-9f21-ebd86d1c8e6a-4oen2a.png",
      },
      {
        name: "Hidratação de Couro",
        description: "Limpeza e hidratação dos bancos de couro para evitar rachaduras.",
        price: 150.0,
        imageUrl:
          "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
      },
    ]

    const barbershop = await prisma.barbershop.create({
      data: {
        name: "Garagem Elshaday",
        address: "Av. Principal, 1000 - Centro",
        imageUrl: "https://utfs.io/f/c97a2dc9-cf62-468b-a851-bfd2bdde775f-16p.png", // Car wash/detailing placeholder image
        phones: ["(11) 99999-9999", "(11) 99999-9998"],
        description:
          "A Garagem Elshaday é especializada em estética automotiva de alto padrão. Oferecemos serviços de lavação detalhada, polimento de excelência, vitrificação e higienização completa para que o seu veículo obtenha a aparência de zero quilômetro. Qualidade e cuidado em cada detalhe.",
      },
    })

    for (const service of services) {
      await prisma.barbershopService.create({
        data: {
          name: service.name,
          description: service.description,
          price: service.price,
          barbershop: {
            connect: {
              id: barbershop.id,
            },
          },
          imageUrl: service.imageUrl,
        },
      })
    }

    // Fechar a conexão com o banco de dados
    await prisma.$disconnect()
    console.log("Database seeded with Garagem Elshaday!")
  } catch (error) {
    console.error("Erro ao criar a loja:", error)
  }
}

seedDatabase()
