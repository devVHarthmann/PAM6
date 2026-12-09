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
import { MetaDto } from './meta.dto.js';
import { MetasService } from './metas.service.js';
import { MetasQueryDto } from './metas-query.dto.js';

@Controller('metas')
export class MetasController {
  constructor(private readonly service: MetasService) {}

  @Get()
  listar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query() query: MetasQueryDto,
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
  criar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: MetaDto) {
    return this.service.criar(usuario.id, dto);
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MetaDto,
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
