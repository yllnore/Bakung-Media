import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './entities/setting.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting) private settingRepo: Repository<Setting>,
  ) {}

  async findAll() {
    const settings = await this.settingRepo.find();
    return settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
  }

  async upsert(key: string, value: any) {
    const existing = await this.settingRepo.findOne({ where: { key } });
    if (existing) {
      existing.value = value;
      return this.settingRepo.save(existing);
    }
    return this.settingRepo.save(this.settingRepo.create({ key, value }));
  }

  async bulkUpsert(settings: Record<string, any>) {
    const promises = Object.entries(settings).map(([key, value]) =>
      this.upsert(key, value),
    );
    await Promise.all(promises);
    return this.findAll();
  }
}
