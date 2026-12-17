import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ConfigModule } from '@nestjs/config';
import { OrdersModule } from './app/orders/orders.module.js';
import { PrismaModule } from './infrastructure/database/prisma/index.js';
import { APP_FILTER } from '@nestjs/core';
import { DomainExceptionFilter } from './common/filters/domain-exception.filter.js';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY,
      appSecret: process.env.OBSERVE_APP_SECRET,
      serviceId: 'buydesk-backend',
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    OrdersModule,
  ],
  providers: [
    // Важно!: в NestJS при нескольких глобальных фильтрах порядок имеет значение
    // при равном уровне специфичности перехвата
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: PrismaExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
