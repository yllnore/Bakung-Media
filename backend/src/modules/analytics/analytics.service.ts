import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article, ArticleStatus } from '../articles/entities/article.entity';
import { User } from '../users/entities/user.entity';
import { NewsletterSubscriber } from '../newsletter/entities/newsletter-subscriber.entity';
import { AuditLog } from '../audit-log/entities/audit-log.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Article) private articleRepo: Repository<Article>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(NewsletterSubscriber) private subscriberRepo: Repository<NewsletterSubscriber>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
  ) {}

  async getDashboardSummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalArticles,
      publishedCount,
      draftCount,
      pendingReviewCount,
      scheduledCount,
      todayCount,
      expiredCount,
      recentArticles,
      oldestArticles,
      expiredArticles,
      recentActivities,
    ] = await Promise.all([
      this.articleRepo.count(),
      this.articleRepo.count({ where: { status: ArticleStatus.PUBLISHED } }),
      this.articleRepo.count({ where: { status: ArticleStatus.DRAFT } }),
      this.articleRepo.count({ where: { status: ArticleStatus.PENDING_REVIEW } }),
      this.articleRepo.count({ where: { status: ArticleStatus.SCHEDULED } }),
      this.articleRepo
        .createQueryBuilder('a')
        .where('a.status = :s', { s: ArticleStatus.PUBLISHED })
        .andWhere('a.publishedAt >= :today', { today })
        .getCount(),
      this.articleRepo
        .createQueryBuilder('a')
        .where('a.expiresAt IS NOT NULL')
        .andWhere('a.expiresAt < :now', { now: new Date() })
        .getCount(),
      this.articleRepo.find({
        order: { createdAt: 'DESC' },
        take: 5,
        relations: ['author', 'category', 'featuredImage'],
      }),
      this.articleRepo.find({
        order: { createdAt: 'ASC' },
        take: 5,
        relations: ['author', 'category', 'featuredImage'],
      }),
      this.articleRepo
        .createQueryBuilder('a')
        .leftJoinAndSelect('a.author', 'author')
        .leftJoinAndSelect('a.category', 'category')
        .leftJoinAndSelect('a.featuredImage', 'featuredImage')
        .where('a.expiresAt IS NOT NULL')
        .andWhere('a.expiresAt < :now', { now: new Date() })
        .orderBy('a.expiresAt', 'DESC')
        .take(5)
        .getMany(),
      this.auditLogRepo.find({
        order: { createdAt: 'DESC' },
        take: 5,
        relations: ['user'],
      }),
    ]);

    return {
      articles: {
        total: totalArticles,
        published: publishedCount,
        draft: draftCount,
        pendingReview: pendingReviewCount,
        scheduled: scheduledCount,
        today: todayCount,
        expired: expiredCount,
      },
      recentArticles,
      oldestArticles,
      expiredArticles,
      recentActivities,
    };
  }
}
