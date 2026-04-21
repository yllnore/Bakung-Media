import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('article_revisions')
export class ArticleRevision {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'article_id' })
  articleId: string;

  @ManyToOne('Article', 'revisions')
  @JoinColumn({ name: 'article_id' })
  article: any;

  @Column({ length: 500 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'changed_by' })
  changedBy: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
