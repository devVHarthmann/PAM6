import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Compromisso } from '../compromissos/compromisso.entity.js';
import { Conta } from '../contas/conta.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';
import { Usuario } from '../usuarios/usuario.entity.js';
import { PagamentoConta } from '../contas/pagamento-conta.entity.js';
import { RecorrenciaConta } from '../contas/recorrencia-conta.entity.js';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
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
