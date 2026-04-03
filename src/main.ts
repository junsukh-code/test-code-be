import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Create DB schema if needed — use createSchema with wrap:false for SQLite compatibility
  const orm = app.get(MikroORM);
  const generator = orm.getSchemaGenerator();
  await generator.ensureDatabase();
  
  // Get the SQL statements and execute them one by one (SQLite doesn't support multi-statement)
  const sql = await generator.getUpdateSchemaSQL({ safe: false, wrap: false });
  if (sql.trim()) {
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    const connection = orm.em.getConnection();
    for (const stmt of statements) {
      try {
        await connection.execute(stmt);
      } catch {
        // Ignore errors for already-existing tables/indexes
      }
    }
  }

  // URI versioning — all routes have /v1/ prefix
  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = process.env['PORT'] ?? 3000;
  await app.listen(port);
  console.log(`Application running on http://localhost:${port}`);
}

bootstrap().catch(console.error);
