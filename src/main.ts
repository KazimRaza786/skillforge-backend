import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Set global API prefix
  app.setGlobalPrefix('api');

  // Configure strict CORS for default Vite port
  app.enableCors({
    origin: ['http://localhost:5173'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type, Accept, Authorization',
    exposedHeaders: 'Authorization',
  });

  // Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('SkillForge Compliance Platform API')
    .setDescription('Auto-generated compliance auditing, user tracking, course enrolments, certification quizzes, and WebSockets telemetry API documentation.')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`[Bootstrap] SkillForge backend listening on port ${port}`);
  console.log(`[Bootstrap] Swagger API specifications mounted at: http://localhost:${port}/api`);
}
bootstrap();
