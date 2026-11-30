import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type UsuarioAutenticado,
} from '../auth/current-user.decorator.js';
import { DividaDto } from './divida.dto.js';
import { DividasService } from './dividas.service.js';

@Controller('dividas')
export class DividasController {
  constructor(private readonly service: DividasService) {}

  @Get()
  listar(@CurrentUser() usuario: UsuarioAutenticado) {
    return this.service.listar(usuario.id);
  }

  @Get(':id')
  buscar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.buscar(usuario.id, id);
  }

  @Post()
  criar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: DividaDto) {
    return this.service.criar(usuario.id, dto);
  }

  @Put(':id')
  atualizar(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DividaDto,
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
