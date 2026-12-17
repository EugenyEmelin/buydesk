import { config } from 'dotenv';
import { defineConfig } from "prisma/config";
import { resolve } from 'node:path';

// Подхватит backend/.env, а если его нет — корневой .env
config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../.env"), override: false });

export default defineConfig({
  schema: 'prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
});
