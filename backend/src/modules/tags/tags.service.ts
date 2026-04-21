import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagsService {
  constructor(@InjectRepository(Tag) private tagRepo: Repository<Tag>) {}

  findAll() {
    return this.tagRepo.find({ order: { name: 'ASC' } });
  }

  async create(dto: { name: string; slug?: string }) {
    const slug = dto.slug || dto.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const existing = await this.tagRepo.findOne({ where: { slug } });
    if (existing) return existing; // Return existing tag (idempotent)
    return this.tagRepo.save(this.tagRepo.create({ name: dto.name, slug }));
  }

  async remove(id: string) {
    const tag = await this.tagRepo.findOne({ where: { id } });
    if (!tag) throw new NotFoundException('Tag tidak ditemukan');
    await this.tagRepo.remove(tag);
    return { message: 'Tag berhasil dihapus' };
  }
}
