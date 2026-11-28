import { AppModule } from '@/app/app.module';
import { ZodValidationPipe } from '@anatine/zod-nestjs';
import { TransformInterceptor } from '@common/interceptors/transform.interceptor';
import { TrimPipe } from '@common/pipes/trim.pipe';
import '@common/utils/ping.util';
import configuration from '@configs/configuration';
import { AppStageEnum } from '@configs/constants/constants';
import { initializeFirebase } from '@configs/firebase/firebase-initializer';
import { setupSwagger } from '@configs/swagger/swagger.config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';

async function bootstrap() {
  initializeFirebase();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
    bodyParser: true,
  });

  app.useBodyParser('json', { limit: '10mb' });
  app.use(helmet());
  app.enableCors({
    origin: (_, callback) => {
      callback(null, true);
    },
  });
  app.useGlobalPipes(
    new TrimPipe(),
    new ZodValidationPipe(),
    new ValidationPipe(),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.setGlobalPrefix('api/v1', {
    exclude: ['/'],
  });
  app.enableShutdownHooks();

  const port = configuration().PORT || 3001;

  if (configuration().APP_STAGE !== AppStageEnum.PRODUCTION) {
    setupSwagger(app);
  }

  // if (configuration().APP_STAGE !== AppStageEnum.LOCAL) {
  //   await connectToRedisClient();
  // }

  await app.listen(port, async () => {
    console.log(`App listening on :${port}`);
  });
}

bootstrap();
