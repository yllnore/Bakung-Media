
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Article } from './modules/articles/entities/article.entity';
import { Media } from './modules/media/entities/media.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';

async function fixImages() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const articleRepo = app.get<Repository<Article>>(getRepositoryToken(Article));
    const mediaRepo = app.get<Repository<Media>>(getRepositoryToken(Media));

    // 1. Create a few placeholder media if they don't exist
    const placeholders = [];
    for (let i = 1; i <= 5; i++) {
      let media = await mediaRepo.findOne({ where: { filename: `placeholder-${i}.jpg` } });
      if (!media) {
        media = await mediaRepo.save(mediaRepo.create({
          filename: `placeholder-${i}.jpg`,
          originalName: `placeholder-${i}.jpg`,
          mimeType: 'image/jpeg',
          size: 0,
          path: 'remote',
          url: `https://picsum.photos/seed/placeholder${i}/1200/800`,
          altText: 'Placeholder Image',
        }));
        console.log(`✅ Created placeholder media ${i}`);
      }
      placeholders.push(media);
    }

    // 2. Find articles without images
    const articlesWithoutImages = await articleRepo.find({
      where: { featuredImageId: IsNull() }
    });

    console.log(`🔍 Found ${articlesWithoutImages.length} articles without images.`);

    for (let i = 0; i < articlesWithoutImages.length; i++) {
      const article = articlesWithoutImages[i];
      const randomMedia = placeholders[i % placeholders.length];
      article.featuredImageId = randomMedia.id;
      await articleRepo.save(article);
      console.log(`✅ Fixed image for: ${article.title}`);
    }

    console.log('✨ All articles fixed!');
  } catch (err) {
    console.error('❌ Fix failed:', err);
  } finally {
    await app.close();
  }
}

fixImages();
