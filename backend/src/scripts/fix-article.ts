import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Article } from '../modules/articles/entities/article.entity';
import { Media } from '../modules/media/entities/media.entity';

async function fix() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const articleRepo = app.get(getRepositoryToken(Article));
  const mediaRepo = app.get(getRepositoryToken(Media));

  const article = await articleRepo.findOne({
    where: { title: 'Empat Sosok Founder Kajo Production' }
  });

  const media = await mediaRepo.findOne({
    where: {},
    order: { createdAt: 'DESC' as any }
  });

  if (article && media) {
    article.featuredImageId = media.id;
    await articleRepo.save(article);
    console.log(`Fixed article "${article.title}" with image ID: ${media.id}`);
  } else {
    console.log('Article or Media not found');
  }

  await app.close();
}

fix();
