import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Media } from './entities/media.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private readonly uploadDir: string;
  private readonly baseUrl: string;
  private readonly supabase: SupabaseClient | null = null;
  private readonly bucketName: string;

  constructor(
    @InjectRepository(Media) private mediaRepo: Repository<Media>,
    private configService: ConfigService,
  ) {
    this.uploadDir = configService.get('UPLOAD_DIR', './uploads');
    this.baseUrl = configService.get('APP_URL', 'http://localhost:3001');
    
    // Supabase Configuration
    const supabaseUrl = configService.get<string>('SUPABASE_URL');
    const supabaseKey = configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    this.bucketName = configService.get<string>('SUPABASE_STORAGE_BUCKET', 'media');

    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
      this.logger.log('☁️ Supabase Storage initialized');
    } else {
      this.logger.warn('⚠️ Supabase credentials missing. Falling back to local storage.');
      // Ensure upload dir exists for local fallback
      if (!fs.existsSync(this.uploadDir)) {
        fs.mkdirSync(this.uploadDir, { recursive: true });
      }
    }
  }

  async findAll(page = 1, limit = 24) {
    const [data, total] = await this.mediaRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    // Fix URLs dynamically to match current APP_URL if they are local
    const fixedData = data.map(item => this.fixUrl(item));
    
    return { data: fixedData, total, page, limit };
  }

  private fixUrl(media: Media): Media {
    // Only fix if it's a local path and not a cloud URL
    if (media.url && !media.url.includes('supabase.co') && (media.url.includes('localhost') || media.url.includes('192.168.') || media.url.includes('10.'))) {
      const filename = media.url.split('/').pop();
      media.url = `${this.baseUrl}/uploads/${filename}`;
    }
    return media;
  }

  async upload(file: Express.Multer.File, user: User): Promise<Media> {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('Tipe file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF');
    }

    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    let url = '';
    let filePath = '';

    if (this.supabase) {
      // Upload to Supabase Storage
      const { data, error } = await this.supabase.storage
        .from(this.bucketName)
        .upload(filename, file.buffer, {
          contentType: file.mimetype,
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        this.logger.error(`Supabase Upload Error: ${error.message}`);
        throw new BadRequestException(`Gagal mengunggah ke Supabase: ${error.message}`);
      }

      // Get Public URL
      const { data: publicUrlData } = this.supabase.storage
        .from(this.bucketName)
        .getPublicUrl(filename);
      
      url = publicUrlData.publicUrl;
      filePath = data.path;
    } else {
      // Fallback to Local Storage
      filePath = path.join(this.uploadDir, filename);
      fs.writeFileSync(filePath, file.buffer);
      url = `${this.baseUrl}/uploads/${filename}`;
    }

    const media = this.mediaRepo.create({
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: filePath,
      url,
      uploadedBy: user,
    });

    return this.mediaRepo.save(media);
  }

  async update(id: string, dto: { altText?: string; caption?: string }) {
    await this.mediaRepo.update(id, dto);
    return this.mediaRepo.findOne({ where: { id } });
  }

  async remove(id: string) {
    const media = await this.mediaRepo.findOne({ where: { id } });
    if (!media) return { message: 'File tidak ditemukan' };

    // If it's a Supabase file, delete it from storage too
    if (this.supabase && media.url.includes('supabase.co')) {
      const { error } = await this.supabase.storage
        .from(this.bucketName)
        .remove([media.filename]);
      
      if (error) {
        this.logger.error(`Supabase Delete Error: ${error.message}`);
      }
    }

    await this.mediaRepo.softDelete(id);
    return { message: 'File berhasil dihapus' };
  }
}

