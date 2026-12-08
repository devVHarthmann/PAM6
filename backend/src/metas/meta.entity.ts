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

@Entity('metas_mensais')
@Check('CHK_metas_mes', '"mes" BETWEEN 1 AND 12')
@Check('CHK_metas_ano', '"ano" BETWEEN 2000 AND 9999')
@Check('CHK_metas_tipo', `"tipo" IN ('limite_gastos', 'economia')`)
@Check('CHK_metas_valor', '"valorAlvo" > 0')
@Index('IDX_metas_usuario_periodo', ['usuario', 'ano', 'mes'])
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
