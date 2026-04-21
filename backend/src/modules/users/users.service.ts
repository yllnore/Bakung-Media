import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async findAll() {
    return this.userRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');
    return user;
  }

  async findByUsername(username: string) {
    const user = await this.userRepo.findOne({
      where: { username },
      relations: ['articles'],
    });
    if (!user) throw new NotFoundException('Penulis tidak ditemukan');
    return user;
  }

  async create(dto: {
    email: string; password: string; displayName: string;
    username?: string; role?: UserRole; bio?: string;
  }) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email sudah terdaftar');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.userRepo.create({ ...dto, passwordHash });
    const saved = await this.userRepo.save(user);
    const { passwordHash: _, ...result } = saved;
    return result;
  }

  async update(id: string, dto: Partial<{ displayName: string; bio: string; avatarUrl: string; role: UserRole; isActive: boolean }>) {
    await this.findById(id);
    await this.userRepo.update(id, dto);
    return this.findById(id);
  }

  async remove(id: string) {
    await this.findById(id);
    await this.userRepo.softDelete(id);
    return { message: 'User berhasil dihapus' };
  }
}
