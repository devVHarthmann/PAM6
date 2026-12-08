import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Compromisso } from './compromisso.entity.js';
import { CompromissosController } from './compromissos.controller.js';
import { CompromissosService } from './compromissos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Compromisso])],
  controllers: [CompromissosController],
  providers: [CompromissosService],
})
export class CompromissosModule {}
