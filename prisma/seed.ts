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
        imageUrl: "/CristalizacaoVidros.jpg.jpeg",
        durationMinutes: 60,
      },
      {
        name: "Descontaminação de pintura",
        description: "Remoção de impurezas da pintura como seiva de árvore e piche.",
        price: 150.0,
        imageUrl: "/Descontaminacaojpeg.jpeg",
        durationMinutes: 90,
      },
      {
        name: "Enceramento técnico",
        description: "Aplicação de cera de alta performance para brilho e proteção.",
        price: 100.0,
        imageUrl: "/Enceramento.jpg.jpeg",
        durationMinutes: 60,
      },
      {
        name: "Higienização interna",
        description: "Limpeza profunda dos bancos, teto, carpete e painel do veículo.",
        price: 250.0,
        imageUrl: "/HigienizacaoInterna.jpeg",
        durationMinutes: 180,
      },
      {
        name: "Limpeza convencional carros pequenos",
        description: "Lavagem externa e limpeza interna em carros de pequeno porte.",
        price: 50.0,
        imageUrl: "/LimpezaPequenos.jpg.jpeg",
        durationMinutes: 60,
      },
      {
        name: "Limpeza convencional carros SUV",
        description: "Lavagem externa e limpeza interna em carros de grande porte/SUV.",
        price: 80.0,
        imageUrl: "/LimpezaSUV.jpg.jpeg",
        durationMinutes: 80,
      },
      {
        name: "Limpeza detalhada",
        description: "Lavagem minuciosa com pincéis de detalhamento e produtos de alta performance.",
        price: 120.0,
        imageUrl: "/Detahada.jpg.jpeg",
        durationMinutes: 120,
      },
      {
        name: "Limpeza de motor",
        description: "Limpeza técnica do motor com produtos biodegradáveis e proteção.",
        price: 100.0,
        imageUrl: "/LimpezaMotor.jpeg",
        durationMinutes: 90,
      },
      {
        name: "Pacote diamante 💎",
        description: "O combo mais completo: limpeza detalhada, higienização interna, polimento técnico e proteção.",
        price: 1600.0,
        imageUrl: "/PacoteDiamante.jpg.jpeg",
        category: "Pacotes",
        durationMinutes: 480,
      },
      {
        name: "Pacote Polimento + Vitrificação 3 anos",
        description: "Incluso: Limpeza, Descontaminação de pintura, Polimento, Vitrificação de 3 anos, Proteção e durabilidade sobre o verniz",
        price: 1300.0,
        imageUrl: "/PolimentoVitrificacao.jpeg",
        category: "Pacotes",
        durationMinutes: 480,
      },
      {
        name: "Pacote de detalhamento+ higienização+ enceramento",
        description: "Pacote de detalhamento+ higienização+ enceramento em máquina + aplicação de selante sobre verniz",
        price: 750.0,
        imageUrl: "/PacoteDetalhamento.jpg.jpeg",
        category: "Pacotes",
        durationMinutes: 300,
      },
      {
        name: "Pacote de detalhamento master",
        description: "Analise completa sobre o veículo, fazendo todas as partes necessárias que o carro precisa dês de motor, externa, e interna, pacote completo",
        price: 800.0,
        imageUrl: "/PacoteDetalhamentoMaster.jpg.jpeg",
        category: "Pacotes",
        durationMinutes: 480,
      },
      {
        name: "Polimento comercial",
        description: "Remoção de riscos leves e restauração do brilho original da pintura.",
        price: 350.0,
        imageUrl: "/PolimentoComercial.jpg.jpeg",
        durationMinutes: 180,
      },
      {
        name: "Polimento técnico",
        description: "Correção técnica de pintura para remoção de hologramas e riscos mais profundos.",
        price: 550.0,
        imageUrl: "/PolimentoTecnico.jpeg",
        durationMinutes: 300,
      },
      {
        name: "Vitrificação de 3 anos de proteção média",
        description: "Aplicação de revestimento cerâmico de alta durabilidade para proteção extrema da pintura.",
        price: 1200.0,
        imageUrl: "/Vitrificacao.jpeg",
        durationMinutes: 180,
      },
    ]

    const establishment = await prisma.establishment.create({
      data: {
        name: "Garagem Elshaday",
        address: "Av. Principal, 1000 - Centro",
        imageUrl: "/espacoFisico.jpeg",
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
          establishment: {
            connect: {
              id: establishment.id,
            },
          },
          imageUrl: service.imageUrl,
          category: service.category || null,
          durationMinutes: service.durationMinutes,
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
