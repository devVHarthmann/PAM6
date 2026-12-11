import dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { environmentFilePaths } from '../config/env-paths.js';
import { Compromisso } from '../compromissos/compromisso.entity.js';
import { Conta } from '../contas/conta.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';
import { Usuario } from '../usuarios/usuario.entity.js';
import { PagamentoConta } from '../contas/pagamento-conta.entity.js';
import { RecorrenciaConta } from '../contas/recorrencia-conta.entity.js';

for (const path of environmentFilePaths) {
  dotenv.config({ path, quiet: true });
}

const databaseUrl =
  process.env.TYPEORM_MIGRATION === 'true'
    ? process.env.DATABASE_URL_UNPOOLED
    : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    process.env.TYPEORM_MIGRATION === 'true'
      ? 'DATABASE_URL_UNPOOLED is required for TypeORM migrations.'
      : 'DATABASE_URL is required.',
  );
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [
    Usuario,
    Compromisso,
    Conta,
    PagamentoConta,
    RecorrenciaConta,
    Lancamento,
    MetaMensal,
  ],
  migrations: ['src/database/migrations/*{.ts,.js}'],
  synchronize: false,
});
