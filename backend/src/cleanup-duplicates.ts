
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Article } from './modules/articles/entities/article.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

async function cleanupDuplicates() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const articleRepo = app.get<Repository<Article>>(getRepositoryToken(Article));

    const articles = await articleRepo.find({ order: { createdAt: 'DESC' } });
    const seenTitles = new Set();
    const toDelete = [];

    for (const article of articles) {
      if (seenTitles.has(article.title)) {
        toDelete.push(article.id);
      } else {
        seenTitles.add(article.title);
      }
    }

    if (toDelete.length > 0) {
      console.log(`🗑️ Deleting ${toDelete.length} duplicate articles...`);
      await articleRepo.delete(toDelete);
      console.log('✅ Duplicates removed.');
    } else {
      console.log('✅ No duplicates found.');
    }
  } catch (err) {
    console.error('❌ Cleanup failed:', err);
  } finally {
    await app.close();
  }
}

cleanupDuplicates();
