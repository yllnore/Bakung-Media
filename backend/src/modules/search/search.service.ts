import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article, ArticleStatus } from '../articles/entities/article.entity';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Article) private articleRepo: Repository<Article>,
  ) {}

  async search(query: { q: string; categoryId?: string; page?: number; limit?: number }) {
    const { q, categoryId, page = 1, limit = 15 } = query;

    if (!q?.trim()) return { data: [], total: 0 };

    const qb = this.articleRepo
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.featuredImage', 'featuredImage')
      .where('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere('article.deleted_at IS NULL')
      .andWhere(
        `(article.title ILIKE :q OR article.excerpt ILIKE :q OR article.content ILIKE :q)`,
        { q: `%${q}%` },
      );

    if (categoryId) {
      qb.andWhere('article.category_id = :categoryId', { categoryId });
    }

    qb.orderBy('article.published_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit), query: q };
  }
}
