import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Compromisso } from '../compromissos/compromisso.entity.js';
import { Divida } from '../dividas/divida.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';
import { Usuario } from '../usuarios/usuario.entity.js';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Usuario, Compromisso, Divida, Lancamento, MetaMensal],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  synchronize: false,
});
