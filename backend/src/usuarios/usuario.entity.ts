import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 40 })
  username!: string;

  @Column({ length: 120 })
  nome!: string;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ type: 'varchar', nullable: true, length: 30 })
  telefone!: string | null;

  @Column({ select: false })
  passwordHash!: string;

  @Column({ type: 'varchar', nullable: true, unique: true })
  googleId!: string | null;

  @Column({ default: false })
  emailVerificado!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
