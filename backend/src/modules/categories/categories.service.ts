import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private categoryRepo: Repository<Category>,
  ) {}

  async findAll() {
    return this.categoryRepo.createQueryBuilder('category')
      .leftJoinAndSelect('category.parent', 'parent')
      .loadRelationCountAndMap('category.articleCount', 'category.articles')
      .where('category.isActive = :isActive', { isActive: true })
      .orderBy('category.sortOrder', 'ASC')
      .addOrderBy('category.name', 'ASC')
      .getMany();
  }

  async findBySlug(slug: string) {
    const cat = await this.categoryRepo.findOne({ where: { slug }, relations: ['children'] });
    if (!cat) throw new NotFoundException('Kategori tidak ditemukan');
    return cat;
  }

  async create(dto: { name: string; slug?: string; description?: string; parentId?: string; sortOrder?: number }) {
    const slug = dto.slug || this.toSlug(dto.name);
    const existing = await this.categoryRepo.findOne({ where: { slug } });
    if (existing) throw new ConflictException('Slug kategori sudah digunakan');
    const cat = this.categoryRepo.create({ ...dto, slug });
    if (dto.parentId) cat.parent = { id: dto.parentId } as any;
    return this.categoryRepo.save(cat);
  }

  async update(id: string, dto: Partial<{ name: string; description: string; sortOrder: number; isActive: boolean }>) {
    const cat = await this.categoryRepo.findOne({ where: { id } });
    if (!cat) throw new NotFoundException('Kategori tidak ditemukan');
    Object.assign(cat, dto);
    return this.categoryRepo.save(cat);
  }

  async remove(id: string) {
    await this.categoryRepo.softDelete(id);
    return { message: 'Kategori berhasil dihapus' };
  }

  private toSlug(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
}
