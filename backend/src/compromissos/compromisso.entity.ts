import {
  Column,
  Check,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity.js';

@Entity('compromissos')
@Check('CHK_compromissos_periodo', '"fim" > "inicio"')
@Check(
  'CHK_compromissos_status',
  `"status" IN ('agendado', 'concluido', 'cancelado')`,
)
@Check(
  'CHK_compromissos_lembrete',
  '"lembreteMinutos" IS NULL OR "lembreteMinutos" BETWEEN 0 AND 40320',
)
@Index('IDX_compromissos_usuario_inicio', ['usuario', 'inicio'])
export class Compromisso {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 120 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({ type: 'timestamptz' })
  inicio!: Date;

  @Column({ type: 'timestamptz' })
  fim!: Date;

  @Column({ type: 'varchar', length: 20, default: 'agendado' })
  status!: string;

  @Column({ type: 'varchar', length: 180, nullable: true })
  localizacao!: string | null;

  @Column({ type: 'smallint', nullable: true })
  lembreteMinutos!: number | null;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  usuario!: Usuario;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
