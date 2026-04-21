import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
  ) {}

  async log(data: {
    user?: User;
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
  }) {
    const entry = this.auditLogRepo.create(data);
    return this.auditLogRepo.save(entry);
  }

  findAll(query: { userId?: string; page?: number; limit?: number }) {
    const { userId, page = 1, limit = 20 } = query;
    const qb = this.auditLogRepo
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (userId) qb.where('log.user_id = :userId', { userId });

    return qb.getManyAndCount().then(([data, total]) => ({
      data, total, page, limit,
    }));
  }
}
