import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NewsletterSubscriber } from './entities/newsletter-subscriber.entity';

@Injectable()
export class NewsletterService {
  constructor(
    @InjectRepository(NewsletterSubscriber)
    private subscriberRepo: Repository<NewsletterSubscriber>,
  ) {}

  async subscribe(email: string) {
    const existing = await this.subscriberRepo.findOne({ where: { email } });
    if (existing) {
      if (existing.isActive) throw new ConflictException('Email sudah terdaftar sebagai subscriber');
      // Reactivate if previously unsubscribed
      existing.isActive = true;
      existing.unsubscribedAt = null;
      return this.subscriberRepo.save(existing);
    }
    const subscriber = this.subscriberRepo.create({ email, confirmedAt: new Date() });
    return this.subscriberRepo.save(subscriber);
  }

  findAll(page = 1, limit = 20) {
    return this.subscriberRepo.findAndCount({
      where: { isActive: true },
      order: { subscribedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async unsubscribe(id: string) {
    await this.subscriberRepo.update(id, { isActive: false, unsubscribedAt: new Date() });
    return { message: 'Berhasil unsubscribe' };
  }

  async exportCsv(): Promise<string> {
    const subscribers = await this.subscriberRepo.find({ where: { isActive: true } });
    const header = 'email,tanggal_subscribe\n';
    const rows = subscribers
      .map((s) => `${s.email},${s.subscribedAt.toISOString()}`)
      .join('\n');
    return header + rows;
  }
}
