import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Divida } from '../dividas/divida.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Lancamento, Divida, MetaMensal])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
