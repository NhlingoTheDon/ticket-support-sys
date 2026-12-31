import { PrismaClient, Priority, Status } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BCRYPT_COST = 12;
const SEED_PASSWORD = "password123";

const users = [
  { email: "alice@example.com", name: "Alice Anderson", ticketCount: 60 },
  { email: "bob@example.com", name: "Bob Brown", ticketCount: 40 },
];

async function main() {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, BCRYPT_COST);
  const priorities = [Priority.LOW, Priority.MEDIUM, Priority.HIGH];

  for (const user of users) {
    const saved = await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, passwordHash },
      create: { email: user.email, name: user.name, passwordHash },
    });

    // Remove old seeded tickets for this user so the seed is repeatable.
    await prisma.ticket.deleteMany({ where: { userId: saved.id } });

    const now = Date.now();
    const tickets = Array.from({ length: user.ticketCount }, (_, i) => ({
      userId: saved.id,
      subject: `Sample ticket ${i + 1} for ${user.name.split(" ")[0]}`,
      description: `This is seeded ticket ${i + 1} for ${user.email}. It shows how the list and detail pages look.`,
      priority: priorities[i % priorities.length],
      status: i % 4 === 0 ? Status.CLOSED : Status.OPEN,
      createdAt: new Date(now - i * 60 * 60 * 1000),
    }));

    await prisma.ticket.createMany({ data: tickets });
  }

  console.log(
    `Seeded ${users.length} users and ${users.reduce((sum, u) => sum + u.ticketCount, 0)} tickets. Seed password: ${SEED_PASSWORD}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
