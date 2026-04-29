import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Media } from './entities/media.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class MediaService {
  private readonly uploadDir: string;
  private readonly baseUrl: string;

  constructor(
    @InjectRepository(Media) private mediaRepo: Repository<Media>,
    private configService: ConfigService,
  ) {
    this.uploadDir = configService.get('UPLOAD_DIR', './uploads');
    this.baseUrl = configService.get('APP_URL', 'http://localhost:3001');
    // Ensure upload dir exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async findAll(page = 1, limit = 24) {
    const [data, total] = await this.mediaRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    // Fix URLs dynamically to match current APP_URL
    const fixedData = data.map(item => this.fixUrl(item));
    
    return { data: fixedData, total, page, limit };
  }

  private fixUrl(media: Media): Media {
    if (media.url && (media.url.includes('localhost') || media.url.includes('192.168.') || media.url.includes('10.'))) {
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
    const filePath = path.join(this.uploadDir, filename);

    // Save file to disk
    fs.writeFileSync(filePath, file.buffer);

    const url = `${this.baseUrl}/uploads/${filename}`;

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
    await this.mediaRepo.softDelete(id);
    return { message: 'File berhasil dihapus' };
  }
}
