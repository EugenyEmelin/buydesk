import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { createValidationPipe } from './common/pipes/validation.pipe.js';
import { ErrorCode } from '@buydesk/shared/errors/error-codes.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalPipes(createValidationPipe(ErrorCode.VALIDATION_FAILED));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
