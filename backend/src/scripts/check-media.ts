import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Media } from '../modules/media/entities/media.entity';

async function check() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const repo = app.get(getRepositoryToken(Media));
  const media = await repo.find({
    order: { createdAt: 'DESC' as any },
    take: 10
  });

  console.log('--- LATEST MEDIA ---');
  media.forEach((m: any) => {
    console.log(`- ${m.id}: ${m.filename} (${m.url})`);
  });

  await app.close();
}

check();
