import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const doctors = [
  {
    name: "Dr. Sarah Chen",
    specialty: "General Physician",
    bio: "Board-certified with 15 years of experience in primary care.",
  },
  {
    name: "Dr. Michael Patel",
    specialty: "Cardiologist",
    bio: "Specializing in heart health and preventive cardiology.",
  },
  {
    name: "Dr. Emily Johnson",
    specialty: "Dermatologist",
    bio: "Expert in skin conditions and cosmetic dermatology.",
  },
];

async function main() {
  await prisma.doctor.deleteMany({});
  await prisma.doctor.createMany({ data: doctors });
  console.log("Seeded 3 doctors");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
