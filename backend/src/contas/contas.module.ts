import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Conta } from './conta.entity.js';
import { ContasController, DividasController } from './contas.controller.js';
import { ContasService } from './contas.service.js';
import { PagamentoConta } from './pagamento-conta.entity.js';
import { RecorrenciaConta } from './recorrencia-conta.entity.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([Conta, PagamentoConta, RecorrenciaConta]),
  ],
  controllers: [ContasController, DividasController],
  providers: [ContasService],
  exports: [ContasService],
})
export class ContasModule {}
