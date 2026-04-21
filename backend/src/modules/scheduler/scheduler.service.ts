import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Article, ArticleStatus } from '../articles/entities/article.entity';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    @InjectRepository(Article) private articleRepo: Repository<Article>,
  ) {}

  // Runs every minute — publishes scheduled articles when their time has come
  @Cron(CronExpression.EVERY_MINUTE)
  async publishScheduledArticles() {
    const now = new Date();
    const scheduled = await this.articleRepo.find({
      where: {
        status: ArticleStatus.SCHEDULED,
        publishedAt: LessThanOrEqual(now),
      },
    });

    if (scheduled.length === 0) return;

    for (const article of scheduled) {
      article.status = ArticleStatus.PUBLISHED;
      await this.articleRepo.save(article);
      this.logger.log(`✅ Auto-published: "${article.title}" (ID: ${article.id})`);
    }

    this.logger.log(`Processed ${scheduled.length} scheduled article(s)`);
  }
}
