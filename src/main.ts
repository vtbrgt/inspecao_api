import 'dotenv/config';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove campos que não estão no DTO
      forbidNonWhitelisted: true, // rejeita payload com campos desconhecidos
      transform: true, // converte payload para a instância do DTO
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  // Escuta em 0.0.0.0, não só localhost, para o celular na mesma rede
  // conseguir acessar a API pelo IP do computador (em desenvolvimento) ou
  // para a plataforma de deploy conseguir rotear tráfego externo (em
  // produção).
  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`Inspeção API rodando em http://localhost:${port}`);
}
bootstrap();
