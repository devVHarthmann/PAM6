import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lancamento } from './lancamento.entity.js';
import { LancamentosController } from './lancamentos.controller.js';
import { LancamentosService } from './lancamentos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Lancamento])],
  controllers: [LancamentosController],
  providers: [LancamentosService],
})
export class LancamentosModule {}
