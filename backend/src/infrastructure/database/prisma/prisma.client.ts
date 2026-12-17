import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../generated/prisma/client.js';

export interface CreatePrismaClientOptions {
  connectionString: string;
}

/**
 * Создаёт экземпляр PrismaClient с драйвер-адаптером Postgres.
 * Вынесено отдельно от NestJS DI для переиспользования в сервисах, скриптах и тестах.
 */
export function createPrismaClient(
  options: CreatePrismaClientOptions,
): PrismaClient {
  const connectionString = options.connectionString.trim();

  if (connectionString.length === 0) {
    throw new Error(
      'DATABASE_URL отсутствует или пустой; не удалось инициализировать PrismaClient',
    );
  }

  const adapter = new PrismaPg({ connectionString });

  return new PrismaClient({ adapter });
}
