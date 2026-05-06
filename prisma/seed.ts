// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("@prisma/client")

const prisma = new PrismaClient()

async function seedDatabase() {
  try {
    // Delete existing data to start fresh with a single setup
    await prisma.service.deleteMany()
    await prisma.establishment.deleteMany()

    const services = [
      {
        name: "Cristalização de vidros",
        description: "Aplicação de repelente de água no para-brisa para maior segurança em dias de chuva.",
        price: 80.0,
        durationMinutes: 60,
        imageUrl: "https://utfs.io/f/c4919193-a675-4c47-9f21-ebd86d1c8e6a-4oen2a.png",
      },
      {
        name: "Descontaminação de pintura",
        description: "Remoção de impurezas da pintura como seiva de árvore e piche.",
        price: 150.0,
        durationMinutes: 120,
        imageUrl: "https://utfs.io/f/e6bdffb6-24a9-455b-aba3-903c2c2b5bde-1jo6tu.png",
      },
      {
        name: "Enceramento técnico",
        description: "Aplicação de cera de alta performance para brilho e proteção.",
        price: 100.0,
        durationMinutes: 90,
        imageUrl: "https://utfs.io/f/0ddfbd26-a424-43a0-aaf3-c3f1dc6be6d1-1kgxo7.png",
      },
      {
        name: "Higienização interna",
        description: "Limpeza profunda dos bancos, teto, carpete e painel do veículo.",
        price: 250.0,
        durationMinutes: 240,
        imageUrl: "https://utfs.io/f/2118f76e-89e4-43e6-87c9-8f157500c333-b0ps0b.png",
      },
      {
        name: "Limpeza convencional carros pequenos",
        description: "Lavagem externa e limpeza interna em carros de pequeno porte.",
        price: 50.0,
        durationMinutes: 60,
        imageUrl: "https://utfs.io/f/0ddfbd26-a424-43a0-aaf3-c3f1dc6be6d1-1kgxo7.png",
      },
      {
        name: "Limpeza convencional carros SUV",
        description: "Lavagem externa e limpeza interna em carros de grande porte/SUV.",
        price: 80.0,
        durationMinutes: 90,
        imageUrl: "https://utfs.io/f/0ddfbd26-a424-43a0-aaf3-c3f1dc6be6d1-1kgxo7.png",
      },
      {
        name: "Limpeza detalhada",
        description: "Lavagem minuciosa com pincéis de detalhamento e produtos de alta performance.",
        price: 120.0,
        durationMinutes: 180,
        imageUrl: "https://utfs.io/f/e6bdffb6-24a9-455b-aba3-903c2c2b5bde-1jo6tu.png",
      },
      {
        name: "Limpeza de motor",
        description: "Limpeza técnica do motor com produtos biodegradáveis e proteção.",
        price: 100.0,
        durationMinutes: 60,
        imageUrl: "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
      },
      {
        name: "Pacote diamante 💎",
        description: "O combo mais completo: limpeza detalhada, higienização interna, polimento técnico e proteção.",
        price: 850.0,
        durationMinutes: 360,
        imageUrl: "https://utfs.io/f/c97a2dc9-cf62-468b-a851-bfd2bdde775f-16p.png",
      },
      {
        name: "Polimento comercial",
        description: "Remoção de riscos leves e restauração do brilho original da pintura.",
        price: 350.0,
        durationMinutes: 180,
        imageUrl: "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
      },
      {
        name: "Polimento técnico",
        description: "Correção técnica de pintura para remoção de hologramas e riscos mais profundos.",
        price: 550.0,
        durationMinutes: 240,
        imageUrl: "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
      },
      {
        name: "Vitrificação de 3 anos de proteção média",
        description: "Aplicação de revestimento cerâmico de alta durabilidade para proteção extrema da pintura.",
        price: 1200.0,
        durationMinutes: 480,
        imageUrl: "https://utfs.io/f/c97a2dc9-cf62-468b-a851-bfd2bdde775f-16p.png",
      },
    ]

    const establishment = await prisma.establishment.create({
      data: {
        name: "Garagem Elshaday",
        address: "Av. Principal, 1000 - Centro",
        imageUrl: "https://utfs.io/f/c97a2dc9-cf62-468b-a851-bfd2bdde775f-16p.png",
        phones: ["(11) 99999-9999", "(11) 99999-9998"],
        description:
          "A Garagem Elshaday é especializada em estética automotiva de alto padrão. Oferecemos serviços de lavação detalhada, polimento de excelência, vitrificação e higienização completa.",
      },
    })

    for (const service of services) {
      await prisma.service.create({
        data: {
          name: service.name,
          description: service.description,
          price: service.price,
          durationMinutes: service.durationMinutes,
          establishment: {
            connect: {
              id: establishment.id,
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
