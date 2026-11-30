import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Divida } from './divida.entity.js';
import { DividasController } from './dividas.controller.js';
import { DividasService } from './dividas.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Divida])],
  controllers: [DividasController],
  providers: [DividasService],
})
export class DividasModule {}
