import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Article } from '../articles/entities/article.entity';
import { User } from '../users/entities/user.entity';
import { NewsletterSubscriber } from '../newsletter/entities/newsletter-subscriber.entity';
import { AuditLog } from '../audit-log/entities/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Article, User, NewsletterSubscriber, AuditLog])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
