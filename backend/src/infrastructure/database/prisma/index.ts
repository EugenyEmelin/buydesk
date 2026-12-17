export {
  createPrismaClient,
  type CreatePrismaClientOptions,
} from './prisma.client.js';
export {
  extractPrismaTargetFields,
  isPrismaForeignKeyError,
  isPrismaInfrastructureError,
  isPrismaKnownRequestError,
  isPrismaRecordNotFoundError,
  isPrismaUniqueConstraintError,
  isPrismaValidationError,
  PRISMA_ERROR_CODE,
  type PrismaKnownErrorCode,
} from './prisma-error.utils.js';
export { PrismaModule } from './prisma.module.js';
export { PrismaService } from './prisma.service.js';
