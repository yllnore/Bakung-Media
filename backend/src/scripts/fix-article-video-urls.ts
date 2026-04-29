import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Article } from '../modules/articles/entities/article.entity';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const articleRepo = dataSource.getRepository(Article);

  const oldBase = 'http://localhost:3001';
  const newBase = process.env.APP_URL || 'http://10.135.231.152:3001';

  console.log(`Updating article video URLs from ${oldBase} to ${newBase}...`);

  const articles = await articleRepo.find();
  let count = 0;

  for (const article of articles) {
    if (article.videoUrl && article.videoUrl.startsWith(oldBase)) {
      article.videoUrl = article.videoUrl.replace(oldBase, newBase);
      await articleRepo.save(article);
      count++;
    }
  }

  console.log(`Successfully updated ${count} article video URLs.`);
  await app.close();
}

bootstrap();
