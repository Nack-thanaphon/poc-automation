import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
    credentials: true,
  });

  await app.listen(process.env.BACKEND_PORT ?? process.env.PORT ?? 3001);
}
void bootstrap();
