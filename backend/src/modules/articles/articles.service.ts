import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Article } from './entities/article.entity';
import { ArticleStatus } from './enums/article-status.enum';
import { ArticleRevision } from './entities/article-revision.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { Tag } from '../tags/entities/tag.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article) private articleRepo: Repository<Article>,
    @InjectRepository(ArticleRevision) private revisionRepo: Repository<ArticleRevision>,
    @InjectRepository(Tag) private tagRepo: Repository<Tag>,
    private auditLogService: AuditLogService,
  ) {}

  async findAll(query: {
    status?: ArticleStatus;
    categoryId?: string;
    categorySlug?: string;
    authorId?: string;
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: 'newest' | 'oldest' | 'popular' | 'alphabetical';
    filter?: 'expired' | 'active';
  }) {
    const { 
      status, categoryId, categorySlug, authorId, 
      page = 1, limit = 15, search, 
      sortBy = 'newest', filter 
    } = query;

    const qb = this.articleRepo.createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.featuredImage', 'featuredImage')
      .where('article.deletedAt IS NULL');

    if (status) qb.andWhere('article.status = :status', { status });
    if (categoryId) qb.andWhere('article.categoryId = :categoryId', { categoryId });
    if (categorySlug) qb.andWhere('category.slug = :categorySlug', { categorySlug });
    if (authorId) qb.andWhere('article.authorId = :authorId', { authorId });
    
    if (search) {
      qb.andWhere('(article.title ILIKE :search OR article.excerpt ILIKE :search)', { search: `%${search}%` });
    }

    // Filter by Expiry
    if (filter === 'expired') {
      qb.andWhere('article.expiresAt IS NOT NULL AND article.expiresAt < :now', { now: new Date() });
    } else if (filter === 'active') {
      qb.andWhere('(article.expiresAt IS NULL OR article.expiresAt > :now)', { now: new Date() });
    }

    // Sorting
    switch (sortBy) {
      case 'oldest':
        qb.orderBy('article.publishedAt', 'ASC', 'NULLS LAST').addOrderBy('article.createdAt', 'ASC');
        break;
      case 'alphabetical':
        qb.orderBy('article.title', 'ASC');
        break;
      case 'popular':
        qb.orderBy('article.viewCount', 'DESC');
        break;
      default: // newest
        qb.orderBy('article.publishedAt', 'DESC', 'NULLS LAST').addOrderBy('article.createdAt', 'DESC');
    }

    qb.skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    
    // Fix image URLs dynamically
    data.forEach(article => this.fixImageUrl(article));
    
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  private fixImageUrl(article: Article) {
    if (article.featuredImage && article.featuredImage.url) {
      const baseUrl = process.env.APP_URL || 'http://localhost:3001';
      if (article.featuredImage.url.includes('localhost') || article.featuredImage.url.includes('192.168.') || article.featuredImage.url.includes('10.')) {
        const filename = article.featuredImage.url.split('/').pop();
        article.featuredImage.url = `${baseUrl}/uploads/${filename}`;
      }
    }
  }

  async findPublished(query: { categoryId?: string; categorySlug?: string; page?: number; limit?: number; sortBy?: 'newest' | 'popular' }) {
    return this.findAll({ ...query, status: ArticleStatus.PUBLISHED, filter: 'active' });
  }

  async findBySlug(slug: string) {
    const article = await this.articleRepo.createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .leftJoinAndSelect('article.featuredImage', 'featuredImage')
      .leftJoinAndSelect('article.seo', 'seo')
      .where('LOWER(article.slug) = LOWER(:slug)', { slug })
      .getOne();
      
    if (!article) throw new NotFoundException('Artikel tidak ditemukan');

    if (article.status !== ArticleStatus.PUBLISHED) {
      throw new NotFoundException(`Artikel ditemukan (${article.status}), tetapi belum dipublikasikan`);
    }
    
    // Check if expired
    if (article.expiresAt && article.expiresAt < new Date()) {
      throw new NotFoundException('Artikel ini sudah kadaluarsa');
    }

    this.fixImageUrl(article);
    return article;
  }

  async findById(id: string) {
    const article = await this.articleRepo.findOne({
      where: { id },
      relations: ['author', 'category', 'tags', 'featuredImage', 'seo'],
    });
    if (!article) throw new NotFoundException('Artikel tidak ditemukan');
    this.fixImageUrl(article);
    return article;
  }

  async create(dto: CreateArticleDto, currentUser: User) {
    const slug = await this.generateSlug(dto.title);

    const article = new Article();
    Object.assign(article, dto);
    article.slug = slug;
    article.authorId = dto.authorId || currentUser.id;

    // Handle publishedAt
    if (dto.publishedAt) {
      const date = new Date(dto.publishedAt);
      article.publishedAt = isNaN(date.getTime()) ? null : date;
    } else if (dto.status === ArticleStatus.PUBLISHED) {
      article.publishedAt = new Date();
    } else {
      article.publishedAt = null;
    }

    // Handle expiresAt
    if (dto.expiresAt) {
      const date = new Date(dto.expiresAt);
      article.expiresAt = isNaN(date.getTime()) ? null : date;
    }

    if (dto.tagIds?.length) {
      article.tags = await this.tagRepo.findBy({ id: In(dto.tagIds) });
    }

    const saved = await this.articleRepo.save(article);

    // Create initial revision
    await this.revisionRepo.save({
      articleId: saved.id,
      title: saved.title,
      content: saved.content,
      changedBy: currentUser,
    });

    await this.auditLogService.log({
      user: currentUser,
      action: 'CREATE',
      entityType: 'ARTICLE',
      entityId: saved.id,
      newValue: { title: saved.title, status: saved.status },
    });

    return saved;
  }

  async update(id: string, dto: Partial<CreateArticleDto>, currentUser: User) {
    const article = await this.findById(id);

    // Author can only edit own articles
    if (currentUser.role === UserRole.AUTHOR && article.authorId !== currentUser.id) {
      throw new ForbiddenException('Anda tidak punya akses ke artikel ini');
    }

    if (dto.title && dto.title !== article.title) {
      // Only regenerate slug if changed
      const newSlug = await this.generateSlug(dto.title, id);
      article.slug = newSlug;
    }

    if (dto.tagIds !== undefined) {
      article.tags = dto.tagIds.length ? await this.tagRepo.findBy({ id: In(dto.tagIds) }) : [];
    }

    if (dto.status === ArticleStatus.PUBLISHED && !article.publishedAt && !dto.publishedAt) {
      article.publishedAt = new Date();
    }

    Object.assign(article, dto);
    
    // Handle publishedAt
    if (dto.publishedAt) {
      const date = new Date(dto.publishedAt);
      if (!isNaN(date.getTime())) {
        article.publishedAt = date;
      }
    }

    // Handle expiresAt
    if (dto.expiresAt) {
      const date = new Date(dto.expiresAt);
      if (!isNaN(date.getTime())) {
        article.expiresAt = date;
      }
    } else if (dto.expiresAt === null) {
      article.expiresAt = null;
    }

    const saved = await this.articleRepo.save(article);

    // Save revision
    await this.revisionRepo.save({
      articleId: saved.id,
      title: saved.title,
      content: saved.content,
      changedBy: currentUser,
    });

    await this.auditLogService.log({
      user: currentUser,
      action: 'UPDATE',
      entityType: 'ARTICLE',
      entityId: saved.id,
      newValue: { title: saved.title, status: saved.status },
    });

    return saved;
  }

  async updateStatus(id: string, status: ArticleStatus, currentUser: User, note?: string) {
    const article = await this.findById(id);

    if (currentUser.role === UserRole.AUTHOR) {
      const allowed = [ArticleStatus.DRAFT, ArticleStatus.PENDING_REVIEW];
      if (!allowed.includes(status)) {
        throw new ForbiddenException('Author tidak bisa mengubah ke status ini');
      }
    }

    article.status = status;
    if (note) article.revisionNote = note;
    if (status === ArticleStatus.PUBLISHED && !article.publishedAt) {
      article.publishedAt = new Date();
    }

    return this.articleRepo.save(article);
  }

  async softDelete(id: string, currentUser: User) {
    const article = await this.findById(id);
    if (currentUser.role === UserRole.AUTHOR && article.authorId !== currentUser.id) {
      throw new ForbiddenException('Anda tidak punya akses ke artikel ini');
    }
    await this.articleRepo.softDelete(id);

    await this.auditLogService.log({
      user: currentUser,
      action: 'DELETE',
      entityType: 'ARTICLE',
      entityId: id,
    });

    return { message: 'Artikel berhasil dihapus' };
  }

  async getRevisions(id: string) {
    return this.revisionRepo.find({
      where: { articleId: id },
      relations: ['changedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  private async generateSlug(title: string, excludeId?: string): Promise<string> {
    let slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 100);

    let finalSlug = slug;
    let counter = 1;

    while (true) {
      const qb = this.articleRepo.createQueryBuilder('a')
        .withDeleted()
        .where('a.slug = :slug', { slug: finalSlug });
      if (excludeId) qb.andWhere('a.id != :id', { id: excludeId });

      const existing = await qb.getOne();
      if (!existing) break;

      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    return finalSlug;
  }
}
