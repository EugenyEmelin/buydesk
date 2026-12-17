import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../../../generated/prisma/client.js';
import { createPrismaClient } from './prisma.client.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  public readonly client: PrismaClient;

  constructor(private readonly configService: ConfigService) {
    // Читаем строку подключения строго через ConfigService, а не напрямую из process.env,
    // чтобы уважать порядок загрузки конфигурации и валидацию окружения в NestJS.
    const databaseUrl = this.configService.get<string>('DATABASE_URL');
    console.log('DATABASE_URL', databaseUrl);

    if (typeof databaseUrl !== 'string' || databaseUrl.trim().length === 0) {
      throw new Error(
        'Ключ конфигурации "DATABASE_URL" отсутствует или невалиден в ConfigService',
      );
    }

    this.client = createPrismaClient({ connectionString: databaseUrl });
  }

  /**
   * Явно устанавливаем соединение при инициализации модуля, чтобы проблемы с БД
   * проявлялись на этапе старта приложения, а не на первом пользовательском запросе.
   */
  async onModuleInit(): Promise<void> {
    await this.client.$connect();
    this.logger.log('Соединение с PostgreSQL установлено через PrismaPg');
  }

  /**
   * Корректно закрываем соединения и пул при остановке приложения / hot-reload / тестах.
   */
  async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
    this.logger.log('Соединение с PostgreSQL закрыто');
  }
}
