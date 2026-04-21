import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, DeleteDateColumn,
  ManyToOne, ManyToMany, JoinTable, JoinColumn, OneToOne, OneToMany, Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { Tag } from '../../tags/entities/tag.entity';
import { Media } from '../../media/entities/media.entity';
import { SeoMeta } from './seo-meta.entity';
import { ArticleRevision } from './article-revision.entity';

import { ArticleStatus } from '../enums/article-status.enum';
export { ArticleStatus };

@Entity('articles')
@Index(['status', 'publishedAt'])
@Index(['categoryId', 'status'])
@Index(['authorId', 'status'])
export class Article {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 500 })
  title: string;

  @Column({ unique: true, length: 500 })
  slug: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ nullable: true, length: 500 })
  excerpt: string;

  @Column({
    type: 'enum',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
  })
  status: ArticleStatus;

  @Column({ name: 'author_id', nullable: true })
  authorId: string;

  @ManyToOne(() => User, (user) => user.articles, { nullable: true })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column({ name: 'category_id', nullable: true })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.articles, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ManyToMany(() => Tag, (tag) => tag.articles, { cascade: true })
  @JoinTable({
    name: 'article_tags',
    joinColumn: { name: 'article_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @Column({ name: 'featured_image_id', nullable: true })
  featuredImageId: string;

  @ManyToOne(() => Media, { nullable: true })
  @JoinColumn({ name: 'featured_image_id' })
  featuredImage: Media;

  @OneToOne(() => SeoMeta, (seo) => seo.article, { cascade: true, eager: false })
  seo: SeoMeta;

  @OneToMany(() => ArticleRevision, (rev) => rev.article)
  revisions: ArticleRevision[];

  @Column({ name: 'published_at', nullable: true, type: 'timestamptz' })
  publishedAt: Date | null;

  @Column({ name: 'expires_at', nullable: true, type: 'timestamptz' })
  expiresAt: Date | null;

  @Column({ name: 'view_count', default: 0 })
  viewCount: number;

  @Column({ name: 'revision_note', nullable: true, type: 'text' })
  revisionNote: string;

  @Column({ name: 'video_url', nullable: true, length: 500 })
  videoUrl: string;

  @Column({ name: 'video_start_time', nullable: true, type: 'int' })
  videoStartTime: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
