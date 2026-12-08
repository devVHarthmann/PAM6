import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1733000000000 implements MigrationInterface {
  name = 'InitialSchema1733000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await queryRunner.query(`
      CREATE TABLE "usuarios" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "username" character varying(40) NOT NULL,
        "nome" character varying(120) NOT NULL,
        "email" character varying(255) NOT NULL,
        "telefone" character varying(30),
        "passwordHash" character varying NOT NULL,
        "googleId" character varying,
        "emailVerificado" boolean NOT NULL DEFAULT false,
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_usuarios_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_usuarios_username" UNIQUE ("username"),
        CONSTRAINT "UQ_usuarios_email" UNIQUE ("email"),
        CONSTRAINT "UQ_usuarios_google_id" UNIQUE ("googleId")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "compromissos" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "titulo" character varying(120) NOT NULL,
        "descricao" text,
        "inicio" TIMESTAMP WITH TIME ZONE NOT NULL,
        "fim" TIMESTAMP WITH TIME ZONE NOT NULL,
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "usuarioId" uuid NOT NULL,
        CONSTRAINT "PK_compromissos_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_compromissos_usuario" FOREIGN KEY ("usuarioId")
          REFERENCES "usuarios"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "dividas" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "titulo" character varying(120) NOT NULL,
        "descricao" text,
        "valor" numeric(12,2) NOT NULL,
        "vencimento" date NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'pendente',
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "usuarioId" uuid NOT NULL,
        CONSTRAINT "PK_dividas_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_dividas_usuario" FOREIGN KEY ("usuarioId")
          REFERENCES "usuarios"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "lancamentos" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "titulo" character varying(120) NOT NULL,
        "descricao" text,
        "valor" numeric(12,2) NOT NULL,
        "data" date NOT NULL,
        "tipo" character varying(20) NOT NULL,
        "categoria" character varying(60),
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "usuarioId" uuid NOT NULL,
        CONSTRAINT "PK_lancamentos_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_lancamentos_usuario" FOREIGN KEY ("usuarioId")
          REFERENCES "usuarios"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "metas_mensais" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "titulo" character varying(120) NOT NULL,
        "valorAlvo" numeric(12,2) NOT NULL,
        "ano" smallint NOT NULL,
        "mes" smallint NOT NULL,
        "tipo" character varying(20) NOT NULL,
        "criadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "atualizadoEm" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "usuarioId" uuid NOT NULL,
        CONSTRAINT "PK_metas_mensais_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_metas_mensais_usuario" FOREIGN KEY ("usuarioId")
          REFERENCES "usuarios"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "IDX_compromissos_usuario_inicio" ON "compromissos" ("usuarioId", "inicio")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_dividas_usuario_vencimento" ON "dividas" ("usuarioId", "vencimento")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_lancamentos_usuario_data" ON "lancamentos" ("usuarioId", "data")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_metas_usuario_periodo" ON "metas_mensais" ("usuarioId", "ano", "mes")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_metas_usuario_periodo"');
    await queryRunner.query('DROP INDEX "IDX_lancamentos_usuario_data"');
    await queryRunner.query('DROP INDEX "IDX_dividas_usuario_vencimento"');
    await queryRunner.query('DROP INDEX "IDX_compromissos_usuario_inicio"');
    await queryRunner.query('DROP TABLE "metas_mensais"');
    await queryRunner.query('DROP TABLE "lancamentos"');
    await queryRunner.query('DROP TABLE "dividas"');
    await queryRunner.query('DROP TABLE "compromissos"');
    await queryRunner.query('DROP TABLE "usuarios"');
  }
}
