import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { environmentFilePaths } from './config/env-paths.js';
import { AppController } from './app.controller.js';
import { CompromissosModule } from './compromissos/compromissos.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ContasModule } from './contas/contas.module.js';
import { LancamentosModule } from './lancamentos/lancamentos.module.js';
import { MetasModule } from './metas/metas.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const migrationGlob = join(
  currentDirectory,
  'database/migrations/*{.ts,.js}',
).replace(/\\/g, '/');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: environmentFilePaths,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [migrationGlob],
      }),
    }),
    UsuariosModule,
    AuthModule,
    CompromissosModule,
    ContasModule,
    LancamentosModule,
    MetasModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
