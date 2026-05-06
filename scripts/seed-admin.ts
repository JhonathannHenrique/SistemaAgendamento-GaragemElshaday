import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.adminSettings.findFirst();
  if (existing) {
    console.log("Admin settings already exist. Password:", existing.password);
    return;
  }

  await prisma.adminSettings.create({
    data: {
      password: "admin", // Default password
    },
  });
  console.log("Admin password seeded successfully. Default password is 'admin'");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
