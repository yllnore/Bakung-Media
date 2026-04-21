import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('newsletter_subscribers')
export class NewsletterSubscriber {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'confirmed_at', nullable: true, type: 'timestamptz' })
  confirmedAt: Date | null;

  @Column({ name: 'unsubscribed_at', nullable: true, type: 'timestamptz' })
  unsubscribedAt: Date | null;

  @CreateDateColumn({ name: 'subscribed_at' })
  subscribedAt: Date;
}
