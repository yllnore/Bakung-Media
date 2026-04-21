import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ArticlesService } from '../src/modules/articles/articles.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const articlesService = app.get(ArticlesService);

  const res = await articlesService.findAll({ limit: 20 });
  console.log('--- ARTICLES LOG ---');
  res.data.forEach(a => {
    console.log(`Title: ${a.title}`);
    console.log(`Slug: ${a.slug}`);
    console.log(`Status: ${a.status}`);
    console.log(`PublishedAt: ${a.publishedAt}`);
    console.log(`ExpiresAt: ${a.expiresAt}`);
    console.log('---');
  });

  await app.close();
}
bootstrap();
