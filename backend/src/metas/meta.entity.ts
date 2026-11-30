import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity.js';

@Entity('metas_mensais')
export class MetaMensal {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 120 })
  titulo!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  valorAlvo!: string;

  @Column({ type: 'smallint' })
  ano!: number;

  @Column({ type: 'smallint' })
  mes!: number;

  @Column({ length: 20 })
  tipo!: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  usuario!: Usuario;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
