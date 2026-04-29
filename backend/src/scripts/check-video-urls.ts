import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Article } from '../modules/articles/entities/article.entity';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const articleRepo = dataSource.getRepository(Article);

  const articles = await articleRepo.find({
    where: { videoUrl: require('typeorm').Not(require('typeorm').IsNull()) }
  });

  console.log('--- Article Video URLs ---');
  articles.forEach(a => {
    console.log(`ID: ${a.id}, URL: ${a.videoUrl}`);
  });
  console.log('--------------------------');

  await app.close();
}

bootstrap();
