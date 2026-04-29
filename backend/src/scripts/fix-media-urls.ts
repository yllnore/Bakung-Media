import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Media } from '../modules/media/entities/media.entity';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const mediaRepo = dataSource.getRepository(Media);

  const oldBase = 'http://localhost:3001';
  const newBase = process.env.APP_URL || 'http://10.135.231.152:3001';

  console.log(`Updating media URLs from ${oldBase} to ${newBase}...`);

  const medias = await mediaRepo.find();
  let count = 0;

  for (const media of medias) {
    if (media.url && media.url.startsWith(oldBase)) {
      media.url = media.url.replace(oldBase, newBase);
      await mediaRepo.save(media);
      count++;
    }
  }

  console.log(`Successfully updated ${count} media URLs.`);
  await app.close();
}

bootstrap();
