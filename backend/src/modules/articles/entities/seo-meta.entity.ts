import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
  OneToOne, JoinColumn, ManyToOne,
} from 'typeorm';
import { Media } from '../../media/entities/media.entity';

@Entity('seo_meta')
export class SeoMeta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'meta_title', nullable: true, length: 100 })
  metaTitle: string;

  @Column({ name: 'meta_description', nullable: true, length: 200 })
  metaDescription: string;

  @Column({ name: 'canonical_url', nullable: true })
  canonicalUrl: string;

  @Column({ name: 'og_title', nullable: true, length: 100 })
  ogTitle: string;

  @Column({ name: 'og_description', nullable: true, length: 200 })
  ogDescription: string;

  @ManyToOne(() => Media, { nullable: true })
  @JoinColumn({ name: 'og_image_id' })
  ogImage: Media;

  @Column({ name: 'twitter_card', nullable: true, default: 'summary_large_image' })
  twitterCard: string;

  // Back-reference (set from Article side)
  @OneToOne('Article', 'seo')
  @JoinColumn({ name: 'article_id' })
  article: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
