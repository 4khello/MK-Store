import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.product.createMany({
    data: [
      {
        name: "سماعة بلوتوث",
        slug: "bluetooth-headset",
        shortDescription: "سماعة لاسلكية عملية",
        description: "سماعة بلوتوث بجودة صوت ممتازة وبطارية قوية.",
        price: 799,
        stock: 20,
        sku: "HEADSET-001"
      },
      {
        name: "باور بانك 10000",
        slug: "powerbank-10000",
        shortDescription: "شحن سريع وخفيف",
        description: "باور بانك مناسب للاستخدام اليومي والسفر.",
        price: 999,
        stock: 15,
        sku: "PWB-10000-001"
      }
    ],
    skipDuplicates: true
  });

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
