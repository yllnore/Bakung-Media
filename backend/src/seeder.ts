import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './modules/users/users.service';
import { UserRole } from './modules/users/entities/user.entity';
import { CategoriesService } from './modules/categories/categories.service';
import { ArticlesService } from './modules/articles/articles.service';
import { ArticleStatus } from './modules/articles/entities/article.entity';
import { Media } from './modules/media/entities/media.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  console.log('🌱 Starting database seeder...');

  try {
    const usersService = app.get(UsersService);
    const categoriesService = app.get(CategoriesService);
    const articlesService = app.get(ArticlesService);

    // 1. Create Default Admin User
    let adminUser;
    try {
      adminUser = await usersService.create({
        email: 'redaksi@bakungmedia.id',
        password: 'password123',
        displayName: 'Editor Bakung',
        username: 'editor_bakung',
        role: UserRole.SUPER_ADMIN,
        bio: 'Aku adalah editor dan super admin dari Bakung Media.',
      });
      console.log('✅ Admin user created: redaksi@bakungmedia.id / password123');
    } catch (e: any) {
      if (e.status === 409) {
        console.log('⚠️ Admin user already exists. Fetching from DB...');
        const users = await usersService.findAll();
        adminUser = users.find(u => u.email === 'redaksi@bakungmedia.id');
      } else {
        throw e;
      }
    }

    // 2. Create Categories
    const catNames = ['Berita', 'Opini', 'Teknologi', 'Feature', 'Review'];
    const categories = [];
    for (const name of catNames) {
      try {
        const cat = await categoriesService.create({ name });
        categories.push(cat);
        console.log(`✅ Category created: ${name}`);
      } catch (e: any) {
        if (e.status === 409) {
            console.log(`⚠️ Category ${name} already exists. Skipping.`);
        } else {
            console.error(e);
        }
      }
    }

    // Refresh categories 
    const allCategories = await categoriesService.findAll();

    // 3. Create Sample Media
    const mediaRepo = app.get<Repository<Media>>(getRepositoryToken(Media));
    const mediaItems = [];
    const mediaData = [
      {
        filename: 'featured-1.jpg',
        originalName: 'featured-1.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        path: 'remote',
        url: 'https://picsum.photos/seed/bakung1/1200/800',
        altText: 'Lanskap Digital',
      },
      {
        filename: 'featured-2.jpg',
        originalName: 'featured-2.jpg',
        mimeType: 'image/jpeg',
        size: 1024,
        path: 'remote',
        url: 'https://picsum.photos/seed/bakung2/1200/800',
        altText: 'Hybrid Work',
      }
    ];

    for (const m of mediaData) {
      const existing = await mediaRepo.findOne({ where: { filename: m.filename } });
      if (existing) {
        mediaItems.push(existing);
      } else {
        const saved = await mediaRepo.save(mediaRepo.create(m));
        mediaItems.push(saved);
        console.log(`✅ Media created: ${m.filename}`);
      }
    }

    // 4. Create Sample Articles
    const sampleArticle1 = {
      title: 'Menyusuri Lanskap Digital: Era Baru Jurnalisme di Indonesia',
      content: '<p>Fenomena ini tidak datang secara tiba-tiba. Tanda-tandanya sudah terlihat sejak beberapa kuartal terakhir ketika algoritma lebih memihak pada konten visual singkat.</p><p>Menurut laporan dari berbagai lembaga riset terkemuka, pergeseran pola konsumsi informasi masyarakat secara radikal mengubah bagaimana produsen berita dan publik berinteraksi.</p>',
      excerpt: 'Bagaimana media masa kini beradaptasi dengan disrupsi teknologi dan algoritma media sosial.',
      categoryId: allCategories.find(c => c.name === 'Feature')?.id,
      authorId: adminUser!.id,
      featuredImageId: mediaItems[0]?.id,
      publishedAt: new Date().toISOString(),
      status: ArticleStatus.PUBLISHED,
    };

    const sampleArticle2 = {
      title: 'Membongkar Mitos Produktivitas di Era Kerja Hybrid',
      content: '<p>Sebuah tinjauan komprehensif tentang bagaimana perusahaan dan karyawan mencari titik tengah dalam sistem kerja jarak jauh paska pandemi.</p>',
      excerpt: 'Banyak yang beranggapan hybrid merusak budaya perusahaan. Betulkah?',
      categoryId: allCategories.find(c => c.name === 'Opini')?.id,
      authorId: adminUser!.id,
      featuredImageId: mediaItems[1]?.id,
      publishedAt: new Date().toISOString(),
      status: ArticleStatus.PUBLISHED,
    };

    await articlesService.create(sampleArticle1 as any, adminUser as any);
    console.log('✅ Article 1 created');
    
    await articlesService.create(sampleArticle2 as any, adminUser as any);
    console.log('✅ Article 2 created');

    console.log('🌟 Seeding complete!');

  } catch (error) {
    console.error('❌ Seeder failed:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
