/*
  Warnings:

  - The primary key for the `_OrderToProduct` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `orders` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `orders` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `products` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `products` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `A` on the `_OrderToProduct` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `B` on the `_OrderToProduct` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- 1. Сначала удаляем ВСЕ внешние ключи (включая orders_user_id_fkey)
ALTER TABLE "orders" DROP CONSTRAINT "orders_user_id_fkey";
ALTER TABLE "_OrderToProduct" DROP CONSTRAINT "_OrderToProduct_A_fkey";
ALTER TABLE "_OrderToProduct" DROP CONSTRAINT "_OrderToProduct_B_fkey";

-- 2. Меняем типы колонок на UUID без удаления данных
ALTER TABLE "_OrderToProduct" DROP CONSTRAINT "_OrderToProduct_AB_pkey",
ALTER COLUMN "A" SET DATA TYPE UUID USING "A"::uuid,
ALTER COLUMN "B" SET DATA TYPE UUID USING "B"::uuid,
ADD CONSTRAINT "_OrderToProduct_AB_pkey" PRIMARY KEY ("A", "B");

ALTER TABLE "orders" DROP CONSTRAINT "orders_pkey",
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::uuid,
ALTER COLUMN "id" SET DEFAULT uuidv7(),
ALTER COLUMN "user_id" SET DATA TYPE UUID USING "user_id"::uuid,
ADD CONSTRAINT "orders_pkey" PRIMARY KEY ("id");

ALTER TABLE "products" DROP CONSTRAINT "products_pkey",
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::uuid,
ALTER COLUMN "id" SET DEFAULT uuidv7(),
ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");

ALTER TABLE "users" DROP CONSTRAINT "users_pkey",
ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::uuid,
ALTER COLUMN "id" SET DEFAULT uuidv7(),
ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");

-- 3. Возвращаем внешние ключи обратно
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "_OrderToProduct" ADD CONSTRAINT "_OrderToProduct_A_fkey" FOREIGN KEY ("A") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_OrderToProduct" ADD CONSTRAINT "_OrderToProduct_B_fkey" FOREIGN KEY ("B") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
