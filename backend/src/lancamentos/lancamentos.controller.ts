import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type UsuarioAutenticado,
} from '../auth/current-user.decorator.js';
import { LancamentoDto } from './lancamento.dto.js';
import { LancamentosService } from './lancamentos.service.js';
import { LancamentosQueryDto } from './lancamentos-query.dto.js';

@Controller('lancamentos')
export class LancamentosController {
  constructor(private readonly service: LancamentosService) {}

  @Get()
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query() query: LancamentosQueryDto,
  ) {
    return this.service.listar(usuario.id, query);
  }

  @Get(':id')
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.buscar(usuario.id, id);
  }

  @Post()
  criar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Body() dto: LancamentoDto,
  ) {
    return this.service.criar(usuario.id, dto);
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: LancamentoDto,
  ) {
    return this.service.atualizar(usuario.id, id, dto);
  }

  @Delete(':id')
  async remover(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.service.remover(usuario.id, id);
    return { status: 'removido' };
  }
}
