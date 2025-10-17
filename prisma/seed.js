const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Create a promo code for testing
  const promo = await prisma.promoCode.create({
    data: {
      code: 'INTERVIEW10',
      type: 'PERCENTAGE',
      value: 10, // 10% off
      maxUses: 100,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    }
  });
  console.log('Created promo:', promo);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });