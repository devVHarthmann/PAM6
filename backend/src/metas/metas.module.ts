import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetaMensal } from './meta.entity.js';
import { MetasController } from './metas.controller.js';
import { MetasService } from './metas.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([MetaMensal])],
  controllers: [MetasController],
  providers: [MetasService],
  exports: [MetasService],
})
export class MetasModule {}
