import { NestFactory } from '@nestjs/core';
import { Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const port = 3000;
  const app = await NestFactory.create(AppModule);

  app.useGlobalInterceptors(new LoggingInterceptor(new Reflector()));

  await app.listen(port);

  logger.log(
    `--------------------------------------------------------------------------`,
  );
  logger.log(`🚀 APLICACIÓN INICIALIZADA CON ÉXITO`);
  logger.log(`🟢 Entorno activo: ${process.env.NODE_ENV || 'development'}`);
  logger.log(`🔊 Servidor corriendo en: http://localhost:${port}`);
  logger.log(
    `📊 GraphQL Playground disponible en: http://localhost:${port}/graphql`,
  );
  logger.log(
    `--------------------------------------------------------------------------`,
  );
}
bootstrap();
