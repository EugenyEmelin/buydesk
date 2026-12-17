import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/**
 * Глобальный инфраструктурный модуль доступа к БД через Prisma.
 * Регистрирует и экспортирует `PrismaService`, чтобы доменные модули
 * могли инжектировать его без повторного подключения модуля БД.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
