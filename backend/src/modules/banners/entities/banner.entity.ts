import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Media } from '../../media/entities/media.entity';

export enum BannerPosition {
  HEADER = 'header',
  SIDEBAR = 'sidebar',
  IN_ARTICLE = 'in_article',
  FOOTER = 'footer',
}

@Entity('banners')
export class Banner {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @ManyToOne(() => Media, { nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: Media;

  @Column({ name: 'target_url' })
  targetUrl: string;

  @Column({
    type: 'enum',
    enum: BannerPosition,
    default: BannerPosition.SIDEBAR,
  })
  position: BannerPosition;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'start_date', nullable: true, type: 'timestamptz' })
  startDate: Date;

  @Column({ name: 'end_date', nullable: true, type: 'timestamptz' })
  endDate: Date;

  @Column({ name: 'click_count', default: 0 })
  clickCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
