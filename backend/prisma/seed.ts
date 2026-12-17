import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { faker } from '@faker-js/faker';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const db = new PrismaClient({ adapter });

const main = async () => {
  const user = await db.user.create({
    data: {
      email: faker.internet.email(),
      name: faker.person.fullName(),
      address: faker.location.streetAddress(),
    },
  });

  const products = await Promise.all(
    Array.from({ length: 1000 }, () => {
      const createdAt = faker.date.recent({ days: 30 });
      return db.product.create({
        data: {
          name: faker.commerce.productName(),
          description: faker.lorem.paragraph(),
          price: faker.number.float({ min: 235, max: 11055, fractionDigits: 2 }),
          createdAt,
          updatedAt: createdAt,
        },
      });
    }),
  );

  await Promise.all(
    Array.from({ length: 1000 }, () => {
      const createdAt = faker.date.recent({ days: 30 });
      const selectedProducts = faker.helpers.arrayElements(products, {
        min: 1,
        max: 3,
      });

      const calculatedTotal = selectedProducts.reduce(
        (sum, product) => sum + Number(product.price),
        0,
      );

      return db.order.create({
        data: {
          total: Number(calculatedTotal.toFixed(2)),
          createdAt,
          updatedAt: createdAt,
          userId: user.id,
          products: {
            connect: selectedProducts.map((product) => ({ id: product.id })),
          },
        },
      });
    }),
  );
};

main()
  .catch((error: unknown) => {
    console.error('Ошибка при сидировании БД:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
