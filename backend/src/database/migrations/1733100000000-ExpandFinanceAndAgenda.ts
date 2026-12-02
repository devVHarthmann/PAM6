import { MigrationInterface, QueryRunner } from 'typeorm';

export class ExpandFinanceAndAgenda1733100000000 implements MigrationInterface {
  name = 'ExpandFinanceAndAgenda1733100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "dividas" RENAME TO "contas"');
    await queryRunner.query(
      'ALTER TABLE "contas" RENAME CONSTRAINT "PK_dividas_id" TO "PK_contas_id"',
    );
    await queryRunner.query(
      'ALTER TABLE "contas" RENAME CONSTRAINT "FK_dividas_usuario" TO "FK_contas_usuario"',
    );
    await queryRunner.query('DROP INDEX "IDX_dividas_usuario_vencimento"');

    await queryRunner.query(`
      CREATE TABLE "recorrencias_contas" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "titulo" character varying(120) NOT NULL,
        "descricao" text,
        "valor" numeric(12,2) NOT NULL,
        "categoria" character varying(60),
        "tipo" character varying(20) NOT NULL,
        "diaVencimento" smallint NOT NULL,
        "proximoVencimento" date NOT NULL,
        "terminaEm" date,
        "ativa" boolean NOT NULL DEFAULT true,
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "usuarioId" uuid NOT NULL,
        CONSTRAINT "PK_recorrencias_contas_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_recorrencias_contas_usuario" FOREIGN KEY ("usuarioId")
          REFERENCES "usuarios"("id") ON DELETE CASCADE,
        CONSTRAINT "CHK_recorrencias_contas_valor" CHECK ("valor" > 0),
        CONSTRAINT "CHK_recorrencias_contas_dia" CHECK ("diaVencimento" BETWEEN 1 AND 31),
        CONSTRAINT "CHK_recorrencias_contas_tipo" CHECK ("tipo" IN ('conta', 'divida'))
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "contas"
      ADD COLUMN "tipo" character varying(20) NOT NULL DEFAULT 'divida',
      ADD COLUMN "categoria" character varying(60),
      ADD COLUMN "valorPago" numeric(12,2) NOT NULL DEFAULT 0,
      ADD COLUMN "pagoEm" TIMESTAMP WITH TIME ZONE,
      ADD COLUMN "recorrenciaId" uuid
    `);
    await queryRunner.query(`
      UPDATE "contas"
      SET "valorPago" = CASE WHEN "status" = 'paga' THEN "valor" ELSE 0 END,
          "pagoEm" = CASE WHEN "status" = 'paga' THEN "atualizadoEm" ELSE NULL END,
          "status" = CASE WHEN "status" = 'paga' THEN 'paga' ELSE 'pendente' END
    `);
    await queryRunner.query(
      `ALTER TABLE "contas" ALTER COLUMN "tipo" SET DEFAULT 'conta'`,
    );
    await queryRunner.query(`
      ALTER TABLE "contas"
      ADD CONSTRAINT "FK_contas_recorrencia" FOREIGN KEY ("recorrenciaId")
        REFERENCES "recorrencias_contas"("id") ON DELETE SET NULL,
      ADD CONSTRAINT "CHK_contas_valor" CHECK ("valor" > 0),
      ADD CONSTRAINT "CHK_contas_valor_pago" CHECK ("valorPago" >= 0 AND "valorPago" <= "valor"),
      ADD CONSTRAINT "CHK_contas_status" CHECK ("status" IN ('pendente', 'paga', 'cancelada')),
      ADD CONSTRAINT "CHK_contas_tipo" CHECK ("tipo" IN ('conta', 'divida')),
      ADD CONSTRAINT "CHK_contas_pago_total" CHECK ("status" <> 'paga' OR "valorPago" = "valor")
    `);
    await queryRunner.query(`
      CREATE TABLE "pagamentos_contas" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "valor" numeric(12,2) NOT NULL,
        "pagoEm" TIMESTAMP WITH TIME ZONE NOT NULL,
        "metodo" character varying(30),
        "observacao" text,
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "contaId" uuid NOT NULL,
        CONSTRAINT "PK_pagamentos_contas_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_pagamentos_contas_conta" FOREIGN KEY ("contaId")
          REFERENCES "contas"("id") ON DELETE CASCADE,
        CONSTRAINT "CHK_pagamentos_contas_valor" CHECK ("valor" > 0)
      )
    `);
    await queryRunner.query(`
      INSERT INTO "pagamentos_contas" ("valor", "pagoEm", "metodo", "contaId")
      SELECT "valor", COALESCE("pagoEm", "atualizadoEm"), 'registro_anterior', "id"
      FROM "contas"
      WHERE "status" = 'paga'
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_contas_usuario_vencimento" ON "contas" ("usuarioId", "vencimento")',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_contas_recorrencia_vencimento" ON "contas" ("recorrenciaId", "vencimento")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_recorrencias_contas_ativas" ON "recorrencias_contas" ("ativa", "proximoVencimento")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_pagamentos_contas_conta_data" ON "pagamentos_contas" ("contaId", "pagoEm")',
    );

    await queryRunner.query(`
      ALTER TABLE "compromissos"
      ADD COLUMN "status" character varying(20) NOT NULL DEFAULT 'agendado',
      ADD COLUMN "localizacao" character varying(180),
      ADD COLUMN "lembreteMinutos" smallint,
      ADD CONSTRAINT "CHK_compromissos_periodo" CHECK ("fim" > "inicio"),
      ADD CONSTRAINT "CHK_compromissos_status" CHECK ("status" IN ('agendado', 'concluido', 'cancelado')),
      ADD CONSTRAINT "CHK_compromissos_lembrete" CHECK ("lembreteMinutos" IS NULL OR "lembreteMinutos" BETWEEN 0 AND 40320)
    `);
    await queryRunner.query(`
      ALTER TABLE "lancamentos"
      ADD CONSTRAINT "CHK_lancamentos_valor" CHECK ("valor" > 0),
      ADD CONSTRAINT "CHK_lancamentos_tipo" CHECK ("tipo" IN ('despesa', 'receita'))
    `);
    await queryRunner.query('DROP INDEX "IDX_lancamentos_usuario_data"');
    await queryRunner.query(
      'CREATE INDEX "IDX_lancamentos_usuario_data_tipo" ON "lancamentos" ("usuarioId", "data", "tipo")',
    );
    await queryRunner.query(`
      ALTER TABLE "metas_mensais"
      ADD CONSTRAINT "CHK_metas_mes" CHECK ("mes" BETWEEN 1 AND 12),
      ADD CONSTRAINT "CHK_metas_ano" CHECK ("ano" BETWEEN 2000 AND 9999),
      ADD CONSTRAINT "CHK_metas_tipo" CHECK ("tipo" IN ('limite_gastos', 'economia')),
      ADD CONSTRAINT "CHK_metas_valor" CHECK ("valorAlvo" > 0)
    `);

    await queryRunner.query(`
      ALTER TABLE "usuarios"
      ADD COLUMN "ativo" boolean NOT NULL DEFAULT true,
      ADD COLUMN "timezone" character varying(60) NOT NULL DEFAULT 'America/Sao_Paulo',
      ADD COLUMN "ultimoAcessoEm" TIMESTAMP WITH TIME ZONE
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "usuarios" DROP COLUMN "ultimoAcessoEm", DROP COLUMN "timezone", DROP COLUMN "ativo"',
    );
    await queryRunner.query(`
      ALTER TABLE "metas_mensais"
      DROP CONSTRAINT "CHK_metas_valor",
      DROP CONSTRAINT "CHK_metas_tipo",
      DROP CONSTRAINT "CHK_metas_ano",
      DROP CONSTRAINT "CHK_metas_mes"
    `);
    await queryRunner.query('DROP INDEX "IDX_lancamentos_usuario_data_tipo"');
    await queryRunner.query(`
      ALTER TABLE "lancamentos"
      DROP CONSTRAINT "CHK_lancamentos_tipo",
      DROP CONSTRAINT "CHK_lancamentos_valor"
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_lancamentos_usuario_data" ON "lancamentos" ("usuarioId", "data")',
    );
    await queryRunner.query(`
      ALTER TABLE "compromissos"
      DROP CONSTRAINT "CHK_compromissos_lembrete",
      DROP CONSTRAINT "CHK_compromissos_status",
      DROP CONSTRAINT "CHK_compromissos_periodo",
      DROP COLUMN "lembreteMinutos",
      DROP COLUMN "localizacao",
      DROP COLUMN "status"
    `);
    await queryRunner.query('DROP INDEX "IDX_pagamentos_contas_conta_data"');
    await queryRunner.query('DROP INDEX "IDX_recorrencias_contas_ativas"');
    await queryRunner.query('DROP INDEX "UQ_contas_recorrencia_vencimento"');
    await queryRunner.query('DROP INDEX "IDX_contas_usuario_vencimento"');
    await queryRunner.query('DROP TABLE "pagamentos_contas"');
    await queryRunner.query(`
      ALTER TABLE "contas"
      DROP CONSTRAINT "CHK_contas_pago_total",
      DROP CONSTRAINT "CHK_contas_tipo",
      DROP CONSTRAINT "CHK_contas_status",
      DROP CONSTRAINT "CHK_contas_valor_pago",
      DROP CONSTRAINT "CHK_contas_valor",
      DROP CONSTRAINT "FK_contas_recorrencia",
      DROP COLUMN "recorrenciaId",
      DROP COLUMN "pagoEm",
      DROP COLUMN "valorPago",
      DROP COLUMN "categoria",
      DROP COLUMN "tipo"
    `);
    await queryRunner.query('DROP TABLE "recorrencias_contas"');
    await queryRunner.query('ALTER TABLE "contas" RENAME TO "dividas"');
    await queryRunner.query(
      'ALTER TABLE "dividas" RENAME CONSTRAINT "PK_contas_id" TO "PK_dividas_id"',
    );
    await queryRunner.query(
      'ALTER TABLE "dividas" RENAME CONSTRAINT "FK_contas_usuario" TO "FK_dividas_usuario"',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_dividas_usuario_vencimento" ON "dividas" ("usuarioId", "vencimento")',
    );
  }
}
